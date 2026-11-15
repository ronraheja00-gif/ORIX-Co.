-- ORIX & Co. — accounts, applications and courses.
-- Run once: Supabase dashboard → SQL Editor → New query → paste all of this → Run.
-- Safe to run again; it does not delete data.
--
-- Passwords are NOT stored here. Supabase keeps them hashed in its own auth
-- system, so nobody (including you) can read them. People who forget a
-- password reset it by email from the Account page.

-- 1. Who signed up ----------------------------------------------------------
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text not null default '',
  email      text not null default '',
  created_at timestamptz not null default now()
);
alter table public.profiles add column if not exists phone text not null default '';

-- 2. What they applied for ---------------------------------------------------
-- track:   training | internship | projects
-- project: the product name when track = projects, otherwise empty
-- status:  received | reviewing | accepted | declined  (you change this)
create table if not exists public.applications (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  track      text not null check (track in ('training', 'internship', 'projects')),
  project    text not null default '' check (char_length(project) <= 80),
  status     text not null default 'received' check (status in ('received', 'reviewing', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  unique (user_id, track, project)
);

-- 3. Courses, and who may open each one --------------------------------------
create table if not exists public.courses (
  id          bigint generated always as identity primary key,
  title       text not null,
  description text not null default '',
  content_url text not null default '',   -- link shown as "Open course"
  created_at  timestamptz not null default now()
);

-- Add a row here (in the Table Editor) once someone has paid for a course.
create table if not exists public.enrollments (
  user_id    uuid not null references auth.users (id) on delete cascade,
  course_id  bigint not null references public.courses (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, course_id)
);

-- 4. Privacy rules: each person can only ever read their own rows ------------
alter table public.profiles     enable row level security;
alter table public.applications enable row level security;
alter table public.courses      enable row level security;
alter table public.enrollments  enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists "read own applications" on public.applications;
create policy "read own applications" on public.applications
  for select to authenticated using (user_id = (select auth.uid()));

-- People may add an application for themselves, always starting as "received".
drop policy if exists "apply for self" on public.applications;
create policy "apply for self" on public.applications
  for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'received');

drop policy if exists "read own enrollments" on public.enrollments;
create policy "read own enrollments" on public.enrollments
  for select to authenticated using (user_id = (select auth.uid()));

-- A course is visible only to people enrolled in it.
drop policy if exists "read enrolled courses" on public.courses;
create policy "read enrolled courses" on public.courses
  for select to authenticated using (
    exists (
      select 1 from public.enrollments e
      where e.course_id = courses.id and e.user_id = (select auth.uid())
    )
  );

-- No policies for update or delete: visitors cannot change status, enrol
-- themselves in a course, or touch anyone else's data. You do those from the
-- dashboard, which is not limited by these rules.

revoke all on public.profiles, public.applications, public.courses, public.enrollments from anon;
revoke all on public.profiles, public.applications, public.courses, public.enrollments from authenticated;
grant select on public.profiles, public.courses, public.enrollments to authenticated;
grant select on public.applications to authenticated;
grant insert (track, project) on public.applications to authenticated;

-- 5. On sign-up: save the profile and the first application ------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_track   text := new.raw_user_meta_data ->> 'apply_track';
  v_project text := left(coalesce(new.raw_user_meta_data ->> 'apply_project', ''), 80);
begin
  insert into public.profiles (id, full_name, email, phone)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 200),
    coalesce(new.email, ''),
    left(coalesce(new.raw_user_meta_data ->> 'phone', ''), 30)
  )
  on conflict (id) do nothing;

  if v_track in ('training', 'internship', 'projects') then
    insert into public.applications (user_id, track, project)
    values (new.id, v_track, case when v_track = 'projects' then v_project else '' end)
    on conflict do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. One list for you: every application with name, email and phone ----------
-- Open it in the Table Editor (it appears under "applications_overview").
-- security_invoker keeps the privacy rules above in force for visitors.
drop view if exists public.applications_overview;
create view public.applications_overview
with (security_invoker = true) as
select a.id, p.full_name, p.email, p.phone, a.track, a.project, a.status, a.created_at
from public.applications a
join public.profiles p on p.id = a.user_id
order by a.created_at desc;

revoke all on public.applications_overview from anon, authenticated;
