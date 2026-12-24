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

-- The owner's email becomes admin automatically, but only once it is confirmed
-- (so nobody else can claim it by signing up with that address first).
create or replace function public.grant_owner_admin()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if lower(new.email) = 'ronitraheja01@gmail.com' and new.email_confirmed_at is not null then
    insert into public.admins (user_id) values (new.id) on conflict do nothing;
  end if;
  return new;
end $$;
revoke all on function public.grant_owner_admin() from public;
drop trigger if exists grant_owner_admin on auth.users;
create trigger grant_owner_admin
  after insert or update of email_confirmed_at on auth.users
  for each row execute function public.grant_owner_admin();
insert into public.admins (user_id)
select id from auth.users where lower(email) = 'ronitraheja01@gmail.com' and email_confirmed_at is not null
on conflict do nothing;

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
-- Only what is on sale is public, so the price of a training that isn't open yet stays private.
create policy "anyone can see products" on public.products for select to anon, authenticated using (on_sale);
revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;

insert into public.products (id, name, price_inr, file_path, file_name, on_sale)
values ('elements', 'Elements', 799, 'elements/elements.zip', 'Elements.zip', true),
       -- A service, not a file: an approved order unlocks the Python guided track
       -- (progress, quizzes, certificate, internship). Lectures play on YouTube.
       ('python-track', 'Internship Training: Python', 1499, '', '', true),
       -- Coming soon: on_sale false hides the price and blocks orders. Set it to true to open one.
       -- Internship trainings (services, like the Python track): an approved order unlocks
       -- the training; finishing it leads to an internship.
       ('mcp-track', 'MCP internship training', 1499, '', '', false),
       ('ai-frontend-track', 'Frontend in AI internship training', 1499, '', '', false),
       ('ai-backend-track', 'Backend in AI internship training', 1499, '', '', false)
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

-- Someone who bought a product can still download it after it goes off sale.
drop policy if exists "buyers see what they ordered" on public.products;
create policy "buyers see what they ordered" on public.products for select to authenticated
  using (exists (select 1 from public.orders o where o.product = products.id and o.user_id = (select auth.uid())));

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
values ('python', 'Internship Training: Python', 'Guided track on Harvard''s CS50P lectures (CC BY-NC-SA 4.0)', 'python-track')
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

-- Internship trainings, built on AI Engineering from Scratch by Rohit Ghumare (MIT License;
-- notice in assets/licenses/ai-engineering-from-scratch-MIT.txt). Lessons are written pages on
-- aiengineeringfromscratch.com; min_seconds is half the reading time. Quiz questions are taken
-- from each lesson's quiz.json in that repository.
insert into public.learn_courses (id, title, based_on, product) values
  ('mcp', 'Internship Training: MCP', 'Training track on AI Engineering from Scratch (MIT License)', 'mcp-track'),
  ('ai-frontend', 'Internship Training: Frontend in AI', 'Training track on AI Engineering from Scratch (MIT License)', 'ai-frontend-track'),
  ('ai-backend', 'Internship Training: Backend in AI', 'Training track on AI Engineering from Scratch (MIT License)', 'ai-backend-track')
on conflict (id) do update set title = excluded.title, based_on = excluded.based_on, product = excluded.product;

insert into public.learn_lessons (course, week, title, min_seconds) values
  ('mcp', 0, 'MCP fundamentals', 180),
  ('mcp', 1, 'Build an MCP server', 180),
  ('mcp', 2, 'Build an MCP client', 300),
  ('mcp', 3, 'Transports: stdio and HTTP', 300),
  ('mcp', 4, 'Resources and prompts', 300),
  ('mcp', 5, 'Tool contracts and content', 450),
  ('mcp', 6, 'Security: poisoned tools', 300),
  ('mcp', 7, 'Authorization and OAuth', 300),
  ('ai-frontend', 0, 'Frame the task before code', 180),
  ('ai-frontend', 1, 'Plan from evidence', 180),
  ('ai-frontend', 2, 'Instructions that hold', 300),
  ('ai-frontend', 3, 'Runtime feedback loops', 180),
  ('ai-frontend', 4, 'Verification gates', 180),
  ('ai-frontend', 5, 'A second pair of eyes: reviewer agents', 180),
  ('ai-frontend', 6, 'From a function to a shareable app', 750),
  ('ai-frontend', 7, 'Interactive apps inside AI chats', 300),
  ('ai-backend', 0, 'Prompt engineering', 900),
  ('ai-backend', 1, 'Structured outputs', 450),
  ('ai-backend', 2, 'Embeddings', 600),
  ('ai-backend', 3, 'RAG: retrieval-augmented generation', 450),
  ('ai-backend', 4, 'Advanced RAG', 600),
  ('ai-backend', 5, 'Evaluating LLM apps', 750),
  ('ai-backend', 6, 'Caching and cost', 750),
  ('ai-backend', 7, 'Ship a production AI app', 900)
on conflict (course, week) do update set title = excluded.title, min_seconds = excluded.min_seconds;

insert into public.learn_questions (course, week, position, prompt, options, answer) values
  ('mcp', 0, 0, 'Which two params._meta fields are required on every modern request?', '["clientInfo and requestedCacheScope", "protocolVersion and clientCapabilities", "sessionId and serverCapabilities", "serverInfo and supportedVersions"]'::jsonb, 1),
  ('mcp', 0, 1, 'What method must every modern MCP server implement for up-front discovery?', '["tools/list", "initialize", "server/discover", "notifications/initialized"]'::jsonb, 2),
  ('mcp', 0, 2, 'What does error code -32022 mean?', '["Method not found in server", "Internal server error", "Request header mismatch", "Unsupported protocol version"]'::jsonb, 3),
  ('mcp', 0, 3, 'Which result requires ttlMs and cacheScope in MCP 2026-07-28?', '["A JSON-RPC error", "A tools/list result", "A tools/call result", "A cancellation notification"]'::jsonb, 1),
  ('mcp', 0, 4, 'How should a server choose capabilities for the current request?', '["Read them from Mcp-Session-Id", "Infer them from the process", "Reuse the first request''s declaration", "Read them from the current request metadata"]'::jsonb, 3),
  ('mcp', 1, 0, 'Which method must a modern server implement?', '["initialize", "server/discover", "resources/subscribe", "shutdown"]'::jsonb, 1),
  ('mcp', 1, 1, 'Which successful result fields are required on tools/list?', '["protocolVersion, serverInfo, and tools", "resultType, ttlMs, cacheScope, tools", "initialized, sessionId, and tools", "sessionId, capabilities, and tools"]'::jsonb, 1),
  ('mcp', 1, 2, 'Why should a server sort tools deterministically?', '["To stabilize caches and model context", "To create a session for later calls", "To negotiate the protocol version", "To replace the authorization check"]'::jsonb, 0),
  ('mcp', 1, 3, 'A valid tool call runs but the domain operation fails. Which shape fits?', '["notifications/initialized", "HTTP DELETE to end the session", "A full result with isError true", "A new server-to-client request"]'::jsonb, 2),
  ('mcp', 1, 4, 'What should end a stdio server''s transport lifetime?', '["EOF on stdin", "A GET request", "A mandatory shutdown RPC", "Mcp-Session-Id expiry"]'::jsonb, 0),
  ('mcp', 2, 0, 'A discovery probe returns -32022 with a mutually supported version. What should the client do?', '["Retry discovery at the supported version", "Send initialize and fall back to legacy", "Open an HTTP GET stream to the server", "Ignore the server and mark it failed"]'::jsonb, 0),
  ('mcp', 2, 1, 'Which condition is sufficient to select the legacy era?', '["Any -32601 error", "The peer is allowlisted and a bounded initialize probe returns a valid legacy result", "The peer appears on a legacy allowlist, with no initialize probe needed to confirm it", "A discovery timeout by itself, since slow servers are assumed to speak the legacy era"]'::jsonb, 1),
  ('mcp', 2, 2, 'How should a client handle two tools named search?', '["Silently overwrite one with the other", "Trust startup order to pick the winner", "Prefix or reject by declared policy", "Create a protocol session per tool"]'::jsonb, 2),
  ('mcp', 2, 3, 'A legacy result omits resultType after the client negotiated a legacy era. How is it interpreted?', '["As input_required", "As complete", "As a transport error", "As server/discover"]'::jsonb, 1),
  ('mcp', 2, 4, 'What must happen after a modern transport loss before routing resumes?', '["Reconnect, rediscover, and relist", "Resume with Last-Event-ID", "Echo Mcp-Session-Id", "Reuse old connection metadata"]'::jsonb, 0),
  ('mcp', 3, 0, 'What should a modern-only MCP endpoint return for GET and DELETE?', '["301", "200", "202", "405"]'::jsonb, 3),
  ('mcp', 3, 1, 'Which headers must match the body on every modern request?', '["Mcp-Session-Id and Last-Event-ID", "ETag and If-None-Match", "MCP-Protocol-Version and Mcp-Method", "Cookie and Host"]'::jsonb, 2),
  ('mcp', 3, 2, 'How does a client request long-lived change notifications?', '["POST subscriptions/listen", "resources/subscribe", "Mcp-Session-Id", "GET /mcp"]'::jsonb, 0),
  ('mcp', 3, 3, 'A modern request-scoped SSE stream breaks before its final response. What next?', '["DELETE the session", "Reuse the same response stream", "Resume with Last-Event-ID", "Retry safely with a new JSON-RPC id"]'::jsonb, 3),
  ('mcp', 3, 4, 'What should a server do with Mcp-Session-Id on a 2026-07-28 request?', '["Ignore it and do not echo it", "Reject every request that includes it", "Use it for routing", "Rotate it"]'::jsonb, 0),
  ('mcp', 4, 0, 'What should a 2026-07-28 server return when resources/read receives an unknown resource URI?', '["A resources/list_changed notification", "JSON-RPC error -32601", "An empty successful contents array", "JSON-RPC error -32602"]'::jsonb, 3),
  ('mcp', 4, 1, 'Which cache policy is safest for a user-owned note returned by resources/read?', '["Public because the URI is stable", "Shared across users when the MIME type matches", "Private with a bounded TTL", "Public with an unlimited TTL"]'::jsonb, 2),
  ('mcp', 4, 2, 'What identifies every notification on a subscriptions/listen response stream?', '["The listen request ID in subscription metadata", "The resource MIME type in subscription metadata", "A newly generated protocol session in metadata", "The server process ID in subscription metadata"]'::jsonb, 0),
  ('mcp', 4, 3, 'Why must resources/list and prompts/list be deterministic for the same request inputs?', '["To grant public access to all returned entries", "To avoid validating pagination cursors", "To stabilize caches, snapshots, and host interfaces", "To make list membership depend on a prior read"]'::jsonb, 2),
  ('mcp', 4, 4, 'What must a current MCP server expose even when clients may call resources/list directly?', '["A resources/subscribe method for every URI", "An initialize method that creates a protocol session", "A standalone HTTP GET event stream", "server/discover with supported revisions and capabilities"]'::jsonb, 3),
  ('mcp', 5, 0, 'A tools/list result contains nextCursor as an empty string. What should the client do?', '["Treat the empty string as the end of pagination and stop requesting", "Send another list request with the exact empty string cursor", "Replace it with cursor zero and request the first page again", "Decode it as base64 to discover the next page number to request"]'::jsonb, 1),
  ('mcp', 5, 1, 'Which parameter should be rejected by a strict deployment policy when marked with x-mcp-header?', '["A string token field mirrored as Token", "An integer shard field mirrored as Shard", "A string region field mirrored as Region", "A boolean dry_run field mirrored as Dry-Run"]'::jsonb, 0),
  ('mcp', 5, 2, 'What is the main difference between a resource_link block and an embedded resource block?', '["A resource link points to data fetched later; an embedded resource carries it now", "A resource link is automatically authorized forever, but an embedded one expires", "An embedded resource must also appear in resources/list, while a link may not", "Only resource links can include a URI, while embedded resources cannot name one"]'::jsonb, 0),
  ('mcp', 5, 3, 'How should a client handle one malformed tool descriptor in a tools/list page?', '["Reject that tool while continuing to evaluate unrelated tools", "Silently repair the descriptor", "Expose it but add a warning to the model prompt", "Treat every tool execution as a JSON-RPC notification"]'::jsonb, 0),
  ('mcp', 5, 4, 'Which failure belongs in a JSON-RPC error rather than a tool result with isError true?', '["A report source is temporarily unavailable", "A downstream API returns an actionable tool-specific error", "A business rule rejects a requested date", "The requested tool name does not exist"]'::jsonb, 3),
  ('mcp', 6, 0, 'What should a gateway hash after approving a tool?', '["The server display name and the date the tool was approved", "The current session identifier and the time of the approval request", "The canonical full descriptor, with description, schema, and annotations", "The tool name and the server display name shown in the catalog"]'::jsonb, 2),
  ('mcp', 6, 1, 'How should a gateway expose two backend tools both named search?', '["Ask the model to infer the right server from the tool description", "Randomly choose one backend for each call and cache that pick", "Use stable qualified names such as notes.search and issues.search", "Keep the last discovered tool and drop the earlier duplicate one"]'::jsonb, 2),
  ('mcp', 6, 2, 'Which client capability declarations support an MCP form elicitation?', '["Either elicitation: {} implicitly or elicitation: {form: {}} explicitly", "Any non-empty extensions object, whatever extensions keys it contains", "Only a protocol session that the client opened with form mode enabled", "elicitation: {url: {}} explicitly"]'::jsonb, 0),
  ('mcp', 6, 3, 'Why must requestState be integrity protected and bound to exact arguments?', '["To select a cache scope for the response sent back to the client", "To replace OAuth by proving who the user is on later requests", "To stop a client altering or reusing a confirmation for another action", "To make the JSON smaller so the retry request is cheaper to send"]'::jsonb, 2),
  ('mcp', 6, 4, 'Which is the correct order for a modern gateway?', '["Trust clientInfo, execute the call, audit it afterwards, then revoke on failure", "Accept declared capabilities as permission, authenticate, then execute the call", "Authenticate, validate the request, check capabilities, authorize, then execute", "Create a session, route by discovery order, authorize, then audit and execute"]'::jsonb, 2),
  ('mcp', 7, 0, 'What application_type should a desktop client with a loopback redirect declare during DCR fallback?', '["web", "stateless", "native", "confidential"]'::jsonb, 2),
  ('mcp', 7, 1, 'What must a client do with an authorization response iss value?', '["Normalize it and compare hostnames before using the response", "Store it as clientInfo and use it to label the registered client", "Ignore it after PKCE succeeds, since the code verifier binds the response", "Compare it exactly with the recorded issuer before using the response"]'::jsonb, 3),
  ('mcp', 7, 2, 'How should a client key issuer-minted OAuth credentials and access tokens?', '["Issuer-minted credentials by issuer and tokens by issuer plus resource", "All registrations and tokens under one global client name and issuer", "By the server display name only, reused across all of its issuers", "By protocol session identifier, refreshed whenever the client reconnects"]'::jsonb, 0),
  ('mcp', 7, 3, 'A resource returns 403 with scope notes:delete. What is the correct next step?', '["Add notes:delete to the local token scope list without authorization from the user", "Explain the scope, get consent, authorize for it, then retry with a new request id", "Send the MCP token on to the downstream API and retry the delete there", "Reuse the current token and ignore the challenge, retrying with the same request id"]'::jsonb, 1),
  ('mcp', 7, 4, 'What is the RFC 9728 metadata URL for the MCP resource https://notes.example.com/mcp?', '["https://notes.example.com/.well-known/oauth-protected-resource/mcp", "https://auth.example.com/.well-known/oauth-protected-resource", "https://notes.example.com/.well-known/oauth-protected-resource", "https://notes.example.com/mcp/.well-known/oauth-protected-resource"]'::jsonb, 0),
  ('ai-frontend', 0, 0, 'Which of these statements is a repository fact?', '["The test expects 409 at tests/test_accounts.py:44", "The API probably uses 409 for duplicate responses", "409 feels conventional", "The API should use 409 for duplicate responses"]'::jsonb, 0),
  ('ai-frontend', 0, 1, 'Why name forbidden paths?', '["To select a cheaper model for the task", "To define the negative space of the change", "To make the prompt longer for the model", "To avoid running tests on unrelated code"]'::jsonb, 1),
  ('ai-frontend', 0, 2, 'When should a human unknown pause the agent?', '["Whenever any file in the repo is unfamiliar to the agent", "Before every command, so a human can approve each one", "Only after deployment, once users report a problem in production", "When it changes behavior, risk, authority, or irreversible cost"]'::jsonb, 3),
  ('ai-frontend', 0, 3, 'What makes acceptance evidence strong?', '["It is written after coding is done, from memory", "It uses many tools to check the same claim twice", "It names the exact command and the claim it proves", "It says tests pass, without naming a command"]'::jsonb, 2),
  ('ai-frontend', 0, 4, 'When is reconnaissance sufficient?', '["When the context window is full of file contents and search results", "When each decision has evidence, delegated authority, or a named unknown", "After one search returns a result that looks relevant to the task at hand", "After reading every file in the repository, including generated code"]'::jsonb, 1),
  ('ai-frontend', 1, 0, 'Why define a shared contract before its implementations?', '["To avoid documentation, since the contract replaces it", "To delay all work until the contract is approved", "So dependent surfaces do not invent conflicting behavior", "So only one agent can work on the contract at a time"]'::jsonb, 2),
  ('ai-frontend', 1, 1, 'What does a dependency cycle usually reveal?', '["Good parallelism between the work items in a wave", "A hidden unresolved decision or bad decomposition", "Fast execution of the whole plan in one wave", "Strong evidence behind every work item in the plan"]'::jsonb, 1),
  ('ai-frontend', 1, 2, 'When can two work items share an execution wave?', '["When their dependencies are done and they are otherwise independent", "When they touch the same files and edit the same lines at once", "When neither has proof, so both can be checked together later", "When both are important enough that the team wants them done together"]'::jsonb, 0),
  ('ai-frontend', 1, 3, 'Why attach evidence to each work item?', '["To show why the change belongs and let new evidence revise it", "To replace tests, since evidence already proves the change works", "To decorate the plan with links that make it look thorough", "To satisfy a token target set for every section of the plan"]'::jsonb, 0),
  ('ai-frontend', 1, 4, 'What makes a plan resumable?', '["One worker for everything, so one context holds the whole plan", "A long initial prompt that restates the task and every rule", "Small items with status, artifacts, dependencies, and proof", "Chat history that keeps every earlier turn in the context"]'::jsonb, 2),
  ('ai-frontend', 2, 0, 'Which severity tag stops execution and requires an operator override?', '["soft", "warn", "block", "info"]'::jsonb, 2),
  ('ai-frontend', 2, 1, 'Why does the lesson recommend tagging severity at write time?', '["Linters require it, and they reject any rule file that lacks a severity field set", "Teams weaken severity under deadline pressure; writing it at write time forces calibration", "It looks prettier in markdown, which makes long rule files easier to scan at a glance", "It saves tokens, because tagged rules are compressed before the model reads them"]'::jsonb, 1),
  ('ai-frontend', 2, 2, 'What does the markdown-as-source, JSON-as-cache pattern do?', '["Replaces markdown with JSON, so the markdown file is deleted after the first successful commit", "Encrypts the rules in the markdown file and stores the decryption key in the JSON cache file", "Disables review of the markdown file once the JSON cache is regenerated on each merge request", "agent-rules.md is authored; agent-rules.lock.json is a hot-path cache rebuilt by a pre-commit hook"]'::jsonb, 3),
  ('ai-frontend', 2, 3, 'What is rule expiry as a forcing function?', '["Rules older than 24 hours fail closed and block every agent action until renewed", "Each rule has an expires_at (default 90 days); unfired rules go to quarterly review", "Rules expire automatically on a timer, and no human review is needed afterward", "Rules expire when the cache is full, and the oldest rules are evicted first"]'::jsonb, 1),
  ('ai-frontend', 2, 4, 'How do rules relate to framework guardrails?', '["Rules replace guardrails once the agent is deployed", "Only one of them is required, so teams should pick whichever is cheaper to maintain", "Guardrails enforce rules at runtime; the rule set is the readable contract they implement", "Guardrails are an alternative to rules"]'::jsonb, 2),
  ('ai-frontend', 3, 0, 'Which field MUST appear in every feedback record?', '["exit_code (never null)", "embedding_vector", "model_id", "prompt_cache_token"]'::jsonb, 0),
  ('ai-frontend', 3, 1, 'How does the runner truncate large outputs?', '["Compresses the full output with gzip and stores the compressed bytes inside each record", "Random sampling of lines from the output, seeded again from the clock for each run", "First 10 lines only, with the rest dropped and no marker left behind in the record", "Deterministic head and tail plus a ''truncated N lines'' marker, so one output gives one record"]'::jsonb, 3),
  ('ai-frontend', 3, 2, 'Why redact at write time rather than read time?', '["It is faster, since each record is cleaned once instead of again on every later read", "Read-time redaction breaks JSON parsing", "It improves compression, since redacted records shrink and fit under the rotation limit", "An attacker reaches the file on disk; read-time redaction leaves secrets in the JSONL"]'::jsonb, 3),
  ('ai-frontend', 3, 3, 'What does parent_command_id give the workbench?', '["Faster file I/O", "Lower memory use, since each retry record stores a short pointer in place of the full parent", "Retries link to a parent attempt, so audit sees the failure chain instead of independent successes", "Cheaper inference, since the model reads one parent record in place of every earlier retry"]'::jsonb, 2),
  ('ai-frontend', 3, 4, 'Why cap feedback_record.jsonl at 1 MB with rotation?', '["Disks are too slow to append to a log file that grows past one megabyte during a long run", "The agent reads only the current file; rotation bounds runtime cost and CI artifacts keep the rest", "JSON does not handle larger files, since parsers run out of memory at about 1 MB of input", "The provider charges per byte, so any feedback file above 1 MB raises the cost of each call"]'::jsonb, 1),
  ('ai-frontend', 4, 0, 'What is the gate''s override discipline?', '["Only a human can override a block, with override_reason and overridden_by in a signed audit log", "Overrides are forbidden, so a blocked task stays blocked until its findings are fixed in code", "Anyone on the team can override silently by setting a flag, and no record of it is kept", "Override requires a manager email approval, which the agent attaches to the commit message"]'::jsonb, 0),
  ('ai-frontend', 4, 1, 'What is the Hybrid Norm pairing the lesson cites?', '["GPU and CPU split, with the gate running on CPU and the reviewer model on a GPU host", "Hot/cold prompts", "Verifiable rewards (tests, exit codes) ask ''did it solve it?''; LLM rubrics ask ''is it readable?''", "Cache vs no-cache, where the gate reads fresh artifacts and the reviewer reads cached ones"]'::jsonb, 2),
  ('ai-frontend', 4, 2, 'How does defense-in-depth layer the gates?', '["IDE warnings that the human reviewer sees while reading the diff before the merge", "Pre-commit hook, CI check, pre-tool authz hook, pre-merge gate; each layer is deterministic", "A single gate at merge time, run by the reviewer agent once the diff is final and tests pass", "A chat reminder that tells the agent to run its own checks before it finishes a task"]'::jsonb, 1),
  ('ai-frontend', 4, 3, 'What does a coverage_floor check protect against?', '["Hot-path latency regressions that slow the agent loop after a code change lands", "Agents deleting failing tests; the gate fails if coverage falls below the floor", "Cold starts of the runner that make the first command of a session slow to run", "Outdated lockfiles that let the agent install package versions nobody has reviewed"]'::jsonb, 1),
  ('ai-frontend', 4, 4, 'When should --strict mode promote every warn to block?', '["Never, since promoting warns hides the findings that the daily default surfaces", "On Sundays, when the team has time to triage every finding in the backlog", "Release branches, ship-blocking PRs, and post-incident triage; strict everywhere corrodes flow", "Whenever any warn appears, since a warn that cannot block a merge is ignored by the agent and the team"]'::jsonb, 2),
  ('ai-frontend', 5, 0, 'What does role separation require?', '["A different prompt and inputs; one model can play both roles if the reviewer cannot write the diff", "A different model vendor for the reviewer, since two roles on one model share all blind spots", "A new account with separate billing for the reviewer", "Different physical hardware for the reviewer"]'::jsonb, 0),
  ('ai-frontend', 5, 1, 'What does Cloudflare''s 2026 review architecture look like?', '["One big reviewer on the top-tier model that reads the full diff and all rules at once", "Up to seven specialist reviewers in parallel under a coordinator that deduplicates findings", "A single sequential LLM pass that checks each concern one after another and merges at the end", "Round-robin between two reviewers, each handling every other pull request in sequence"]'::jsonb, 1),
  ('ai-frontend', 5, 2, 'Which of these is NOT one of the four LLM-judge biases the lesson lists?', '["Vector locality", "Verbosity bias (longer outputs score higher)", "Self-preference (same model family)", "Position bias (A,B vs B,A ordering inconsistency)"]'::jsonb, 0),
  ('ai-frontend', 5, 3, 'What is a calibration set?', '["A new training corpus built from the reviewer''s past comments and the final verdicts", "10-20 closed tasks with known verdicts, rerun on each prompt change; fix the rubric below 80%", "An A/B test fixture", "A vector index of past reviews that the reviewer queries to retrieve similar findings"]'::jsonb, 1),
  ('ai-frontend', 5, 4, 'Where does the reviewer''s report integrate with the rest of the workbench?', '["It replaces verification, so the gate is skipped whenever the reviewer approves the diff", "It only goes to the manager, who forwards the relevant pieces to each engineer by email", "It goes into the handoff packet (Lesson 40); human review starts from the report, not a blank page", "It overrides the gate, so a passing report can ship a task that failed verification"]'::jsonb, 2),
  ('ai-frontend', 6, 0, 'What are the three parts of the demo contract in this lesson?', '["The prompt, the model weights, and the GPU server", "The input, the model call, and the output", "The frontend, the backend, and the database layer", "The sign-in page, the payment page, and the result page"]'::jsonb, 1),
  ('ai-frontend', 6, 1, 'Why does the demo page send a POST request and read the stream with fetch() instead of using EventSource?', '["EventSource cannot parse the text/event-stream format that the server returns", "fetch() lowers the time to first token because it skips the response headers", "A Python http.server handler can send a stream only in reply to a POST request", "EventSource sends only GET requests, so the input goes into the URL"]'::jsonb, 3),
  ('ai-frontend', 6, 2, 'What does the demo write to its request log?', '["The full request line with its query string and the raw client IP address", "The route, status, latency, input length, and a keyed hash of the client", "The stack trace of each failed request, with the file paths and the line numbers", "The input text and the model reply, so that a reviewer can replay each request"]'::jsonb, 1),
  ('ai-frontend', 6, 3, 'The model fails after the server sent status 200 and three token events. What does the demo do?', '["It changes the status line to 500 and sends the response headers again", "It runs the model again in the background and sends new tokens with no notice", "It sends an error event in the stream, and the page shows it", "It closes the connection with no message and lets the browser time out later"]'::jsonb, 2),
  ('ai-frontend', 6, 4, 'A hundred clients each stay under the per-client rate limit. Which control stops them from using the full model budget?', '["A smaller maxlength value on the text area of the HTML form on the page", "A token bucket with a larger capacity and a faster refill for each client", "A Content-Security-Policy header that allows only one hashed inline script", "A daily usage cap that counts calls from all clients"]'::jsonb, 3),
  ('ai-frontend', 7, 0, 'How does a 2026-07-28 client advertise MCP Apps support?', '["With notifications/initialized", "With an Mcp-Session-Id header returned by the server on the first response", "In io.modelcontextprotocol/clientCapabilities.extensions on each request", "By accepting every ui:// resource that the server lists in discovery"]'::jsonb, 2),
  ('ai-frontend', 7, 1, 'What does ui/initialize initialize?', '["A protocol-level server session between host and server", "OAuth client registration for the app''s iframe origin", "The Apps postMessage bridge between an iframe and host", "The Streamable HTTP GET channel used for server events"]'::jsonb, 2),
  ('ai-frontend', 7, 2, 'Which resource response is safest for a user-independent bundled App?', '["No resultType, no cache policy, and a permissive CSP set by the host app", "resultType complete, a bounded ttlMs, public cacheScope, and deny-first CSP", "A session token embedded in the HTML, a private cacheScope, and a short ttlMs", "An unlimited ttlMs, a public cacheScope, and wildcard CSP domains for scripts"]'::jsonb, 1),
  ('ai-frontend', 7, 3, 'A host receives a resources/read body for one URI but a different Mcp-Name header. What should happen?', '["Open both resources in separate frames", "Prefer the header and ignore the body URI", "Prefer the body and ignore the header name", "Return HTTP 400 with JSON-RPC error -32020"]'::jsonb, 3),
  ('ai-frontend', 7, 4, 'What is the correct fallback for a host without MCP Apps support?', '["Return the HTML as trusted host chrome and skip the sandbox iframe", "Return plain text or structured output and omit the UI binding", "Create a hidden session and retry the call with the UI enabled", "Grant the extension automatically and render the UI in the chat"]'::jsonb, 1),
  ('ai-backend', 0, 0, 'Why should you include output format instructions in your prompts?', '["It prevents hallucination by restricting which facts the model may state", "Without it the model picks its own structure, which varies and is hard to parse", "It makes the prompt shorter because the model needs fewer other instructions", "It reduces API costs because formatted output is billed at a lower per-token rate"]'::jsonb, 1),
  ('ai-backend', 0, 1, 'What is the purpose of a system prompt?', '["To set persistent rules, role, and constraints for the entire conversation", "To define the model''s architecture and number of layers for the session", "To authenticate the API call and identify which account is sending it", "To compress the conversation history so older turns use fewer tokens"]'::jsonb, 0),
  ('ai-backend', 0, 2, 'How should you test whether a prompt change actually improved output quality?', '["Run both prompts on a diverse test set and compare metrics such as accuracy and format", "Ask the model itself whether its new answers are better than the earlier ones", "Check the API response time and token count for the new prompt on a sample call", "Read a few outputs by hand and make a judgment call about which feels better"]'::jsonb, 0),
  ('ai-backend', 0, 3, 'What is the most common mistake people make when writing prompts for LLMs?', '["Calling the wrong API endpoint, so requests reach an older model version", "Writing vague instructions that leave the model guessing about format and scope", "Not including enough worked examples to show the model the expected style", "Using too many tokens, so the prompt exceeds the context window of the model"]'::jsonb, 1),
  ('ai-backend', 0, 4, 'What are the four core components of an effective prompt?', '["System, user, assistant, and function message roles", "Query, document, answer, and relevance score", "Role, context, constraints, and output format", "Input, output, model, and temperature settings"]'::jsonb, 2),
  ('ai-backend', 1, 0, 'What is the benefit of using Pydantic models for LLM output validation?', '["They define typed schemas that validate, parse, and reject malformed outputs with clear errors", "They make API calls faster by caching validated outputs across repeated requests to the model", "They reduce token usage by compressing the JSON into a shorter binary format before sending", "They improve model accuracy by fine-tuning the model on the schema''s field names and types"]'::jsonb, 0),
  ('ai-backend', 1, 1, 'What should you do when the LLM returns invalid JSON despite instructions?', '["Switch to a different model, since the current one cannot produce valid JSON at all", "Retry with the validation error sent back to the model as context for a corrected attempt", "Increase the temperature so the model samples more formats until one of them parses", "Manually fix the JSON by hand each time a response fails, then reuse the repaired copy"]'::jsonb, 1),
  ('ai-backend', 1, 2, 'When should you use the API''s native JSON mode vs prompt-based JSON extraction?', '["Native mode for guaranteed structure; prompt-based when the model must reason about what to extract", "Always use native JSON mode, because it reasons about what to extract better than prompting", "Use prompt-based extraction; providers have deprecated native JSON mode", "They produce identical results; price per call and latency differ"]'::jsonb, 0),
  ('ai-backend', 1, 3, 'Why is getting structured JSON output from LLMs challenging?', '["JSON is too complex a format for LLMs, so their output layers cannot represent braces and quotes", "Models generate text token by token, so invalid JSON such as missing brackets or extra text can appear", "LLMs can''t generate JSON because their tokenizers have no tokens for braces, quotes, or colons", "LLMs only output plain text, so structured formats like JSON are outside what they can emit"]'::jsonb, 1),
  ('ai-backend', 1, 4, 'What is constrained decoding?', '["Limiting the model''s vocabulary size permanently by pruning rare tokens from its tokenizer", "Using a smaller model whose output space is narrower than that of the original model", "Compressing the output text after generation so that it fits within a fixed token budget", "Restricting the tokens allowed at each step so the output matches a grammar or schema"]'::jsonb, 3),
  ('ai-backend', 2, 0, 'What is the typical dimensionality of modern text embedding models?', '["2-10 dimensions", "768-3072 dimensions", "50-100 dimensions", "100,000+ dimensions"]'::jsonb, 1),
  ('ai-backend', 2, 1, 'Why should you evaluate embedding quality using retrieval benchmarks rather than just inspecting similarity scores?', '["Similarity scores don''t use cosine distance, so values cannot be compared across different models", "Retrieval benchmarks are faster to compute than checking pairwise similarity scores by hand", "Similarity scores are always wrong because embedding models add random noise to each vector", "Absolute scores vary by model; what matters is whether relevant documents outrank irrelevant ones"]'::jsonb, 3),
  ('ai-backend', 2, 2, 'When would you use a local/open-source embedding model instead of an API-based one?', '["When you need privacy, offline use, lower cost at scale, or domain-specific fine-tuning", "API models don''t support batching, so large corpora take far too long to embed in one pass", "Local models produce higher quality embeddings than hosted API models on public benchmarks", "Local models are always better, whatever the task, budget, or hardware you have"]'::jsonb, 0),
  ('ai-backend', 2, 3, 'What problem do embeddings solve that keyword search cannot?', '["Embeddings work offline, while keyword search needs a live network connection to a server", "Embeddings use less storage than an inverted keyword index built over the same documents", "Embeddings are faster than keyword search because lookups need no index structure at all", "They capture meaning, matching ''payment didn''t go through'' to ''charge was declined'' without shared words"]'::jsonb, 3),
  ('ai-backend', 2, 4, 'What does cosine similarity measure between two embedding vectors?', '["The angle between the vectors, so direction matters but magnitude does not", "The Euclidean distance between the endpoints of the two vectors in the space", "The sum of their components after normalizing each vector to unit length", "The number of dimensions in which the two vectors hold exactly the same value"]'::jsonb, 0),
  ('ai-backend', 3, 0, 'What is the correct order of steps in a basic RAG pipeline?', '["Chunk, embed chunks, store in vector DB, embed query, retrieve similar chunks, generate answer", "Generate an answer, retrieve documents, embed the results, chunk the output, then store it", "Embed the query, generate an answer, retrieve documents to check it, then chunk and store them", "Store documents, query the LLM, then add the matching documents to the final response text"]'::jsonb, 0),
  ('ai-backend', 3, 1, 'What is a common failure mode in basic RAG systems?', '["The LLM refuses to answer because the retrieved text is longer than its maximum input limit", "The vector database crashes under concurrent load", "The embeddings are too large to store", "Retrieved chunks resemble the query but lack the answer, e.g. ''revenue strategy'' for ''Q3 revenue numbers''"]'::jsonb, 3),
  ('ai-backend', 3, 2, 'How do you evaluate RAG quality?', '["By checking that the LLM produces some output for each test question in a sample set", "Retrieval metrics (right chunks?) plus generation metrics (answer faithful to the context?)", "By measuring response time only, since slower answers imply weaker retrieval quality overall", "By counting the number of retrieved documents per query, since more documents mean better recall"]'::jsonb, 1),
  ('ai-backend', 3, 3, 'What does RAG stand for and what problem does it solve?', '["Recurrent Attention Generation: improving the attention mechanisms inside transformer layers", "Retrieval-Augmented Generation: giving LLMs external knowledge they weren''t trained on", "Reduced Architecture Generation: making models smaller through pruning and distillation", "Random Augmented Generation: generating random outputs to increase answer diversity"]'::jsonb, 1),
  ('ai-backend', 3, 4, 'Why is RAG preferred over fine-tuning for most knowledge-grounded applications?', '["It is cheaper, updates when documents change, and cites sources; fine-tuning is costly and goes stale", "RAG produces better models, because retrieved facts get written into the model weights over time", "Fine-tuning doesn''t work on knowledge tasks", "RAG uses less memory, since the model weights no longer need to be loaded at inference time"]'::jsonb, 0),
  ('ai-backend', 4, 0, 'What does a cross-encoder reranker do in an advanced RAG pipeline?', '["It encodes documents into dense vectors ahead of time, so similarity lookups can run at query time", "It generates the final answer from the retrieved text, citing the passages it used for each claim", "It scores (query, document) pairs more accurately than embedding similarity, reordering results", "It splits documents into chunks of a fixed token size before they are embedded and indexed"]'::jsonb, 2),
  ('ai-backend', 4, 1, 'What is the HyDE (Hypothetical Document Embedding) query transformation technique?', '["Encrypting the query for privacy before it is sent to the vector database over the network", "Hiding the original query from the generating model so retrieval cannot bias its final answer", "Expanding abbreviations and acronyms in the query using a glossary before it is embedded", "Having the LLM write a hypothetical answer and embedding that as the query instead of the question"]'::jsonb, 3),
  ('ai-backend', 4, 2, 'Why does parent-child chunking improve RAG over flat chunking?', '["It''s faster to index, because parent chunks are skipped when the embeddings are created", "Small child chunks give precise retrieval, while the larger parent chunk is returned for context", "It reduces the number of chunks, so the vector index takes far less storage space overall", "It eliminates the need for embeddings by matching parent and child chunks on shared keywords"]'::jsonb, 1),
  ('ai-backend', 4, 3, 'What is the limitation of basic top-k semantic search in RAG?', '["It requires a GPU for each query", "It returns chunks similar to the query that may lack the answer, especially on multi-hop questions", "It''s too slow for interactive applications, since each query takes several seconds even on small indexes", "It can''t handle large documents"]'::jsonb, 1),
  ('ai-backend', 4, 4, 'What is hybrid search in the context of RAG?', '["Combining BM25 keyword matching with vector search to catch both exact terms and meaning", "Using both CPU and GPU for search, splitting the index between the two devices'' memory", "Searching across multiple vector databases and merging their result lists by timestamp", "Using two different LLMs to answer the query and picking the more detailed response"]'::jsonb, 0),
  ('ai-backend', 5, 0, 'What is the LLM-as-judge evaluation approach?', '["Using a strong LLM to score outputs against a rubric, which scales past what human review can", "Comparing the parameter counts of two models to decide which one is more capable overall", "Having the model evaluate its own training loss after each batch to rank output quality", "Using the model''s token confidence scores as a direct measure of answer quality for users"]'::jsonb, 0),
  ('ai-backend', 5, 1, 'What makes a good evaluation dataset for an LLM application?', '["As many examples as possible, collected automatically from production logs each week", "Random samples from the internet, drawn without regard to the application''s task", "Only the hardest examples, since easy cases cannot reveal regressions in quality", "Diverse inputs (common, edge, adversarial) with expected outputs and clear rubrics"]'::jsonb, 3),
  ('ai-backend', 5, 2, 'How should you handle non-deterministic LLM outputs in evaluation?', '["Run each test case several times and use aggregate metrics (pass rate, average score)", "Only evaluate the first output", "Set temperature to 0 for all evaluations", "Non-determinism doesn''t affect evaluation, since scores average out without extra runs"]'::jsonb, 0),
  ('ai-backend', 5, 3, 'Why is manually reading a few LLM outputs not a reliable evaluation method?', '["Manual review is too expensive, since reviewers must be paid for each output they read and rate", "It takes too long, since each output must be read for several minutes by a trained reviewer", "Small samples miss failures that appear at scale, and human judgment varies across reviewers", "LLM outputs are always correct once the prompt is tuned"]'::jsonb, 2),
  ('ai-backend', 5, 4, 'What is regression testing in the context of LLM applications?', '["Testing on the training data to confirm that the model has memorized its examples correctly", "Measuring model loss during training to see whether the weights are still converging on data", "Rerunning a fixed test set after each change to prompt, model, or parameters to catch quality drops", "Testing linear regression models that are used to predict API response latency and cost"]'::jsonb, 2),
  ('ai-backend', 6, 0, 'What is model routing as a cost optimization strategy?', '["Caching responses from multiple models and serving the cheapest cached answer to each query asked", "Sending simple queries to cheap models and hard ones to powerful models, by classifying each query", "Load balancing requests across servers so no single machine is overloaded during traffic spikes", "Routing between different API providers based on which one is cheapest at the moment of the call"]'::jsonb, 1),
  ('ai-backend', 6, 1, 'What is prompt compression and how does it reduce costs?', '["Using shorter variable names in the application code that builds each prompt for the API", "Removing redundant tokens and boilerplate and summarizing long contexts to cut input tokens", "Making prompts shorter by removing random words until they fit under the model''s token limit", "Compressing prompts with gzip before sending them, so the provider bills fewer bytes of input"]'::jsonb, 1),
  ('ai-backend', 6, 2, 'What is prefix caching and which provider feature enables it?', '["Reusing KV-cache work for shared prefixes such as the system prompt and tool definitions", "Browser caching of API responses so that repeated requests skip the network round trip", "Caching DNS lookups so that connections to the provider start faster on repeated calls", "Caching the first word of each response so that streaming begins sooner for repeat queries"]'::jsonb, 0),
  ('ai-backend', 6, 3, 'Why do AI startups often fail from cost issues rather than model quality?', '["Models are always good enough, so quality stops being the deciding problem early", "Per-call costs compound: 10K users making 10 calls a day cost $250/day in tokens", "API providers offer unlimited free tiers", "Cost optimization is easy, so it does not decide whether a startup survives"]'::jsonb, 1),
  ('ai-backend', 6, 4, 'What is semantic caching for LLM applications?', '["Pre-generating all possible responses offline, then looking each one up by an exact key", "Caching embeddings only, so each new query still reaches the model for full generation", "Serving a stored response when a new query is semantically similar, not just identical", "Caching model weights in GPU memory so that they load faster between consecutive requests"]'::jsonb, 2),
  ('ai-backend', 7, 0, 'What should happen when your LLM API provider has an outage?', '["Fall back automatically to another provider or return a gracefully degraded response", "Retry indefinitely until the provider recovers, keeping the user''s request open", "Switch to a local model and drop the user''s queued requests without telling them", "Show users an error page asking them to try again after a few minutes have passed"]'::jsonb, 0),
  ('ai-backend', 7, 1, 'What observability metrics should a production LLM application track?', '["Error counts and uptime per endpoint", "Latency percentiles, cost per request, error rate, token usage, cache hit rate, and eval quality scores", "Only monthly cost, since the finance team reviews spend and no other metric needs tracking", "Model accuracy and F1 on a public benchmark"]'::jsonb, 1),
  ('ai-backend', 7, 2, 'Why should you implement rate limiting in your LLM application?', '["To make the application seem exclusive, which raises how much users value each request", "To reduce model accuracy on purpose so that the provider bills a lower rate per call", "To stop single users from exhausting your API budget and to protect against abuse", "Rate limiting is only needed for free tiers, where abuse and scraping are most likely"]'::jsonb, 2),
  ('ai-backend', 7, 3, 'What is the biggest gap between an LLM demo and a production LLM application?', '["The model quality: demos run on weaker models than production needs", "Infrastructure: error handling, streaming, cost tracking, rate limits, fallbacks, and observability", "The choice of API provider; demo accounts cannot call the same vendors", "The prompt quality, since demos rely on rough prompts that production traffic cannot tolerate"]'::jsonb, 1),
  ('ai-backend', 7, 4, 'Why is streaming token delivery important in production LLM applications?', '["It improves model accuracy by checking each later token against earlier output", "It uses less memory because the server does not need to hold the full response in a buffer", "Users perceive a fast first token as responsiveness, even if total generation time stays the same", "It reduces cost: providers bill streamed tokens at a discounted rate"]'::jsonb, 2)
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
