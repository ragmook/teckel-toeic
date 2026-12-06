-- Teckel TOEIC v2 : robes, poil, caractère, décors, nouveau dressing

-- ─────────── Teckel : morphologie et personnalité ───────────
alter table public.dachshunds drop constraint if exists dachshunds_coat_type_check;
update public.dachshunds set coat_type = 'red' where coat_type = 'long_hair';
alter table public.dachshunds
  add constraint dachshunds_coat_type_check
    check (coat_type in ('black_tan', 'chocolate', 'red', 'dapple', 'cream', 'brindle')),
  add column if not exists fur_length text not null default 'short'
    check (fur_length in ('short', 'long')),
  add column if not exists personality text not null default 'playful'
    check (personality in ('playful', 'foodie', 'nerd', 'fighter')),
  add column if not exists room_theme text not null default 'cosy'
    check (room_theme in ('cosy', 'garden', 'park', 'annecy'));

-- Anciens identifiants d'accessoires → nouveau catalogue
update public.dachshunds set
  equipped_accessories = (
    select coalesce(jsonb_agg(case e
      when 'bandana' then 'hachimaki' when 'glasses' then 'round_glasses'
      when 'collar' then 'gold_collar' when 'sweater' then 'sailor_sweater' else e end), '[]'::jsonb)
    from jsonb_array_elements_text(equipped_accessories) e),
  unlocked_accessories = (
    select coalesce(jsonb_agg(case e
      when 'bandana' then 'hachimaki' when 'glasses' then 'round_glasses'
      when 'collar' then 'gold_collar' when 'sweater' then 'sailor_sweater' else e end), '[]'::jsonb)
    from jsonb_array_elements_text(unlocked_accessories) e);

-- Personnalisation libre (cosmétique) ; le décor doit avoir été débloqué (trigger)
grant update (coat_type, fur_length, personality, room_theme) on public.dachshunds to authenticated;

create or replace function public.check_equipped()
returns trigger
language plpgsql set search_path = '' as $$
begin
  if jsonb_typeof(new.equipped_accessories) <> 'array'
     or not (new.unlocked_accessories @> new.equipped_accessories) then
    raise exception 'accessory_locked';
  end if;
  if new.room_theme <> 'cosy' and not (new.unlocked_accessories ? ('theme_' || new.room_theme)) then
    raise exception 'theme_locked';
  end if;
  return new;
end $$;

drop trigger if exists dachshunds_check_equipped on public.dachshunds;
create trigger dachshunds_check_equipped
before update of equipped_accessories, room_theme on public.dachshunds
for each row execute function public.check_equipped();

-- ─────────── Adoption avec poil et caractère ───────────
drop function if exists public.adopt(text, text, text, int, int);
create or replace function public.adopt(
  p_username text, p_dog_name text, p_coat text, p_fur text, p_personality text,
  p_toeic_score int, p_target int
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
  insert into public.dachshunds (user_id, name, coat_type, fur_length, personality)
  values (v_uid, trim(p_dog_name), p_coat, coalesce(p_fur, 'short'), coalesce(p_personality, 'playful'));
end $$;

-- ─────────── Boutique : accessoires et décors ───────────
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
    ('hachimaki', 30, 0), ('red_scarf', 35, 0), ('bow_tie', 40, 0),
    ('round_glasses', 45, 0), ('beret', 50, 0), ('gold_collar', 60, 50),
    ('sailor_sweater', 70, 100), ('kennel', 90, 200), ('champion_crown', 150, 800),
    ('theme_garden', 80, 100), ('theme_park', 120, 250), ('theme_annecy', 180, 500)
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

revoke execute on all functions in schema public from public, anon;
revoke execute on function public.are_friends(uuid, uuid), public.check_equipped(),
  public.valid_question_ids(jsonb) from authenticated;
grant execute on function
  public.adopt(text, text, text, text, text, int, int),
  public.buy_accessory(text)
to authenticated;
