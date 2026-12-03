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
values ('elements', 'Elements', 799, 'elements/elements.zip', 'Elements.zip', true),
       -- A service, not a file: an approved order unlocks the Python guided track
       -- (progress, quizzes, certificate, internship priority). Lectures play on YouTube.
       ('python-track', 'Python guided track', 1499, '', '', true)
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


-- 9. Free courses: progress, quizzes and certificates -----------------------
-- Paid: an approved 'python-track' order unlocks the course (has_course_access).
-- Students sign in, watch each week's lecture, then pass a short quiz. Everything
-- that decides a pass happens here in the database, so it cannot be faked from
-- the browser:
--   * a lecture can only be marked watched after at least min_seconds have
--     passed since the student pressed play (half the lecture, so 2x speed works);
--   * quiz answers are never sent to the browser; submit_quiz grades them and
--     only says how many were right; 4 of 5 passes; 30 s between attempts;
--   * a certificate is only issued once every week's quiz is passed.
-- Certificates are Adore's own. They are not Harvard or CS50 certificates.
create table if not exists public.learn_courses (
  id        text primary key,
  title     text not null,
  based_on  text not null default '',
  pass_mark int  not null default 4
);
-- product: the order that unlocks this course (empty = free for every signed-in student).
alter table public.learn_courses add column if not exists product text not null default '';
insert into public.learn_courses (id, title, based_on, product)
values ('python', 'Programming with Python', 'Guided track on Harvard''s CS50P lectures (CC BY-NC-SA 4.0)', 'python-track')
on conflict (id) do update set title = excluded.title, based_on = excluded.based_on, product = excluded.product;

create table if not exists public.learn_lessons (
  course      text not null references public.learn_courses (id) on delete cascade,
  week        int  not null check (week >= 0),
  title       text not null,
  min_seconds int  not null default 0 check (min_seconds >= 0),
  primary key (course, week)
);
insert into public.learn_lessons (course, week, title, min_seconds) values
  ('python', 0, 'Functions, Variables', 3168),
  ('python', 1, 'Conditionals', 1679),
  ('python', 2, 'Loops', 2423),
  ('python', 3, 'Exceptions', 1337),
  ('python', 4, 'Libraries', 2325),
  ('python', 5, 'Unit Tests', 1533),
  ('python', 6, 'File I/O', 2765),
  ('python', 7, 'Regular Expressions', 3751),
  ('python', 8, 'Object-Oriented Programming', 5136),
  ('python', 9, 'Et Cetera', 2700)
on conflict (course, week) do update set title = excluded.title, min_seconds = excluded.min_seconds;

-- The answer column is never readable by students: there is no policy on this table.
create table if not exists public.learn_questions (
  course   text not null,
  week     int  not null,
  position int  not null,
  prompt   text not null,
  options  jsonb not null check (jsonb_typeof(options) = 'array'),
  answer   int  not null,
  primary key (course, week, position),
  foreign key (course, week) references public.learn_lessons (course, week) on delete cascade
);
insert into public.learn_questions (course, week, position, prompt, options, answer) values
  ('python', 0, 0, 'What does print("Hello, " + "world") show?', '["Hello, world", "Hello,world", "\"Hello, \" + \"world\"", "An error"]'::jsonb, 0),
  ('python', 0, 1, 'What type of value does input() return?', '["float", "bool", "str (text)", "int"]'::jsonb, 2),
  ('python', 0, 2, 'Which turns the text "42" into the whole number 42?', '["int(\"42\")", "str(\"42\")", "float(\"42\")", "len(\"42\")"]'::jsonb, 0),
  ('python', 0, 3, 'What does round(3.14159, 2) return?', '["3", "3.15", "3.14", "3.1"]'::jsonb, 2),
  ('python', 0, 4, 'In def hello(to="world"):, what is "world"?', '["A default value for the parameter to", "The value hello returns", "A global variable", "A comment"]'::jsonb, 0),
  ('python', 1, 0, 'Which operator checks whether two values are equal?', '["=>", "==", "=", "!="]'::jsonb, 1),
  ('python', 1, 1, 'x = 7. What does this print?  if x % 2 == 0: print("even")  else: print("odd")', '["even", "7", "Nothing", "odd"]'::jsonb, 3),
  ('python', 1, 2, 'Which keyword checks another condition after an if?', '["then", "elif", "else if", "elseif"]'::jsonb, 1),
  ('python', 1, 3, 'What is True and False?', '["True", "None", "An error", "False"]'::jsonb, 3),
  ('python', 1, 4, 'Which of these values counts as false in an if?', '["[0]", "0", "\"0\"", "\" \""]'::jsonb, 1),
  ('python', 2, 0, 'How many lines does  for i in range(3): print(i)  print?', '["4", "0", "3", "2"]'::jsonb, 2),
  ('python', 2, 1, 'Which numbers does range(1, 4) give?', '["1, 2, 3", "1, 2, 3, 4", "0, 1, 2, 3", "4"]'::jsonb, 0),
  ('python', 2, 2, 'Which keyword leaves a loop straight away?', '["pass", "skip", "break", "continue"]'::jsonb, 2),
  ('python', 2, 3, 'What is len(["a", "b", "c"])?', '["3", "2", "4", "\"c\""]'::jsonb, 0),
  ('python', 2, 4, 'How do you get the value stored under the key "name" in a dict d?', '["d(name)", "d[0]", "d[\"name\"]", "d.name"]'::jsonb, 2),
  ('python', 3, 0, 'Which exception does int("cat") raise?', '["TypeError", "NameError", "KeyError", "ValueError"]'::jsonb, 3),
  ('python', 3, 1, 'In try / except / else, when does the else block run?', '["Never", "Only when the try block raised no exception", "Only when an exception was raised", "Always, after except"]'::jsonb, 1),
  ('python', 3, 2, 'Using a variable that was never defined raises which exception?', '["ValueError", "SyntaxError", "IndexError", "NameError"]'::jsonb, 3),
  ('python', 3, 3, 'What does pass do?', '["Raises an exception", "Nothing: it is a placeholder", "Skips to the next loop round", "Ends the program"]'::jsonb, 1),
  ('python', 3, 4, 'Which keyword raises an exception yourself?', '["throw", "error", "except", "raise"]'::jsonb, 3),
  ('python', 4, 0, 'Which line imports only choice from the random module?', '["from random import choice", "import choice from random", "import random.choice", "using random.choice"]'::jsonb, 0),
  ('python', 4, 1, 'Where does Python keep command-line arguments?', '["input.args", "argv()", "sys.argv", "os.args"]'::jsonb, 2),
  ('python', 4, 2, 'Which tool installs third-party Python packages?', '["pip", "apt", "npm", "brew"]'::jsonb, 0),
  ('python', 4, 3, 'What is sys.argv[0]?', '["How many arguments there are", "The Python version", "The name of the program being run", "The first argument after the program name"]'::jsonb, 2),
  ('python', 4, 4, 'What does json.loads(text) do?', '["Turns JSON text into Python lists and dicts", "Saves JSON to a file", "Downloads JSON from the web", "Prints JSON nicely"]'::jsonb, 0),
  ('python', 5, 0, 'Which keyword makes a test fail when a condition is false?', '["expect", "assert", "check", "verify"]'::jsonb, 1),
  ('python', 5, 1, 'Which tool does the course use to run tests?', '["jest", "mocha", "junit", "pytest"]'::jsonb, 3),
  ('python', 5, 2, 'pytest finds test functions whose names start with…', '["spec_", "test_", "check_", "it_"]'::jsonb, 1),
  ('python', 5, 3, 'How do you test that code raises ValueError with pytest?', '["assert ValueError", "pytest.error(ValueError)", "You cannot test exceptions", "with pytest.raises(ValueError):"]'::jsonb, 3),
  ('python', 5, 4, 'Why write  if __name__ == "__main__": main() ?', '["It imports pytest", "So importing the file, for example in tests, does not run main", "It makes the code faster", "Functions do not work without it"]'::jsonb, 1),
  ('python', 6, 0, 'Which mode opens a file to add text to the end of it?', '["\"w\"", "\"x\"", "\"a\"", "\"r\""]'::jsonb, 2),
  ('python', 6, 1, 'Why use  with open(...) as file: ?', '["The file is closed automatically", "The file opens faster", "The file is encrypted", "Only the first line is read"]'::jsonb, 0),
  ('python', 6, 2, 'Which module reads comma-separated (CSV) files?', '["re", "sys", "csv", "json"]'::jsonb, 2),
  ('python', 6, 3, 'What happens when you open an existing file with "w"?', '["Its contents are erased, then you write", "New text is added to the end", "Python raises an error", "It opens read-only"]'::jsonb, 0),
  ('python', 6, 4, 'csv.DictReader gives you each row as…', '["A tuple of numbers", "A file object", "A dict keyed by the column headings", "One long string"]'::jsonb, 2),
  ('python', 7, 0, 'Which module gives Python regular expressions?', '["regex", "rx", "pattern", "re"]'::jsonb, 3),
  ('python', 7, 1, 'In a regular expression, what does \d match?', '["A space", "Any digit", "Any letter", "A full stop"]'::jsonb, 1),
  ('python', 7, 2, 'What do ^ and $ mark in a pattern?', '["Any character", "An optional part", "A group", "The start and the end of the text"]'::jsonb, 3),
  ('python', 7, 3, 'What does re.search return when nothing matches?', '["An empty string", "None", "False", "0"]'::jsonb, 1),
  ('python', 7, 4, 'What does + mean after a character in a pattern?', '["Zero or more of it", "It is optional", "Exactly one of it", "One or more of it"]'::jsonb, 3),
  ('python', 8, 0, 'Which method runs when a new object is created?', '["__init__", "__str__", "__call__", "create"]'::jsonb, 0),
  ('python', 8, 1, 'Inside a method, what does self refer to?', '["The parent class", "The module", "The object the method was called on", "The class name"]'::jsonb, 2),
  ('python', 8, 2, 'What is __str__ used for?', '["The text shown when you print the object", "Comparing two objects", "Deleting the object", "Creating the object"]'::jsonb, 0),
  ('python', 8, 3, 'What does @property let you do?', '["Delete an attribute", "Import a class", "Control how an attribute is read, for example to validate it", "Make a method private"]'::jsonb, 2),
  ('python', 8, 4, 'What does  class Student(Person):  mean?', '["Student inherits from Person", "Person inherits from Student", "Student is a function", "Student and Person are the same class"]'::jsonb, 0),
  ('python', 9, 0, 'What does a set keep?', '["Only numbers", "Only unique values", "Key and value pairs", "Values in sorted order with repeats"]'::jsonb, 1),
  ('python', 9, 1, 'What is [x * 2 for x in range(3)]?', '["[2, 4, 6]", "[0, 1, 2]", "6", "[0, 2, 4]"]'::jsonb, 3),
  ('python', 9, 2, 'Which keyword lets a function hand back values one at a time?', '["next", "yield", "return", "give"]'::jsonb, 1),
  ('python', 9, 3, 'In def f(*args):, what is args?', '["A dict of keyword arguments", "A list of the function''s local variables", "The number of arguments", "A tuple of the extra positional arguments"]'::jsonb, 3),
  ('python', 9, 4, 'How are constants usually named in Python?', '["Capitalized", "ALL_CAPS", "camelCase", "_leading_underscore"]'::jsonb, 1)
on conflict (course, week, position) do update
  set prompt = excluded.prompt, options = excluded.options, answer = excluded.answer;

create table if not exists public.learn_progress (
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  course          text not null,
  week            int  not null,
  started_at      timestamptz,
  watched_at      timestamptz,
  passed_at       timestamptz,
  best_score      int not null default 0,
  attempts        int not null default 0,
  last_attempt_at timestamptz,
  primary key (user_id, course, week),
  foreign key (course, week) references public.learn_lessons (course, week) on delete cascade
);

create table if not exists public.certificates (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references auth.users (id) on delete cascade,
  course    text not null references public.learn_courses (id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 2 and 80),
  issued_at timestamptz not null default now(),
  unique (user_id, course)
);

alter table public.learn_courses   enable row level security;
alter table public.learn_lessons   enable row level security;
alter table public.learn_questions enable row level security;
alter table public.learn_progress  enable row level security;
alter table public.certificates    enable row level security;

drop policy if exists "anyone reads courses" on public.learn_courses;
create policy "anyone reads courses" on public.learn_courses for select to anon, authenticated using (true);
drop policy if exists "anyone reads lessons" on public.learn_lessons;
create policy "anyone reads lessons" on public.learn_lessons for select to anon, authenticated using (true);
drop policy if exists "read own progress" on public.learn_progress;
create policy "read own progress" on public.learn_progress
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "read own certificates" on public.certificates;
create policy "read own certificates" on public.certificates
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));

-- Students change nothing directly; the functions below do it for them.
revoke all on public.learn_questions from anon, authenticated;
revoke insert, update, delete on public.learn_progress from anon, authenticated;
revoke insert, update, delete on public.certificates  from anon, authenticated;
revoke insert, update, delete on public.learn_courses from anon, authenticated;
revoke insert, update, delete on public.learn_lessons from anon, authenticated;

-- Paid courses: only students with an approved order (or you) can use them.
create or replace function public.has_course_access(p_course text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from learn_courses k where k.id = p_course and (
    k.product = ''
    or (select public.is_admin())
    or exists (select 1 from orders o where o.user_id = auth.uid() and o.product = k.product and o.status = 'approved')
  ));
$$;
revoke all on function public.has_course_access(text) from public;
grant execute on function public.has_course_access(text) to authenticated;

-- Press play: remembers when the student first started this week.
create or replace function public.start_lesson(p_course text, p_week int)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); t timestamptz;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if not public.has_course_access(p_course) then raise exception 'no_access'; end if;
  if not exists (select 1 from learn_lessons where course = p_course and week = p_week) then
    raise exception 'no_such_lesson';
  end if;
  insert into learn_progress (user_id, course, week, started_at)
  values (uid, p_course, p_week, now())
  on conflict (user_id, course, week) do update
    set started_at = coalesce(learn_progress.started_at, now())
  returning started_at into t;
  return t;
end $$;

-- Mark watched: only once enough time has passed since play was pressed.
create or replace function public.finish_lesson(p_course text, p_week int)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r learn_progress; need int; t timestamptz;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if not public.has_course_access(p_course) then raise exception 'no_access'; end if;
  select * into r from learn_progress where user_id = uid and course = p_course and week = p_week;
  if r.started_at is null then raise exception 'not_started'; end if;
  if r.watched_at is not null then return r.watched_at; end if;
  select min_seconds into need from learn_lessons where course = p_course and week = p_week;
  if now() < r.started_at + make_interval(secs => need) then
    raise exception 'too_soon:%', ceil(extract(epoch from (r.started_at + make_interval(secs => need) - now())))::int;
  end if;
  update learn_progress set watched_at = now()
  where user_id = uid and course = p_course and week = p_week returning watched_at into t;
  return t;
end $$;

-- The quiz, without its answers, once the lecture is watched.
create or replace function public.get_quiz(p_course text, p_week int)
returns table (q_position int, prompt text, options jsonb)
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if not public.has_course_access(p_course) then raise exception 'no_access'; end if;
  if not exists (select 1 from learn_progress where user_id = auth.uid() and course = p_course
                 and week = p_week and watched_at is not null) then
    raise exception 'not_watched';
  end if;
  return query select q.position, q.prompt, q.options from learn_questions q
    where q.course = p_course and q.week = p_week order by q.position;
end $$;

-- Grade a quiz. Answers are 0-based option numbers in question order.
create or replace function public.submit_quiz(p_course text, p_week int, p_answers int[])
returns table (score int, total int, passed boolean)
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r learn_progress; s int; n int; mark int;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if not public.has_course_access(p_course) then raise exception 'no_access'; end if;
  select * into r from learn_progress where user_id = uid and course = p_course and week = p_week for update;
  if r.watched_at is null then raise exception 'not_watched'; end if;
  if r.passed_at is not null then
    return query select r.best_score, (select count(*)::int from learn_questions q where q.course = p_course and q.week = p_week), true;
    return;
  end if;
  if r.last_attempt_at is not null and now() < r.last_attempt_at + interval '30 seconds' then
    raise exception 'wait:%', ceil(extract(epoch from (r.last_attempt_at + interval '30 seconds' - now())))::int;
  end if;
  select count(*)::int,
         count(*) filter (where q.answer = p_answers[q.position + 1])::int
    into n, s
    from learn_questions q where q.course = p_course and q.week = p_week;
  select least(pass_mark, n) into mark from learn_courses where id = p_course;
  update learn_progress
     set attempts = attempts + 1, last_attempt_at = now(),
         best_score = greatest(best_score, s),
         passed_at = case when s >= mark then now() else null end
   where user_id = uid and course = p_course and week = p_week;
  return query select s, n, s >= mark;
end $$;

-- Issue the certificate once every week is passed. The name is fixed once issued.
create or replace function public.claim_certificate(p_course text, p_name text)
returns uuid language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); cid uuid; missing int;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if not public.has_course_access(p_course) then raise exception 'no_access'; end if;
  select id into cid from certificates where user_id = uid and course = p_course;
  if cid is not null then return cid; end if;
  select count(*) into missing from learn_lessons l
   where l.course = p_course and not exists (
     select 1 from learn_progress p where p.user_id = uid and p.course = l.course
       and p.week = l.week and p.passed_at is not null);
  if missing > 0 or not exists (select 1 from learn_lessons where course = p_course) then
    raise exception 'not_finished';
  end if;
  insert into certificates (user_id, course, full_name)
  values (uid, p_course, btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')))
  returning id into cid;
  return cid;
end $$;

-- Anyone with the link can check a certificate is real. Shows the name, course and date only.
create or replace function public.verify_certificate(p_id uuid)
returns table (full_name text, course_title text, based_on text, issued_at timestamptz)
language sql stable security definer set search_path = public as $$
  select c.full_name, k.title, k.based_on, c.issued_at
  from certificates c join learn_courses k on k.id = c.course
  where c.id = p_id;
$$;

revoke all on function public.start_lesson(text, int)            from public;
revoke all on function public.finish_lesson(text, int)           from public;
revoke all on function public.get_quiz(text, int)                from public;
revoke all on function public.submit_quiz(text, int, int[])      from public;
revoke all on function public.claim_certificate(text, text)      from public;
revoke all on function public.verify_certificate(uuid)           from public;
grant execute on function public.start_lesson(text, int)         to authenticated;
grant execute on function public.finish_lesson(text, int)        to authenticated;
grant execute on function public.get_quiz(text, int)             to authenticated;
grant execute on function public.submit_quiz(text, int, int[])   to authenticated;
grant execute on function public.claim_certificate(text, text)   to authenticated;
grant execute on function public.verify_certificate(uuid)        to anon, authenticated;

-- For you: everyone who has earned a certificate, with contact details (for internships).
create or replace view public.certificates_overview with (security_invoker = on) as
select c.id, c.course, c.full_name, p.email, p.phone, c.issued_at
from public.certificates c
join public.profiles p on p.id = c.user_id
order by c.issued_at desc;
revoke all on public.certificates_overview from anon;
grant select on public.certificates_overview to authenticated;
