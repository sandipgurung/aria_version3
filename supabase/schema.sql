-- Aria Study Companion — Supabase Schema & Row Level Security
-- Run this entire script in your Supabase Dashboard -> SQL Editor -> New Query

-- 1. Student study profile & aggregated stats (1 row per user)
create table if not exists public.study_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  focus_minutes integer not null default 0,
  sessions_completed integer not null default 0,
  quizzes_taken integer not null default 0,
  questions_answered integer not null default 0,
  correct_answers integer not null default 0,
  streak integer not null default 1,
  last_active_date date not null default current_date,
  updated_at timestamptz not null default now()
);

-- 2. Persistent chat history for Ask Aria
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists chat_messages_user_created_idx
  on public.chat_messages (user_id, created_at asc);

-- 3. Quiz attempts (lets Aria & Dashboard see what topics/questions you solved)
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic text not null,
  difficulty text not null,
  score integer not null,
  total integer not null,
  created_at timestamptz not null default now()
);

create index if not exists quiz_attempts_user_created_idx
  on public.quiz_attempts (user_id, created_at desc);

-- 4. Completed Pomodoro focus sessions
create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  minutes integer not null,
  preset text not null default 'Classic',
  created_at timestamptz not null default now()
);

create index if not exists focus_sessions_user_created_idx
  on public.focus_sessions (user_id, created_at desc);

-- Enable Row Level Security (RLS) so users can only access their own data
alter table public.study_profiles enable row level security;
alter table public.chat_messages enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.focus_sessions enable row level security;

-- Policies for study_profiles
create policy "Users can view own study profile"
  on public.study_profiles for select
  using (auth.uid() = id);

create policy "Users can insert own study profile"
  on public.study_profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own study profile"
  on public.study_profiles for update
  using (auth.uid() = id);

-- Policies for chat_messages
create policy "Users can view own chat messages"
  on public.chat_messages for select
  using (auth.uid() = user_id);

create policy "Users can insert own chat messages"
  on public.chat_messages for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own chat messages"
  on public.chat_messages for delete
  using (auth.uid() = user_id);

-- Policies for quiz_attempts
create policy "Users can view own quiz attempts"
  on public.quiz_attempts for select
  using (auth.uid() = user_id);

create policy "Users can insert own quiz attempts"
  on public.quiz_attempts for insert
  with check (auth.uid() = user_id);

-- Policies for focus_sessions
create policy "Users can view own focus sessions"
  on public.focus_sessions for select
  using (auth.uid() = user_id);

create policy "Users can insert own focus sessions"
  on public.focus_sessions for insert
  with check (auth.uid() = user_id);

-- Automatically create a study_profiles row whenever a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.study_profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
