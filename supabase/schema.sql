-- Hangul Step — Supabase schema v1.0
-- Executes against a fresh Supabase project (auth schema already present).

create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------------------------
-- users: mirrors auth.users with app-level profile columns
-- ---------------------------------------------------------------------------
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  locale text not null default 'en',
  level smallint not null default 1,
  streak_days integer not null default 0,
  last_active_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- words: master vocabulary
-- ---------------------------------------------------------------------------
create table if not exists public.words (
  id uuid primary key default uuid_generate_v4(),
  hangul text not null unique,
  roman text,
  meaning_en text not null,
  audio_url text,
  topik_level smallint check (topik_level between 1 and 6),
  category text,
  created_at timestamptz not null default now()
);
create index if not exists words_topik_idx on public.words(topik_level);
create index if not exists words_category_idx on public.words(category);

-- ---------------------------------------------------------------------------
-- sentences: master sentences, grouped by formality
-- ---------------------------------------------------------------------------
create table if not exists public.sentences (
  id uuid primary key default uuid_generate_v4(),
  hangul text not null,
  formality text not null check (formality in ('banmal', 'haeyo', 'hapsyo')),
  audio_url text,
  translation_en text not null,
  word_ids uuid[] not null default '{}',
  topik_level smallint check (topik_level between 1 and 6),
  created_at timestamptz not null default now()
);
create index if not exists sentences_formality_idx on public.sentences(formality);

-- ---------------------------------------------------------------------------
-- lessons: ordered bundles of words + sentences
-- ---------------------------------------------------------------------------
create table if not exists public.lessons (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  word_ids uuid[] not null default '{}',
  sentence_ids uuid[] not null default '{}',
  display_order integer not null default 0,
  is_premium boolean not null default false,
  theme text,
  created_at timestamptz not null default now()
);
create index if not exists lessons_order_idx on public.lessons(display_order);

-- ---------------------------------------------------------------------------
-- user_cards: per-user SRS state (SM-2)
-- ---------------------------------------------------------------------------
create table if not exists public.user_cards (
  user_id uuid not null references public.users(id) on delete cascade,
  card_type text not null check (card_type in ('word', 'sentence')),
  card_id uuid not null,
  ef real not null default 2.5,
  interval_days integer not null default 0,
  reviews integer not null default 0,
  due_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, card_type, card_id)
);
create index if not exists user_cards_due_idx on public.user_cards(user_id, due_at);

-- ---------------------------------------------------------------------------
-- subscriptions: synced from RevenueCat webhook
-- ---------------------------------------------------------------------------
create table if not exists public.subscriptions (
  user_id uuid primary key references public.users(id) on delete cascade,
  product_id text not null,
  platform text not null check (platform in ('ios', 'android', 'web')),
  status text not null check (status in ('active', 'trialing', 'canceled', 'expired')),
  expires_at timestamptz,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- RLS policies
-- ---------------------------------------------------------------------------
alter table public.users enable row level security;
alter table public.user_cards enable row level security;
alter table public.subscriptions enable row level security;

-- Users can read and update only their own row
drop policy if exists users_self_read on public.users;
create policy users_self_read on public.users
  for select using (auth.uid() = id);

drop policy if exists users_self_update on public.users;
create policy users_self_update on public.users
  for update using (auth.uid() = id);

-- user_cards: owner-only CRUD
drop policy if exists user_cards_owner_all on public.user_cards;
create policy user_cards_owner_all on public.user_cards
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- subscriptions: owner-only read (writes happen via service role from webhook)
drop policy if exists subscriptions_owner_read on public.subscriptions;
create policy subscriptions_owner_read on public.subscriptions
  for select using (auth.uid() = user_id);

-- Content tables (words/sentences/lessons) are public-read for now
alter table public.words enable row level security;
alter table public.sentences enable row level security;
alter table public.lessons enable row level security;

drop policy if exists words_public_read on public.words;
create policy words_public_read on public.words for select using (true);

drop policy if exists sentences_public_read on public.sentences;
create policy sentences_public_read on public.sentences for select using (true);

drop policy if exists lessons_public_read on public.lessons;
create policy lessons_public_read on public.lessons for select using (true);

-- ---------------------------------------------------------------------------
-- Handler: create public.users row when auth.users row is created
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, locale)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'locale', 'en'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
