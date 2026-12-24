-- 10. Enquiries from the Adore page, and tighter function permissions -------
-- Safe to run again.
create table if not exists public.enquiries (
  id         bigint generated always as identity primary key,
  name       text not null check (char_length(name) between 2 and 120),
  email      text not null check (char_length(email) <= 200 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  phone      text not null check (phone ~ '^\+?[0-9 ()\-]{7,20}$'),
  program    text not null check (char_length(program) between 1 and 120),
  created_at timestamptz not null default now()
);
alter table public.enquiries enable row level security;
revoke all on public.enquiries from anon, authenticated;
-- Anyone may send one; only the admin can read them.
grant insert (name, email, phone, program) on public.enquiries to anon, authenticated;
grant select on public.enquiries to authenticated;
drop policy if exists "anyone may enquire" on public.enquiries;
create policy "anyone may enquire" on public.enquiries for insert to anon, authenticated with check (true);
drop policy if exists "admin reads enquiries" on public.enquiries;
create policy "admin reads enquiries" on public.enquiries for select to authenticated using ((select public.is_admin()));

-- Supabase grants every new function to anon by default. Signed-out visitors
-- only ever need verify_certificate; the trigger functions are for nobody.
revoke execute on function public.is_admin(), public.has_course_access(text), public.start_lesson(text, int),
  public.finish_lesson(text, int), public.get_quiz(text, int), public.submit_quiz(text, int, int[]),
  public.claim_certificate(text, text) from public, anon;
revoke execute on function public.handle_new_user(), public.grant_owner_admin(),
  public.orders_set_amount(), public.orders_stamp_review() from public, anon, authenticated;
