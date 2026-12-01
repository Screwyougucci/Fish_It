-- Fish_It Supabase schema.
-- Run this complete script in the Supabase SQL Editor. It is designed to be rerunnable.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (char_length(username) between 3 and 20),
  created_at timestamptz not null default now()
);

create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  completed_lessons jsonb not null default '{}'::jsonb,
  current_streak integer not null default 0 check (current_streak >= 0),
  longest_streak integer not null default 0 check (longest_streak >= 0),
  xp integer not null default 0 check (xp >= 0),
  last_active_date date,
  activity_dates jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.user_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 80),
  description text not null default '' check (char_length(description) <= 500),
  category text not null default 'Personal' check (char_length(category) between 1 and 40),
  tech_stack text[] not null default '{}',
  status text not null default 'in_progress' check (status in ('idea','in_progress','completed')),
  content text not null default '' check (char_length(content) <= 20000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists user_projects_owner_updated_idx on public.user_projects(user_id, updated_at desc);

create table if not exists public.forum_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 5 and 100),
  body text not null check (char_length(body) between 10 and 5000),
  track text not null default 'general' check (track in ('general','python','html','css','javascript','go','ruby','rust','cybersecurity','developer-foundations','frontend','backend','mobile-apps','full-stack')),
  status text not null default 'published',
  moderation_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.forum_posts add column if not exists status text not null default 'published';
alter table public.forum_posts add column if not exists moderation_note text;
alter table public.forum_posts add column if not exists reviewed_by uuid references public.profiles(id);
alter table public.forum_posts add column if not exists reviewed_at timestamptz;
alter table public.forum_posts drop constraint if exists forum_posts_track_check;
alter table public.forum_posts add constraint forum_posts_track_check check (track in ('general','python','html','css','javascript','go','ruby','rust','cybersecurity','frontend','backend','mobile-apps','full-stack'));
alter table public.forum_posts alter column status set default 'published';
alter table public.forum_posts drop constraint if exists forum_posts_status_check;
update public.forum_posts set status = 'published' where status = 'approved';
alter table public.forum_posts add constraint forum_posts_status_check check (status in ('pending','published','rejected','removed'));
create index if not exists forum_posts_status_created_idx on public.forum_posts(status, created_at desc);

create table if not exists public.forum_reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.forum_posts(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (char_length(reason) between 5 and 500),
  created_at timestamptz not null default now(),
  unique (post_id, reporter_id)
);
create index if not exists forum_reports_post_created_idx on public.forum_reports(post_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.user_progress enable row level security;
alter table public.user_projects enable row level security;
alter table public.forum_posts enable row level security;
alter table public.forum_reports enable row level security;

drop policy if exists "Profiles are readable by signed-in users" on public.profiles;
drop policy if exists "Users can insert their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Profiles are readable by signed-in users"
on public.profiles for select to authenticated using (true);
create policy "Users can insert their own profile"
on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "Users can update their own profile"
on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Users can read their own progress" on public.user_progress;
drop policy if exists "Users can create their own progress" on public.user_progress;
drop policy if exists "Users can update their own progress" on public.user_progress;
create policy "Users can read their own progress"
on public.user_progress for select to authenticated using (auth.uid() = user_id);
create policy "Users can create their own progress"
on public.user_progress for insert to authenticated with check (auth.uid() = user_id);
create policy "Users can update their own progress"
on public.user_progress for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can read their own projects" on public.user_projects;
drop policy if exists "Users can create their own projects" on public.user_projects;
drop policy if exists "Users can update their own projects" on public.user_projects;
drop policy if exists "Users can delete their own projects" on public.user_projects;
create policy "Users can read their own projects"
on public.user_projects for select to authenticated using (auth.uid() = user_id);
create policy "Users can create their own projects"
on public.user_projects for insert to authenticated with check (auth.uid() = user_id);
create policy "Users can update their own projects"
on public.user_projects for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete their own projects"
on public.user_projects for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "Signed-in users can read forum posts" on public.forum_posts;
drop policy if exists "Users can publish as themselves" on public.forum_posts;
drop policy if exists "Authors can edit their own posts" on public.forum_posts;
drop policy if exists "Authors can delete their own posts" on public.forum_posts;
drop policy if exists "Readers see approved posts and moderators see the queue" on public.forum_posts;
drop policy if exists "New forum posts always enter moderation" on public.forum_posts;
drop policy if exists "Moderators can review forum posts" on public.forum_posts;
drop policy if exists "Authors can delete their own pending posts" on public.forum_posts;
drop policy if exists "Everyone can read published forum posts" on public.forum_posts;
drop policy if exists "Signed-in users can submit filtered forum posts" on public.forum_posts;
drop policy if exists "Moderators can remove or review forum posts" on public.forum_posts;
create policy "Everyone can read published forum posts"
on public.forum_posts for select to authenticated
using (status = 'published' or (auth.uid() = user_id and status = 'pending') or (auth.jwt() -> 'app_metadata' ->> 'role') = 'moderator');
create policy "Signed-in users can submit filtered forum posts"
on public.forum_posts for insert to authenticated
with check (auth.uid() = user_id and status in ('published','pending'));
create policy "Moderators can remove or review forum posts"
on public.forum_posts for update to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'moderator')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'moderator');
create policy "Authors can delete their own pending posts"
on public.forum_posts for delete to authenticated
using (auth.uid() = user_id and status = 'pending');

-- Server-side safety net: suspicious posts are held for moderator review even
-- if a modified client tries to bypass the in-app filters.
create or replace function public.flag_suspicious_forum_post()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  content_text text;
  link_count integer;
begin
  content_text := coalesce(new.title, '') || E'\n' || coalesce(new.body, '');
  select count(*) into link_count
  from regexp_matches(content_text, 'https?://', 'gi');

  if content_text ~* '[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}'
     or content_text ~* '(password|passcode|api[_ -]?key|access[_ -]?token|secret)\s*[:=]\s*\S+'
     or content_text ~* '(send|share|post|dm|message)\s+(me\s+)?(your|the)\s+(password|passcode|phone number|email address|api key)'
     or content_text ~* 'free money|guaranteed profit|click here to claim|limited time offer'
     or content_text ~* '(.)\1{12,}'
     or content_text ~* '(\+?[0-9][0-9 ()./-]{7,}[0-9])'
     or link_count > 3 then
    new.status := 'pending';
  else
    new.status := 'published';
  end if;
  return new;
end;
$$;

drop trigger if exists flag_suspicious_forum_post_trigger on public.forum_posts;
create trigger flag_suspicious_forum_post_trigger
before insert on public.forum_posts
for each row execute function public.flag_suspicious_forum_post();

drop policy if exists "Users can report posts" on public.forum_reports;
drop policy if exists "Users can view their own reports" on public.forum_reports;
drop policy if exists "Users can report visible posts" on public.forum_reports;
drop policy if exists "Moderators can view all reports" on public.forum_reports;
create policy "Users can report published posts"
on public.forum_reports for insert to authenticated
with check (
  auth.uid() = reporter_id
  and exists (select 1 from public.forum_posts p where p.id = post_id and p.status = 'published')
);
create policy "Users can view their own reports"
on public.forum_reports for select to authenticated using (auth.uid() = reporter_id);
create policy "Moderators can view all reports"
on public.forum_reports for select to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'moderator');

-- Create a profile automatically after signup. Resolve username collisions safely.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_username text;
begin
  requested_username := new.raw_user_meta_data ->> 'username';
  if requested_username is not null and requested_username ~ '^[A-Za-z0-9_]{3,20}$' then
    begin
      insert into public.profiles (id, username)
      values (new.id, requested_username)
      on conflict (id) do nothing;
    exception when unique_violation then
      insert into public.profiles (id, username)
      values (new.id, 'learner_' || substr(replace(new.id::text, '-', ''), 1, 12))
      on conflict (id) do nothing;
    end;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
