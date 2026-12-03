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

-- 7. Selling products: UPI payments you approve by hand ----------------------
-- How it works:
--   1. A signed-in customer pays by UPI and submits the 12-digit UPI reference
--      (UTR). That creates an order with status 'pending'.
--   2. You check the payment in your bank app, then approve or reject it on the
--      Account page (Payments panel) or in the Table Editor.
--   3. Once approved, the customer can download the product file from the
--      private 'products' storage bucket. Nobody else can.

-- Who may approve payments. Add yourself after signing up once on the site:
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'YOUR-EMAIL' on conflict do nothing;
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- What is for sale. The price here is the one that counts; the site only displays it.
create table if not exists public.products (
  id         text primary key,
  name       text not null,
  price_inr  integer not null check (price_inr > 0),
  file_path  text not null default '',   -- path inside the 'products' bucket
  file_name  text not null default '',   -- name the customer's download is saved as
  on_sale    boolean not null default false
);
alter table public.products enable row level security;
drop policy if exists "anyone can see products" on public.products;
create policy "anyone can see products" on public.products for select to anon, authenticated using (true);
revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;

insert into public.products (id, name, price_inr, file_path, file_name, on_sale)
values ('elements', 'Elements', 799, 'elements/elements.zip', 'Elements.zip', true)
on conflict (id) do update set name = excluded.name, price_inr = excluded.price_inr,
  file_path = excluded.file_path, file_name = excluded.file_name, on_sale = excluded.on_sale;

-- Orders.
-- status: pending (waiting for you) | approved (download unlocked) | rejected
create table if not exists public.orders (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  product     text not null references public.products (id),
  ref         text not null check (ref ~ '^ORX-[A-Z0-9]{6}$'),   -- code put in the UPI note
  utr         text not null check (utr ~ '^[0-9]{12}$'),         -- UPI reference from the payer's app
  amount_inr  integer not null,
  status      text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at  timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (utr)
);
-- One open order per person per product (a rejected one can be retried).
create unique index if not exists orders_one_open
  on public.orders (user_id, product) where status <> 'rejected';

-- The amount always comes from the products table, never from the browser.
create or replace function public.orders_set_amount()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  select p.price_inr into new.amount_inr from public.products p where p.id = new.product and p.on_sale;
  if new.amount_inr is null then
    raise exception 'This product is not on sale';
  end if;
  new.status := 'pending';
  new.reviewed_at := null;
  return new;
end;
$$;
drop trigger if exists orders_before_insert on public.orders;
create trigger orders_before_insert
  before insert on public.orders
  for each row execute function public.orders_set_amount();

-- Stamp the time whenever you approve or reject.
create or replace function public.orders_stamp_review()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    new.reviewed_at := now();
  end if;
  return new;
end;
$$;
drop trigger if exists orders_before_update on public.orders;
create trigger orders_before_update
  before update on public.orders
  for each row execute function public.orders_stamp_review();

alter table public.orders enable row level security;

drop policy if exists "read own orders" on public.orders;
create policy "read own orders" on public.orders
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "place own order" on public.orders;
create policy "place own order" on public.orders
  for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists "admin reviews orders" on public.orders;
create policy "admin reviews orders" on public.orders
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

revoke all on public.orders from anon, authenticated;
grant select on public.orders to authenticated;
grant insert (product, ref, utr) on public.orders to authenticated;
grant update (status) on public.orders to authenticated;

-- The admin can see who placed an order.
drop policy if exists "admin reads profiles" on public.profiles;
create policy "admin reads profiles" on public.profiles
  for select to authenticated using ((select public.is_admin()));

-- One list for you, with the buyer's name, email and phone.
drop view if exists public.orders_overview;
create view public.orders_overview
with (security_invoker = true) as
select o.id, o.status, o.product, o.amount_inr, o.ref, o.utr, p.full_name, p.email, p.phone, o.created_at, o.reviewed_at
from public.orders o
join public.profiles p on p.id = o.user_id
order by o.created_at desc;
revoke all on public.orders_overview from anon;
grant select on public.orders_overview to authenticated;

-- 8. The private file store -------------------------------------------------
-- Upload the product file to the 'products' bucket at the file_path above
-- (Storage → products → elements/elements.zip). The bucket is private: a file
-- can only be fetched by someone whose order for it is approved, or by you.
insert into storage.buckets (id, name, public)
values ('products', 'products', false)
on conflict (id) do update set public = false;

drop policy if exists "buyers download their products" on storage.objects;
create policy "buyers download their products" on storage.objects
  for select to authenticated using (
    bucket_id = 'products' and (
      (select public.is_admin())
      or exists (
        select 1
        from public.orders o
        join public.products p on p.id = o.product
        where o.user_id = (select auth.uid())
          and o.status = 'approved'
          and p.file_path = storage.objects.name
      )
    )
  );
