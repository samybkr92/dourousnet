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
  -- How many files the lesson carries. Kept on the row because counting at
  -- read time would mean one storage listing per card in the library. It is
  -- recounted after every upload and delete rather than incremented, since
  -- uploads use x-upsert and replacing a file would otherwise inflate it.
  file_count  integer not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists courses_teacher_idx on public.courses(teacher_id);
create index if not exists courses_created_idx on public.courses(created_at desc);

-- ── Table C · interactions ────────────────────────────────────────────
-- A student opening or submitting against a course. Drives the dashboard's
-- progress rings and the weekly reading chart.
--
-- Every column here is one the API actually reads or writes. An earlier
-- version of this file guessed the shape and got four things wrong, each of
-- which broke an endpoint in production:
--   * the app writes `status`, not `kind`
--   * GET /api/interactions selects interaction_date and file_mime
--   * both upload paths POST with on_conflict=user_id,course_id, which needs
--     the unique constraint below
--   * the upload flow inserts, uploads, then PATCHes file_path back, so the
--     student needs UPDATE on their own row and not only INSERT
create table if not exists public.interactions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles(id) on delete cascade,
  course_id        uuid not null references public.courses(id) on delete cascade,
  status           text not null default 'completed' check (status in ('completed','pending')),
  interaction_date timestamptz not null default now(),
  file_path        text,
  file_mime        text,
  created_at       timestamptz not null default now(),
  constraint interactions_user_course_key unique (user_id, course_id)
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
-- auth.uid() is written as (select auth.uid()) throughout. Bare, it is
-- re-evaluated for every row a query scans; as a scalar subquery it runs once
-- per statement and the result is reused. Same decision, one call instead of N.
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
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);

-- courses: readable by any signed-in user; only the author may write.
drop policy if exists courses_select on public.courses;
create policy courses_select on public.courses
  for select to authenticated using (true);

-- Split by action rather than `for all`: a `for all` policy also covers
-- SELECT, which left two permissive policies to evaluate on every read.
drop policy if exists courses_write_own  on public.courses;
drop policy if exists courses_insert_own on public.courses;
drop policy if exists courses_update_own on public.courses;
drop policy if exists courses_delete_own on public.courses;
create policy courses_insert_own on public.courses
  for insert to authenticated with check ((select auth.uid()) = teacher_id);
create policy courses_update_own on public.courses
  for update to authenticated
  using ((select auth.uid()) = teacher_id) with check ((select auth.uid()) = teacher_id);
create policy courses_delete_own on public.courses
  for delete to authenticated using ((select auth.uid()) = teacher_id);

-- interactions: visible to the student who made it and to the teacher of the
-- course it points at; only the student may create their own.
drop policy if exists interactions_select on public.interactions;
create policy interactions_select on public.interactions
  for select to authenticated using (
    (select auth.uid()) = user_id
    or (select auth.uid()) in (select teacher_id from public.courses c where c.id = course_id)
  );

drop policy if exists interactions_insert_own on public.interactions;
create policy interactions_insert_own on public.interactions
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists interactions_update_own on public.interactions;
create policy interactions_update_own on public.interactions
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists interactions_delete_own on public.interactions;
create policy interactions_delete_own on public.interactions
  for delete to authenticated using ((select auth.uid()) = user_id);


-- ── Table D · teacher_ratings ─────────────────────────────────────────
-- One rating per student per teacher; profiles.rating holds the average.
-- Written only through rate_teacher() below, never directly.
create table if not exists public.teacher_ratings (
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  rating     integer not null check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  primary key (teacher_id, student_id)
);
-- The primary key covers teacher_id; this covers the other direction,
-- "every rating this student left".
create index if not exists teacher_ratings_student_idx
  on public.teacher_ratings(student_id);
alter table public.teacher_ratings enable row level security;

drop policy if exists teacher_ratings_select on public.teacher_ratings;
create policy teacher_ratings_select on public.teacher_ratings
  for select to authenticated using (true);

-- POST /api/teachers/rating calls this RPC.
--
-- SECURITY DEFINER is required: a student has no RLS right to update another
-- person's profile row. The function therefore does its own authorisation. It
-- takes the caller from auth.uid() rather than from an argument, so nobody can
-- rate as someone else; it refuses self-rating; it bounds the value; and it
-- checks the target is really a teacher. EXECUTE is granted to signed-in users
-- only. Supabase's linter flags every SECURITY DEFINER function reachable over
-- the API — this one is meant to be reachable, and the checks above are why
-- that is safe.
create or replace function public.rate_teacher(p_teacher_id uuid, p_rating integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_student uuid := auth.uid();
begin
  if v_student is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'rating must be between 1 and 5' using errcode = '22023';
  end if;
  if v_student = p_teacher_id then
    raise exception 'cannot rate yourself' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles where id = p_teacher_id and role = 'teacher') then
    raise exception 'no such teacher' using errcode = '22023';
  end if;

  insert into public.teacher_ratings (teacher_id, student_id, rating)
  values (p_teacher_id, v_student, p_rating)
  on conflict (teacher_id, student_id)
    do update set rating = excluded.rating, created_at = now();

  update public.profiles p
  set rating = (
    select round(avg(r.rating)::numeric, 2)
    from public.teacher_ratings r
    where r.teacher_id = p_teacher_id
  )
  where p.id = p_teacher_id;
end;
$$;

revoke execute on function public.rate_teacher(uuid, integer) from public, anon;
grant  execute on function public.rate_teacher(uuid, integer) to authenticated;

-- The two trigger functions are not meant to be reachable as RPC, but they sit
-- in `public`, which PostgREST exposes, and they run SECURITY DEFINER. Triggers
-- fire as the table owner and keep their rights regardless, so revoking costs
-- nothing and closes /rest/v1/rpc/handle_new_user and /rest/v1/rpc/auto_confirm_email.
-- auto_confirm_email() is created further down and revoked there, once it
-- exists; revoking it here would fail on a fresh database.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ── Table E · flashcards ──────────────────────────────────────────────
-- The quiz screen shipped with five cards written into the page, the same for
-- every student. Cards belong to a lesson and are written by its author.
create table if not exists public.flashcards (
  id         uuid primary key default gen_random_uuid(),
  course_id  uuid not null references public.courses(id) on delete cascade,
  question   text not null check (length(btrim(question)) between 1 and 500),
  answer     text not null check (length(btrim(answer))   between 1 and 800),
  created_at timestamptz not null default now()
);
create index if not exists flashcards_course_idx on public.flashcards(course_id);
alter table public.flashcards enable row level security;

-- Anyone signed in may study any lesson's cards.
drop policy if exists flashcards_select on public.flashcards;
create policy flashcards_select on public.flashcards
  for select to authenticated using (true);

-- Only the teacher who owns the lesson may write them. Enforced here rather
-- than by hiding the editor, so a forged request is refused too.
drop policy if exists flashcards_write_own  on public.flashcards;
drop policy if exists flashcards_insert_own on public.flashcards;
drop policy if exists flashcards_update_own on public.flashcards;
drop policy if exists flashcards_delete_own on public.flashcards;
create policy flashcards_insert_own on public.flashcards
  for insert to authenticated with check (
    exists (select 1 from public.courses c
            where c.id = course_id and c.teacher_id = (select auth.uid()))
  );
create policy flashcards_update_own on public.flashcards
  for update to authenticated
  using (
    exists (select 1 from public.courses c
            where c.id = flashcards.course_id and c.teacher_id = (select auth.uid()))
  )
  with check (
    exists (select 1 from public.courses c
            where c.id = course_id and c.teacher_id = (select auth.uid()))
  );
create policy flashcards_delete_own on public.flashcards
  for delete to authenticated using (
    exists (select 1 from public.courses c
            where c.id = flashcards.course_id and c.teacher_id = (select auth.uid()))
  );


-- ── Table F · planner_slots ───────────────────────────────────────────
-- The planner was editable but held its slots in React state alone, so a
-- reload discarded whatever the student had planned.
create table if not exists public.planner_slots (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  day        smallint not null check (day between 0 and 6),   -- 0 = Monday
  title      text not null check (length(btrim(title)) between 1 and 120),
  mins       integer not null default 30 check (mins between 5 and 600),
  tone       text not null default 'violet'
             check (tone in ('violet','mint','pink','sky','amber','coral')),
  created_at timestamptz not null default now()
);
create index if not exists planner_slots_user_idx on public.planner_slots(user_id, day);
alter table public.planner_slots enable row level security;

drop policy if exists planner_slots_own on public.planner_slots;
create policy planner_slots_own on public.planner_slots
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);


-- ── Storage ───────────────────────────────────────────────────────────
-- Everything the app stores goes to one bucket, under two path shapes:
--   <teacherId>/courses/<courseId>/<name>   course material, read by students
--   <userId>/<interactionId>/<name>         a student's own submission
-- Read is widened to course material -- scoping select to the owner would stop
-- any student opening their teacher's lesson. Writing stays inside your own
-- prefix, so nobody can drop a file under someone else's id.
insert into storage.buckets (id, name, public)
values ('interaction-files', 'interaction-files', false)
on conflict (id) do nothing;

drop policy if exists interaction_files_own    on storage.objects;
drop policy if exists interaction_files_read   on storage.objects;
drop policy if exists interaction_files_insert on storage.objects;
drop policy if exists interaction_files_update on storage.objects;
drop policy if exists interaction_files_delete on storage.objects;

create policy interaction_files_read on storage.objects
  for select to authenticated using (
    bucket_id = 'interaction-files'
    and (
      split_part(name, '/', 1) = (select auth.uid())::text
      or split_part(name, '/', 2) = 'courses'
    )
  );

create policy interaction_files_insert on storage.objects
  for insert to authenticated with check (
    bucket_id = 'interaction-files' and split_part(name, '/', 1) = (select auth.uid())::text
  );

create policy interaction_files_update on storage.objects
  for update to authenticated
  using      (bucket_id = 'interaction-files' and split_part(name, '/', 1) = (select auth.uid())::text)
  with check (bucket_id = 'interaction-files' and split_part(name, '/', 1) = (select auth.uid())::text);

create policy interaction_files_delete on storage.objects
  for delete to authenticated using (
    bucket_id = 'interaction-files' and split_part(name, '/', 1) = (select auth.uid())::text
  );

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

-- Same reasoning as handle_new_user: a trigger function has no business being
-- reachable at /rest/v1/rpc, and the trigger itself is unaffected.
revoke execute on function public.auto_confirm_email() from public, anon, authenticated;

-- Anyone who registered before the trigger existed.
update auth.users set email_confirmed_at = now() where email_confirmed_at is null;

-- ═══════════════════════════════════════════════════════════════════════
--  Column-level write permissions on profiles
--
--  profiles_update_own says WHICH ROW you may write, not which columns, and a
--  table-level UPDATE grant covers every one of them — so editing your own bio
--  and promoting yourself to teacher were the same privilege. Verified: a
--  freshly registered student could PATCH role = 'teacher' onto its own row.
--
--  Postgres has no per-column WITH CHECK, so table-level UPDATE is withdrawn
--  and handed back only for the fields a person edits about themselves. RLS
--  still applies on top: your own row, and only these columns. role, rating,
--  total_sessions and created_at are not writable by the account they describe;
--  handle_new_user() and rate_teacher() set them as the owner.
-- ═══════════════════════════════════════════════════════════════════════

revoke update on public.profiles from authenticated, anon;

grant update (
  full_name, wilaya, level, specialty, bio,
  experience_years, hourly_rate, google_meet_link, dahabia_number, avatar
) on public.profiles to authenticated;


-- ═══════════════════════════════════════════════════════════════════════
--  profiles.total_sessions, maintained by the database
--
--  It was incremented by the API through the teacher's own token, which made
--  the directory's "N sessions" a number a teacher could simply type in — and
--  unwritable once the column was locked above. It is a count of their courses,
--  recomputed whenever one is added or removed.
-- ═══════════════════════════════════════════════════════════════════════

create or replace function public.sync_teacher_course_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_teacher uuid := coalesce(new.teacher_id, old.teacher_id);
begin
  update public.profiles p
  set total_sessions = (select count(*) from public.courses c where c.teacher_id = v_teacher)
  where p.id = v_teacher;
  return coalesce(new, old);
end;
$$;

revoke execute on function public.sync_teacher_course_count() from public, anon, authenticated;

drop trigger if exists courses_count_after_insert on public.courses;
create trigger courses_count_after_insert
  after insert on public.courses
  for each row execute function public.sync_teacher_course_count();

drop trigger if exists courses_count_after_delete on public.courses;
create trigger courses_count_after_delete
  after delete on public.courses
  for each row execute function public.sync_teacher_course_count();


-- ═══════════════════════════════════════════════════════════════════════
--  Failed sign-in throttle
--
--  Eight wrong passwords in a row drew eight identical errors and no delay.
--  Supabase rate-limits GoTrue, but every request reaches it from the Vercel
--  function rather than the visitor, so the whole site shares one bucket.
--
--  Counters live here rather than in the Node process: on Vercel each request
--  can land on a different instance, so an in-memory counter never accumulated
--  and the probe sailed straight through. The key is a SHA-256 of address plus
--  account computed by the caller, so no email address is stored.
-- ═══════════════════════════════════════════════════════════════════════

create table if not exists public.auth_throttle (
  key           text primary key,
  fails         integer not null default 0,
  first_at      timestamptz not null default now(),
  blocked_until timestamptz
);

alter table public.auth_throttle enable row level security;
-- No policies: the three functions below are the only way in.

create or replace function public.auth_throttle_check(p_key text)
returns integer language plpgsql security definer set search_path = public as $$
declare v_until timestamptz;
begin
  select blocked_until into v_until from public.auth_throttle where key = p_key;
  if v_until is null or v_until <= now() then return 0; end if;
  return ceil(extract(epoch from (v_until - now())))::integer;
end; $$;

create or replace function public.auth_throttle_fail(p_key text)
returns void language plpgsql security definer set search_path = public as $$
declare v_fails integer; v_first timestamptz;
begin
  insert into public.auth_throttle (key, fails, first_at)
  values (p_key, 1, now())
  on conflict (key) do update
    set fails    = case when now() - public.auth_throttle.first_at > interval '10 minutes'
                        then 1 else public.auth_throttle.fails + 1 end,
        first_at = case when now() - public.auth_throttle.first_at > interval '10 minutes'
                        then now() else public.auth_throttle.first_at end
  returning fails, first_at into v_fails, v_first;

  if v_fails >= 6 then
    update public.auth_throttle
    set blocked_until = now() + interval '10 minutes', fails = 0, first_at = now()
    where key = p_key;
  end if;

  delete from public.auth_throttle
  where coalesce(blocked_until, first_at) < now() - interval '1 day';
end; $$;

create or replace function public.auth_throttle_ok(p_key text)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.auth_throttle where key = p_key;
end; $$;

grant execute on function public.auth_throttle_check(text) to anon, authenticated;
grant execute on function public.auth_throttle_fail(text)  to anon, authenticated;
grant execute on function public.auth_throttle_ok(text)    to anon, authenticated;


-- ── Account deletion ──────────────────────────────────────────────────
-- The profile page's Danger Zone calls /rest/v1/rpc/delete_user. It lived only
-- in supabase-delete-user.sql, which was never applied to this project and was
-- not part of this file, so the button answered PGRST202 on every press:
-- nobody could delete their own account.
--
-- search_path is pinned. A security-definer function without one resolves
-- unqualified names against the caller's path, which is the caller's to set.
--
-- Storage is deliberately NOT touched here. Postgres refuses a direct
-- `delete from storage.objects` on Supabase (42501, "This prevents accidental
-- data loss from orphaned objects"), because the object rows and the files
-- behind them are only kept in step by the storage API. /api/auth/delete
-- clears the user's files through that API first, then calls this.
create or replace function public.delete_user()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  -- profiles cascades to courses, planner_slots and interactions, and courses
  -- cascades to flashcards. Interactions this user made on somebody else's
  -- course are keyed on user_id, so they go explicitly.
  delete from public.interactions where user_id = uid;
  delete from public.interactions
   where course_id in (select id from public.courses where teacher_id = uid);
  delete from public.courses  where teacher_id = uid;
  delete from public.profiles where id = uid;
  delete from auth.users      where id = uid;
end;
$$;

revoke execute on function public.delete_user() from public, anon;
grant  execute on function public.delete_user() to authenticated;


-- ── Teaching is a role, not a column nobody reads ─────────────────────
-- profiles.role existed from the first migration and was protected from
-- tampering by the column grant, but nothing ever ASKED for it when
-- authorising an action: every policy on courses checked ownership ("is this
-- row yours?") and never "are you a teacher?". Any signed-in student could
-- POST /api/courses, become the teacher_id of a real lesson, upload files to
-- it and write its flashcards. Confirmed against production before the fix: a
-- student account published a lesson and got 200 back.
create or replace function public.is_teacher()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
     where id = (select auth.uid()) and role = 'teacher'
  );
$$;

revoke execute on function public.is_teacher() from public, anon;
grant  execute on function public.is_teacher() to authenticated;

drop policy if exists courses_insert_own on public.courses;
create policy courses_insert_own on public.courses
  for insert to authenticated
  with check ((select auth.uid()) = teacher_id and public.is_teacher());

drop policy if exists courses_update_own on public.courses;
create policy courses_update_own on public.courses
  for update to authenticated
  using  ((select auth.uid()) = teacher_id and public.is_teacher())
  with check ((select auth.uid()) = teacher_id and public.is_teacher());

-- Delete stays ownership-only on purpose: a lesson created before this rule by
-- somebody who is not a teacher must still be removable by its owner.

-- A teacher opening their own lesson is not a reader of it. The teacher
-- dashboard counts interactions on their courses as "students reached", so
-- without this a teacher could raise their own numbers by clicking through
-- their own material.
drop policy if exists interactions_insert_own on public.interactions;
create policy interactions_insert_own on public.interactions
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and not exists (
      select 1 from public.courses c
       where c.id = course_id and c.teacher_id = (select auth.uid())
    )
  );


-- ── Table G · enrollments — who teaches whom ──────────────────────────
-- This relation did not exist. courses.teacher_id said who WROTE a lesson and
-- interactions said who OPENED one, but nothing said who TEACHES whom - so
-- courses_select was `using (true)` and every student was shown every lesson
-- on the platform by every teacher, whether or not they had anything to do
-- with them. A teacher's "students reached" was whoever happened to click.
-- There was no roster, no joining and no leaving: the two roles never met.
create table if not exists public.enrollments (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.profiles(id) on delete cascade,
  teacher_id  uuid not null references public.profiles(id) on delete cascade,
  -- A student asks; the teacher admits. A school is not a follow button.
  status      text not null default 'pending' check (status in ('pending','active','declined')),
  created_at  timestamptz not null default now(),
  constraint enrollments_pair_key unique (student_id, teacher_id),
  constraint enrollments_distinct check (student_id <> teacher_id)
);

create index if not exists enrollments_student_idx on public.enrollments(student_id);
create index if not exists enrollments_teacher_idx on public.enrollments(teacher_id, status);

alter table public.enrollments enable row level security;

drop policy if exists enrollments_select on public.enrollments;
create policy enrollments_select on public.enrollments
  for select to authenticated using (
    (select auth.uid()) = student_id or (select auth.uid()) = teacher_id
  );

-- Only a student asks, only for themselves, and only of an actual teacher.
drop policy if exists enrollments_insert_own on public.enrollments;
create policy enrollments_insert_own on public.enrollments
  for insert to authenticated with check (
    (select auth.uid()) = student_id
    and not public.is_teacher()
    and exists (select 1 from public.profiles p
                 where p.id = teacher_id and p.role = 'teacher')
  );

-- The teacher admits or declines. Without this the student could promote their
-- own request, and asking would be the same act as being accepted.
drop policy if exists enrollments_update_teacher on public.enrollments;
create policy enrollments_update_teacher on public.enrollments
  for update to authenticated
  using ((select auth.uid()) = teacher_id)
  with check ((select auth.uid()) = teacher_id);

drop policy if exists enrollments_delete_either on public.enrollments;
create policy enrollments_delete_either on public.enrollments
  for delete to authenticated using (
    (select auth.uid()) = student_id or (select auth.uid()) = teacher_id
  );

-- The consequence, and the point of the table: a lesson is visible to its
-- author and to that teacher's own students, and to nobody else.
drop policy if exists courses_select on public.courses;
create policy courses_select on public.courses
  for select to authenticated using (
    (select auth.uid()) = teacher_id
    or exists (
      select 1 from public.enrollments e
       where e.teacher_id = courses.teacher_id
         and e.student_id = (select auth.uid())
         and e.status = 'active'
    )
  );


-- ── Reading the class, without exposing the roster ────────────────────
-- The dashboard's board was handed a hard-coded empty array, so it showed the
-- reader alone under a "Gold league" label with nothing behind it. Real
-- classmates are derivable now that enrolments exist - the people sharing a
-- teacher with you - but a student cannot read another student's enrolment
-- rows (enrollments_select scopes them to the two parties), and widening that
-- policy would hand the entire roster to everyone in it.
--
-- These return exactly what each screen needs and nothing else: no emails, no
-- rows, no way to enumerate anybody you do not already share a teacher with.
create or replace function public.classmates()
returns table (id uuid, full_name text, avatar jsonb, finished bigint, days bigint)
language sql stable security definer set search_path = public
as $$
  with mine as (
    select e.teacher_id from public.enrollments e
     where e.student_id = (select auth.uid()) and e.status = 'active'
  ),
  peers as (
    select distinct e.student_id from public.enrollments e
      join mine m on m.teacher_id = e.teacher_id
     where e.status = 'active'
  )
  select p.id, p.full_name, p.avatar,
         (select count(*) from public.interactions i
           where i.user_id = p.id and i.status = 'completed'),
         (select count(distinct date_trunc('day', i.created_at)) from public.interactions i
           where i.user_id = p.id)
    from peers pe join public.profiles p on p.id = pe.student_id
   order by 4 desc, p.full_name limit 12;
$$;

revoke execute on function public.classmates() from public, anon;
grant  execute on function public.classmates() to authenticated;

-- The student dashboard listed the five highest-rated teachers on the platform
-- under the heading "your teachers" - strangers, none of whom taught them.
create or replace function public.my_teachers()
returns table (id uuid, full_name text, specialty text, rating numeric, avatar jsonb)
language sql stable security definer set search_path = public
as $$
  select p.id, p.full_name, p.specialty, p.rating, p.avatar
    from public.enrollments e
    join public.profiles p on p.id = e.teacher_id
   where e.student_id = (select auth.uid()) and e.status = 'active'
   order by p.full_name;
$$;

revoke execute on function public.my_teachers() from public, anon;
grant  execute on function public.my_teachers() to authenticated;
