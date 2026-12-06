-- Teckel TOEIC : schéma, RLS, Realtime
-- Les compteurs (croquettes, XP, série, os à ronger, duels, duo) ne se modifient
-- que via des fonctions SECURITY DEFINER ; le client n'a le droit d'écrire
-- que quelques colonnes « cosmétiques ».

-- ───────────────────────── Tables ─────────────────────────

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  toeic_score int check (toeic_score is null or toeic_score between 10 and 990),
  target_score int not null default 785 check (target_score between 300 and 990),
  est_score int not null default 560 check (est_score between 10 and 990),
  streak_count int not null default 0,
  last_study_date date,
  kibbles int not null default 20 check (kibbles >= 0),
  xp int not null default 0,
  total_answers int not null default 0,
  correct_answers int not null default 0,
  stats jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.dachshunds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  coat_type text not null check (coat_type in ('black_tan', 'chocolate', 'dapple', 'long_hair')),
  -- hunger = niveau de satiété au moment de last_fed_at (100 = ventre plein)
  hunger int not null default 80 check (hunger between 0 and 100),
  -- happiness = bonheur au moment de last_petted_at
  happiness int not null default 80 check (happiness between 0 and 100),
  last_fed_at timestamptz not null default now(),
  last_petted_at timestamptz not null default now(),
  equipped_accessories jsonb not null default '[]'::jsonb,
  unlocked_accessories jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles (id) on delete cascade,
  addressee_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  last_bark_at timestamptz,
  created_at timestamptz not null default now(),
  check (requester_id <> addressee_id)
);
create unique index friendships_pair_idx
  on public.friendships (least(requester_id, addressee_id), greatest(requester_id, addressee_id));
create index friendships_addressee_idx on public.friendships (addressee_id);

-- Les « Wouf de rappel » reçus, affichés à la prochaine connexion
create table public.barks (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references public.profiles (id) on delete cascade,
  to_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  seen_at timestamptz
);
create index barks_to_idx on public.barks (to_id, seen_at);
create index barks_from_idx on public.barks (from_id);

-- « Les Os à ronger » : répétition espacée des questions ratées
create table public.wrong_questions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  question_id text not null,
  next_review_at timestamptz not null default now(),
  -- 0 = enterré, 1 = réussi une fois, 2 = croqué (maîtrisé)
  mastery_level int not null default 0 check (mastery_level between 0 and 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, question_id)
);

create table public.battles (
  id uuid primary key default gen_random_uuid(),
  challenger_id uuid not null references public.profiles (id) on delete cascade,
  opponent_id uuid not null references public.profiles (id) on delete cascade,
  mode text not null check (mode in ('async', 'realtime')),
  status text not null default 'pending' check (status in ('pending', 'active', 'finished')),
  question_ids jsonb not null,
  -- score = points de combat (10 par bonne réponse + bonus de rapidité)
  challenger_score int,
  challenger_correct int,
  challenger_time_ms int,
  opponent_score int,
  opponent_correct int,
  opponent_time_ms int,
  winner_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  finished_at timestamptz,
  check (challenger_id <> opponent_id)
);
create index battles_challenger_idx on public.battles (challenger_id, created_at desc);
create index battles_opponent_idx on public.battles (opponent_id, created_at desc);
create index battles_winner_idx on public.battles (winner_id);

create table public.duo_goals (
  id uuid primary key default gen_random_uuid(),
  user1_id uuid not null references public.profiles (id) on delete cascade,
  user2_id uuid not null references public.profiles (id) on delete cascade,
  weekly_target int not null default 150 check (weekly_target between 20 and 1000),
  current_progress int not null default 0,
  week_start date not null,
  reward_unlocked boolean not null default false,
  created_at timestamptz not null default now(),
  check (user1_id <> user2_id)
);
create unique index duo_goals_user1_idx on public.duo_goals (user1_id);
create unique index duo_goals_user2_idx on public.duo_goals (user2_id);

-- ───────────────────────── RLS ─────────────────────────

alter table public.profiles enable row level security;
alter table public.dachshunds enable row level security;
alter table public.friendships enable row level security;
alter table public.barks enable row level security;
alter table public.wrong_questions enable row level security;
alter table public.battles enable row level security;
alter table public.duo_goals enable row level security;

-- Privilèges de colonnes : le reste passe par les fonctions
revoke all on public.profiles, public.dachshunds, public.friendships, public.barks,
  public.wrong_questions, public.battles, public.duo_goals from anon;
revoke insert, update, delete, truncate, references, trigger on public.profiles, public.dachshunds, public.friendships, public.barks,
  public.wrong_questions, public.battles, public.duo_goals from authenticated;
grant select on public.profiles, public.dachshunds, public.friendships, public.barks,
  public.wrong_questions, public.battles, public.duo_goals to authenticated;

grant update (toeic_score, target_score) on public.profiles to authenticated;
grant update (name, equipped_accessories, happiness, last_petted_at) on public.dachshunds to authenticated;
grant update (status) on public.friendships to authenticated;
grant delete on public.friendships to authenticated;
grant update (seen_at) on public.barks to authenticated;
grant delete on public.battles to authenticated;
grant delete on public.duo_goals to authenticated;

-- Profils et teckels : visibles par tous les membres connectés (recherche, parc)
create policy "profils lisibles par les membres" on public.profiles
  for select to authenticated using (true);
create policy "je modifie mon profil" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "teckels lisibles par les membres" on public.dachshunds
  for select to authenticated using (true);
create policy "je m'occupe de mon teckel" on public.dachshunds
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "je vois mes amitiés" on public.friendships
  for select to authenticated
  using ((select auth.uid()) in (requester_id, addressee_id));
create policy "j'accepte une demande reçue" on public.friendships
  for update to authenticated
  using ((select auth.uid()) = addressee_id)
  with check ((select auth.uid()) = addressee_id and status = 'accepted');
create policy "je supprime une amitié" on public.friendships
  for delete to authenticated
  using ((select auth.uid()) in (requester_id, addressee_id));

create policy "je vois mes woufs" on public.barks
  for select to authenticated
  using ((select auth.uid()) in (from_id, to_id));
create policy "je marque mes woufs comme lus" on public.barks
  for update to authenticated
  using ((select auth.uid()) = to_id) with check ((select auth.uid()) = to_id);

create policy "je vois mes os" on public.wrong_questions
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "je vois mes duels" on public.battles
  for select to authenticated
  using ((select auth.uid()) in (challenger_id, opponent_id));
create policy "j'annule un duel en attente" on public.battles
  for delete to authenticated
  using ((select auth.uid()) in (challenger_id, opponent_id) and status <> 'finished');

create policy "je vois mon duo" on public.duo_goals
  for select to authenticated
  using ((select auth.uid()) in (user1_id, user2_id));
create policy "je quitte mon duo" on public.duo_goals
  for delete to authenticated
  using ((select auth.uid()) in (user1_id, user2_id));

-- ───────────────────────── Realtime ─────────────────────────

alter publication supabase_realtime add table public.battles, public.barks, public.friendships, public.duo_goals;
