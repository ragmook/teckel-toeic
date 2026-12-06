-- Teckel TOEIC : fonctions métier (SECURITY DEFINER, search_path vide)

-- Les scores passent par update_scores() : plus d'écriture directe sur profiles
revoke update on public.profiles from authenticated;

-- ─────────── Adoption ───────────
create or replace function public.adopt(
  p_username text, p_dog_name text, p_coat text, p_toeic_score int, p_target int
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_user text := lower(trim(p_username));
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if exists (select 1 from public.profiles where id = v_uid) then raise exception 'already_adopted'; end if;
  if v_user !~ '^[a-z0-9_]{3,20}$' then raise exception 'invalid_username'; end if;
  if exists (select 1 from public.profiles where username = v_user) then raise exception 'username_taken'; end if;
  insert into public.profiles (id, username, toeic_score, target_score, est_score)
  values (v_uid, v_user, p_toeic_score, coalesce(p_target, 785), coalesce(p_toeic_score, 560));
  insert into public.dachshunds (user_id, name, coat_type)
  values (v_uid, trim(p_dog_name), p_coat);
end $$;

-- ─────────── Mise à jour du score TOEIC blanc / objectif ───────────
create or replace function public.update_scores(p_toeic_score int, p_target int)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  update public.profiles
  set toeic_score = p_toeic_score,
      target_score = coalesce(p_target, target_score),
      est_score = coalesce(p_toeic_score, est_score)
  where id = auth.uid();
end $$;

-- ─────────── Fin de session : XP, croquettes, série, os à ronger, duo ───────────
-- p_results : [{"q": "<question_id>", "c": true|false}, ...]
create or replace function public.finish_session(
  p_today date,
  p_next_day timestamptz,
  p_results jsonb,
  p_kibbles int,
  p_xp int,
  p_stats jsonb,
  p_est_score int
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_prof public.profiles%rowtype;
  v_wq public.wrong_questions%rowtype;
  v_duo public.duo_goals%rowtype;
  r jsonb;
  v_q text;
  v_ok boolean;
  v_total int := 0;
  v_correct int := 0;
  v_new_bones int := 0;
  v_crunched int := 0;
  v_streak int;
  v_next timestamptz;
  v_week date;
  v_duo_done boolean := false;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if p_today is null or abs(p_today - current_date) > 1 then raise exception 'bad_date'; end if;
  select * into v_prof from public.profiles where id = v_uid for update;
  if not found then raise exception 'no_profile'; end if;
  if jsonb_typeof(p_results) <> 'array' or jsonb_array_length(p_results) = 0 then
    return jsonb_build_object('streak', v_prof.streak_count, 'total', 0, 'correct', 0,
      'new_bones', 0, 'crunched', 0, 'duo_completed', false);
  end if;
  if jsonb_array_length(p_results) > 60 then raise exception 'too_many_results'; end if;

  -- « Le lendemain » : minuit local du client, borné côté serveur
  v_next := least(greatest(coalesce(p_next_day, now() + interval '1 day'), now() + interval '1 hour'),
                  now() + interval '36 hours');
  v_week := date_trunc('week', p_today::timestamp)::date;

  for r in select value from jsonb_array_elements(p_results) loop
    v_q := r ->> 'q';
    v_ok := coalesce((r ->> 'c')::boolean, false);
    continue when v_q is null or length(v_q) > 40;
    v_total := v_total + 1;
    if v_ok then v_correct := v_correct + 1; end if;

    select * into v_wq from public.wrong_questions
    where user_id = v_uid and question_id = v_q for update;

    if not v_ok then
      if found then
        update public.wrong_questions
        set mastery_level = 0, next_review_at = v_next, updated_at = now()
        where id = v_wq.id;
        if v_wq.mastery_level = 2 then v_new_bones := v_new_bones + 1; end if;
      else
        insert into public.wrong_questions (user_id, question_id, next_review_at)
        values (v_uid, v_q, v_next);
        v_new_bones := v_new_bones + 1;
      end if;
    elsif found and v_wq.mastery_level < 2 and v_wq.next_review_at <= now() then
      if v_wq.mastery_level = 1 then
        -- 2e réussite d'affilée (un autre jour) : l'os est croqué !
        update public.wrong_questions set mastery_level = 2, updated_at = now() where id = v_wq.id;
        v_crunched := v_crunched + 1;
      else
        update public.wrong_questions
        set mastery_level = 1, next_review_at = v_next, updated_at = now()
        where id = v_wq.id;
      end if;
    end if;
  end loop;

  if v_total = 0 then
    return jsonb_build_object('streak', v_prof.streak_count, 'total', 0, 'correct', 0,
      'new_bones', 0, 'crunched', 0, 'duo_completed', false);
  end if;

  if v_prof.last_study_date is not null and v_prof.last_study_date >= p_today then
    v_streak := greatest(v_prof.streak_count, 1);
  elsif v_prof.last_study_date = p_today - 1 then
    v_streak := v_prof.streak_count + 1;
  else
    v_streak := 1;
  end if;

  update public.profiles set
    total_answers = total_answers + v_total,
    correct_answers = correct_answers + v_correct,
    kibbles = kibbles + least(greatest(coalesce(p_kibbles, 0), 0), v_total * 3 + 10),
    xp = xp + least(greatest(coalesce(p_xp, 0), 0), v_total * 15 + 30),
    stats = case
      when jsonb_typeof(p_stats) = 'object' and pg_column_size(p_stats) < 30000 then p_stats
      else stats end,
    est_score = least(990, greatest(10, coalesce(p_est_score, est_score))),
    streak_count = v_streak,
    last_study_date = greatest(coalesce(last_study_date, p_today), p_today)
  where id = v_uid;

  -- Promenade en duo : bonnes réponses communes de la semaine
  select * into v_duo from public.duo_goals
  where v_uid in (user1_id, user2_id) for update;
  if found then
    if v_duo.week_start < v_week then
      update public.duo_goals
      set week_start = v_week, current_progress = 0, reward_unlocked = false
      where id = v_duo.id
      returning * into v_duo;
    end if;
    if v_correct > 0 then
      update public.duo_goals set current_progress = current_progress + v_correct
      where id = v_duo.id
      returning * into v_duo;
      if not v_duo.reward_unlocked and v_duo.current_progress >= v_duo.weekly_target then
        update public.duo_goals set reward_unlocked = true where id = v_duo.id;
        update public.profiles set kibbles = kibbles + 30 where id in (v_duo.user1_id, v_duo.user2_id);
        update public.dachshunds
        set unlocked_accessories = unlocked_accessories || '["duo_scarf"]'::jsonb
        where user_id in (v_duo.user1_id, v_duo.user2_id)
          and not (unlocked_accessories ? 'duo_scarf');
        v_duo_done := true;
      end if;
    end if;
  end if;

  return jsonb_build_object(
    'streak', v_streak, 'total', v_total, 'correct', v_correct,
    'new_bones', v_new_bones, 'crunched', v_crunched, 'duo_completed', v_duo_done
  );
end $$;

-- ─────────── Gamelle : 5 croquettes la portion, +25 de satiété ───────────
create or replace function public.feed_dog(p_portions int)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_kibbles int;
  v_dog public.dachshunds%rowtype;
  v_cost int;
  v_now int;
  v_new int;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if p_portions is null or p_portions not between 1 and 4 then raise exception 'invalid_portions'; end if;
  v_cost := 5 * p_portions;
  select kibbles into v_kibbles from public.profiles where id = v_uid for update;
  if not found then raise exception 'no_profile'; end if;
  if v_kibbles < v_cost then raise exception 'not_enough_kibbles'; end if;
  select * into v_dog from public.dachshunds where user_id = v_uid for update;
  -- Même formule que le client : -2 points de satiété par heure
  v_now := greatest(0, v_dog.hunger - floor(extract(epoch from (now() - v_dog.last_fed_at)) / 1800)::int);
  v_new := least(100, v_now + 25 * p_portions);
  update public.dachshunds set hunger = v_new, last_fed_at = now() where id = v_dog.id;
  update public.profiles set kibbles = kibbles - v_cost where id = v_uid;
  return jsonb_build_object('hunger', v_new, 'kibbles', v_kibbles - v_cost);
end $$;

-- ─────────── Boutique du dressing ───────────
create or replace function public.buy_accessory(p_item text)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_prof public.profiles%rowtype;
  v_dog public.dachshunds%rowtype;
  v_price int;
  v_min_xp int;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  select price, min_xp into v_price, v_min_xp from (values
    ('bandana', 30, 0), ('collar', 40, 0), ('glasses', 45, 0),
    ('beret', 50, 0), ('sweater', 60, 100), ('kennel', 90, 300)
  ) as catalog (item, price, min_xp) where item = p_item;
  if v_price is null then raise exception 'unknown_item'; end if;
  select * into v_prof from public.profiles where id = v_uid for update;
  select * into v_dog from public.dachshunds where user_id = v_uid for update;
  if v_dog.unlocked_accessories ? p_item then raise exception 'already_owned'; end if;
  if v_prof.xp < v_min_xp then raise exception 'not_enough_xp'; end if;
  if v_prof.kibbles < v_price then raise exception 'not_enough_kibbles'; end if;
  update public.profiles set kibbles = kibbles - v_price where id = v_uid;
  update public.dachshunds
  set unlocked_accessories = unlocked_accessories || jsonb_build_array(p_item)
  where id = v_dog.id;
  return jsonb_build_object('kibbles', v_prof.kibbles - v_price);
end $$;

-- Un accessoire porté doit avoir été débloqué
create or replace function public.check_equipped()
returns trigger
language plpgsql set search_path = '' as $$
begin
  if jsonb_typeof(new.equipped_accessories) <> 'array'
     or not (new.unlocked_accessories @> new.equipped_accessories) then
    raise exception 'accessory_locked';
  end if;
  return new;
end $$;

create trigger dachshunds_check_equipped
before update of equipped_accessories on public.dachshunds
for each row execute function public.check_equipped();

-- ─────────── La Meute ───────────
create or replace function public.send_friend_request(p_username text)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_target uuid;
  v_f public.friendships%rowtype;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  select id into v_target from public.profiles where username = lower(trim(p_username));
  if v_target is null then raise exception 'user_not_found'; end if;
  if v_target = v_uid then raise exception 'self'; end if;
  select * into v_f from public.friendships
  where least(requester_id, addressee_id) = least(v_uid, v_target)
    and greatest(requester_id, addressee_id) = greatest(v_uid, v_target);
  if found then
    if v_f.status = 'accepted' then return 'already_friends'; end if;
    if v_f.addressee_id = v_uid then
      update public.friendships set status = 'accepted' where id = v_f.id;
      return 'accepted';
    end if;
    return 'already_requested';
  end if;
  insert into public.friendships (requester_id, addressee_id) values (v_uid, v_target);
  return 'requested';
end $$;

create or replace function public.are_friends(a uuid, b uuid)
returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.friendships
    where status = 'accepted'
      and least(requester_id, addressee_id) = least(a, b)
      and greatest(requester_id, addressee_id) = greatest(a, b)
  );
$$;

-- Wouf de rappel : une fois par jour et par ami, s'il n'a pas encore révisé
create or replace function public.send_bark(p_friend uuid, p_today date)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_last date;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if not public.are_friends(v_uid, p_friend) then raise exception 'not_friends'; end if;
  if exists (
    select 1 from public.barks
    where from_id = v_uid and to_id = p_friend and created_at > now() - interval '20 hours'
  ) then raise exception 'already_barked'; end if;
  select last_study_date into v_last from public.profiles where id = p_friend;
  if v_last is not null and v_last >= p_today then raise exception 'already_studied'; end if;
  insert into public.barks (from_id, to_id) values (v_uid, p_friend);
  update public.friendships set last_bark_at = now()
  where least(requester_id, addressee_id) = least(v_uid, p_friend)
    and greatest(requester_id, addressee_id) = greatest(v_uid, p_friend);
  return 'barked';
end $$;

-- ─────────── Duels ───────────
create or replace function public.valid_question_ids(p jsonb)
returns boolean
language sql immutable set search_path = '' as $$
  select jsonb_typeof(p) = 'array'
     and jsonb_array_length(p) between 1 and 15
     and not exists (select 1 from jsonb_array_elements(p) e where jsonb_typeof(e) <> 'string');
$$;

create or replace function public.create_async_battle(
  p_opponent uuid, p_question_ids jsonb, p_score int, p_correct int, p_time_ms int
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_n int;
  v_id uuid;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if not public.are_friends(v_uid, p_opponent) then raise exception 'not_friends'; end if;
  if not public.valid_question_ids(p_question_ids) then raise exception 'invalid_questions'; end if;
  v_n := jsonb_array_length(p_question_ids);
  if p_correct not between 0 and v_n or p_score not between 0 and v_n * 15
     or p_time_ms not between 0 and 3600000 then raise exception 'invalid_result'; end if;
  insert into public.battles (challenger_id, opponent_id, mode, status, question_ids,
    challenger_score, challenger_correct, challenger_time_ms)
  values (v_uid, p_opponent, 'async', 'pending', p_question_ids, p_score, p_correct, p_time_ms)
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.create_live_battle(p_opponent uuid, p_question_ids jsonb)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if not public.are_friends(v_uid, p_opponent) then raise exception 'not_friends'; end if;
  if not public.valid_question_ids(p_question_ids) then raise exception 'invalid_questions'; end if;
  -- Une seule invitation live en attente entre deux joueurs
  delete from public.battles
  where mode = 'realtime' and status <> 'finished'
    and least(challenger_id, opponent_id) = least(v_uid, p_opponent)
    and greatest(challenger_id, opponent_id) = greatest(v_uid, p_opponent);
  insert into public.battles (challenger_id, opponent_id, mode, status, question_ids)
  values (v_uid, p_opponent, 'realtime', 'pending', p_question_ids)
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.start_live_battle(p_battle uuid)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.battles set status = 'active'
  where id = p_battle and mode = 'realtime' and status = 'pending'
    and auth.uid() in (challenger_id, opponent_id);
end $$;

create or replace function public.submit_battle_result(
  p_battle uuid, p_score int, p_correct int, p_time_ms int
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  b public.battles%rowtype;
  v_n int;
  v_winner uuid;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  select * into b from public.battles where id = p_battle for update;
  if not found or v_uid not in (b.challenger_id, b.opponent_id) then raise exception 'battle_not_found'; end if;
  if b.status = 'finished' then raise exception 'already_finished'; end if;
  v_n := jsonb_array_length(b.question_ids);
  if p_correct not between 0 and v_n or p_score not between 0 and v_n * 15
     or p_time_ms not between 0 and 3600000 then raise exception 'invalid_result'; end if;
  if b.mode = 'async' and v_uid = b.opponent_id and b.created_at < now() - interval '24 hours' then
    raise exception 'expired';
  end if;

  if v_uid = b.challenger_id then
    if b.challenger_score is not null then raise exception 'already_submitted'; end if;
    update public.battles
    set challenger_score = p_score, challenger_correct = p_correct, challenger_time_ms = p_time_ms
    where id = b.id returning * into b;
  else
    if b.opponent_score is not null then raise exception 'already_submitted'; end if;
    update public.battles
    set opponent_score = p_score, opponent_correct = p_correct, opponent_time_ms = p_time_ms
    where id = b.id returning * into b;
  end if;

  if b.challenger_score is not null and b.opponent_score is not null then
    v_winner := case
      when b.challenger_score > b.opponent_score then b.challenger_id
      when b.opponent_score > b.challenger_score then b.opponent_id
      when b.challenger_time_ms < b.opponent_time_ms then b.challenger_id
      when b.opponent_time_ms < b.challenger_time_ms then b.opponent_id
      else null end;
    update public.battles
    set status = 'finished', winner_id = v_winner, finished_at = now()
    where id = b.id returning * into b;
    -- Récompenses : victoire +10 croquettes / +25 XP, sinon +3 / +10
    update public.profiles
    set kibbles = kibbles + case when id = v_winner then 10 else 3 end,
        xp = xp + case when id = v_winner then 25 else 10 end
    where id in (b.challenger_id, b.opponent_id);
  end if;

  return to_jsonb(b);
end $$;

-- ─────────── Promenade en duo ───────────
create or replace function public.create_duo(p_partner uuid, p_target int, p_today date)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if not public.are_friends(v_uid, p_partner) then raise exception 'not_friends'; end if;
  if exists (
    select 1 from public.duo_goals
    where user1_id in (v_uid, p_partner) or user2_id in (v_uid, p_partner)
  ) then raise exception 'already_in_duo'; end if;
  insert into public.duo_goals (user1_id, user2_id, weekly_target, week_start)
  values (v_uid, p_partner, coalesce(p_target, 150), date_trunc('week', p_today::timestamp)::date)
  returning id into v_id;
  return v_id;
end $$;

-- ─────────── Droits d'exécution ───────────
revoke execute on all functions in schema public from public, anon;
revoke execute on function public.are_friends(uuid, uuid), public.check_equipped(),
  public.valid_question_ids(jsonb) from authenticated;
grant execute on function
  public.adopt(text, text, text, int, int),
  public.update_scores(int, int),
  public.finish_session(date, timestamptz, jsonb, int, int, jsonb, int),
  public.feed_dog(int),
  public.buy_accessory(text),
  public.send_friend_request(text),
  public.send_bark(uuid, date),
  public.create_async_battle(uuid, jsonb, int, int, int),
  public.create_live_battle(uuid, jsonb),
  public.start_live_battle(uuid),
  public.submit_battle_result(uuid, int, int, int),
  public.create_duo(uuid, int, date)
to authenticated;
