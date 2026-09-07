-- ═══════════════════════════════════════════════════════════════════════
--  Dourous-Net — complete database setup
--  Paste the whole file into Supabase → SQL Editor → Run.
--  Safe to run more than once (every statement is idempotent).
--
--  The repo's other supabase-*.sql files assumed an "initial A/B/C script"
--  that was never committed, which is why a fresh project comes up empty.
--  This file is that missing script plus the later fixes, consolidated.
-- ═══════════════════════════════════════════════════════════════════════

-- ── Table A · profiles ────────────────────────────────────────────────
-- One row per auth user, created automatically by the trigger below.
create table if not exists public.profiles (
  id                uuid primary key references auth.users(id) on delete cascade,
  full_name         text,
  role              text not null default 'student' check (role in ('student','teacher')),
  wilaya            text,
  level             text,          -- students
  specialty         text,          -- teachers
  bio               text,
  rating            numeric,
  total_sessions    integer default 0,
  experience_years  integer,
  hourly_rate       integer,
  google_meet_link  text,
  dahabia_number    text,
  avatar            jsonb,         -- character customiser state
  created_at        timestamptz not null default now()
);

-- ── Table B · courses ─────────────────────────────────────────────────
create table if not exists public.courses (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null references public.profiles(id) on delete cascade,
  title       text not null,
  subject     text,
  description text,
  created_at  timestamptz not null default now()
);
create index if not exists courses_teacher_idx on public.courses(teacher_id);
create index if not exists courses_created_idx on public.courses(created_at desc);

-- ── Table C · interactions ────────────────────────────────────────────
-- A student opening / submitting against a course. Drives the dashboard's
-- progress rings and the weekly reading chart.
create table if not exists public.interactions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  course_id  uuid not null references public.courses(id) on delete cascade,
  kind       text not null default 'view' check (kind in ('view','download','submit')),
  file_path  text,
  created_at timestamptz not null default now()
);
create index if not exists interactions_user_idx   on public.interactions(user_id);
create index if not exists interactions_course_idx on public.interactions(course_id);

-- ── Profile auto-creation ─────────────────────────────────────────────
-- The register endpoint signs the user up, then PATCHes their profile. That
-- PATCH needs the row to already exist, so create it from the signup metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'role', 'student')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Row Level Security ────────────────────────────────────────────────
alter table public.profiles     enable row level security;
alter table public.courses      enable row level security;
alter table public.interactions enable row level security;

-- profiles: anyone signed in can read (needed to browse teachers);
-- only the owner may change their own row.
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated using (true);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (auth.uid() = id);

-- courses: readable by any signed-in user; only the author may write.
drop policy if exists courses_select on public.courses;
create policy courses_select on public.courses
  for select to authenticated using (true);

drop policy if exists courses_write_own on public.courses;
create policy courses_write_own on public.courses
  for all to authenticated using (auth.uid() = teacher_id) with check (auth.uid() = teacher_id);

-- interactions: visible to the student who made it and to the teacher of the
-- course it points at; only the student may create their own.
drop policy if exists interactions_select on public.interactions;
create policy interactions_select on public.interactions
  for select to authenticated using (
    auth.uid() = user_id
    or auth.uid() in (select teacher_id from public.courses c where c.id = course_id)
  );

drop policy if exists interactions_insert_own on public.interactions;
create policy interactions_insert_own on public.interactions
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists interactions_delete_own on public.interactions;
create policy interactions_delete_own on public.interactions
  for delete to authenticated using (auth.uid() = user_id);

-- ── Storage buckets ───────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('course-files', 'course-files', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('interaction-files', 'interaction-files', false)
on conflict (id) do nothing;

drop policy if exists course_files_read on storage.objects;
create policy course_files_read on storage.objects
  for select using (bucket_id = 'course-files');

drop policy if exists course_files_write on storage.objects;
create policy course_files_write on storage.objects
  for insert to authenticated with check (bucket_id = 'course-files');

drop policy if exists interaction_files_own on storage.objects;
create policy interaction_files_own on storage.objects
  for all to authenticated
  using (bucket_id = 'interaction-files' and owner = auth.uid())
  with check (bucket_id = 'interaction-files' and owner = auth.uid());

-- ── Done ──────────────────────────────────────────────────────────────
select 'Dourous-Net schema ready' as status;

-- ═══════════════════════════════════════════════════════════════════════
--  Sign in without an emailed confirmation link  (APPLIED)
--
--  Supabase ships with Authentication -> Sign In / Providers -> Email ->
--  "Confirm email" turned ON. Until the user clicks the emailed link, GoTrue
--  answers every password login with email_not_confirmed. On a public
--  deployment that link mostly never arrives: the built-in SMTP is capped at a
--  couple of messages an hour and is not meant to reach arbitrary inboxes. So
--  people could register and then never get in.
--
--  Stamping email_confirmed_at as the row is inserted removes the gate.
--
--  Trade-off: nothing then proves a signup owns the address it typed. That is
--  fine for an open demo or a closed cohort, and wrong for anything that mails
--  its users. Turning "Confirm email" OFF in the dashboard is the tidier fix
--  where you have access — it also stops the mail being sent at all — after
--  which this trigger can be dropped:
--    drop trigger on_auth_user_autoconfirm on auth.users;
-- ═══════════════════════════════════════════════════════════════════════

create or replace function public.auto_confirm_email()
returns trigger
language plpgsql
security definer
set search_path = auth, public
as $$
begin
  -- confirmed_at is a generated column (LEAST of the email and phone stamps),
  -- so only this one may be assigned.
  if new.email_confirmed_at is null then
    new.email_confirmed_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_autoconfirm on auth.users;
create trigger on_auth_user_autoconfirm
  before insert on auth.users
  for each row execute function public.auto_confirm_email();

-- Anyone who registered before the trigger existed.
update auth.users set email_confirmed_at = now() where email_confirmed_at is null;
