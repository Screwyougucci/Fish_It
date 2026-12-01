-- Fish_It daily free-lesson allowance.
-- Run this after supabase/schema.sql in the Supabase SQL Editor.
-- The database is the source of truth for signed-in learners. Guest usage is local.

create table if not exists public.daily_lesson_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null,
  completed_lesson_ids text[] not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, usage_date),
  constraint daily_lesson_usage_max_lessons check (cardinality(completed_lesson_ids) <= 5)
);

alter table public.daily_lesson_usage enable row level security;
revoke all on table public.daily_lesson_usage from anon, authenticated;

drop function if exists public.get_daily_lesson_usage();
drop function if exists public.complete_free_lesson(text);

create or replace function public.get_daily_lesson_usage()
returns table (daily_date text, completed_count integer, lesson_limit integer, completed_lesson_ids text[])
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_usage_date date := (now() at time zone 'utc')::date;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  insert into public.daily_lesson_usage (user_id, usage_date)
  values (v_user_id, v_usage_date)
  on conflict (user_id, usage_date) do nothing;

  return query
  select v_usage_date::text, cardinality(d.completed_lesson_ids), 5, d.completed_lesson_ids
  from public.daily_lesson_usage d
  where d.user_id = v_user_id and d.usage_date = v_usage_date;
end;
$$;

create or replace function public.complete_free_lesson(p_lesson_id text)
returns table (daily_date text, allowed boolean, completed_count integer, lesson_limit integer, already_counted boolean, completed_lesson_ids text[])
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_usage_date date := (now() at time zone 'utc')::date;
  v_completed_ids text[];
  v_already_counted boolean := false;
  v_allowed boolean := false;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if p_lesson_id is null or length(p_lesson_id) < 1 or length(p_lesson_id) > 120
     or p_lesson_id !~ '^[A-Za-z0-9_-]+$' then
    raise exception 'Invalid lesson identifier' using errcode = '22023';
  end if;

  insert into public.daily_lesson_usage (user_id, usage_date)
  values (v_user_id, v_usage_date)
  on conflict (user_id, usage_date) do nothing;

  -- Lock the learner's daily row so two devices cannot spend the same last slot.
  select d.completed_lesson_ids
    into v_completed_ids
  from public.daily_lesson_usage d
  where d.user_id = v_user_id and d.usage_date = v_usage_date
  for update;

  v_already_counted := p_lesson_id = any(v_completed_ids);

  if v_already_counted then
    v_allowed := true;
  elsif cardinality(v_completed_ids) < 5 then
    v_completed_ids := array_append(v_completed_ids, p_lesson_id);
    update public.daily_lesson_usage
      set completed_lesson_ids = v_completed_ids,
          updated_at = now()
    where user_id = v_user_id and usage_date = v_usage_date;
    v_allowed := true;
  else
    v_allowed := false;
  end if;

  return query
  select v_usage_date::text, v_allowed, cardinality(v_completed_ids), 5, v_already_counted, v_completed_ids;
end;
$$;

revoke all on function public.get_daily_lesson_usage() from public, anon;
revoke all on function public.complete_free_lesson(text) from public, anon;
grant execute on function public.get_daily_lesson_usage() to authenticated;
grant execute on function public.complete_free_lesson(text) to authenticated;
