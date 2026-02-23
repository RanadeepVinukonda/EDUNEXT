create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- Clean up existing db objects for a fresh start (idempotent)
-- Drop trigger/function for profile auto-creation
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

-- Drop helper RPCs for admins
drop function if exists public.admin_set_password(text, text);
drop function if exists public.admin_verify(text, text);

-- Drop tables in dependency order with CASCADE
drop table if exists public.enrollments cascade;
drop table if exists public.modules cascade;
drop table if exists public.courses cascade;
drop table if exists public.profiles cascade;
drop table if exists public.admins cascade;

-- 1. Admins Table (Independent of auth.users)
create table public.admins (
  id uuid default uuid_generate_v4() primary key,
  email text unique not null,
  full_name text,
  role text default 'admin',
  password_hash text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Profiles Table (Unified User)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text not null,
  full_name text,
  avatar_url text,
  banner_url text,
  bio text,
  hobbies text[],
  class_goal text,
  skills text[],
  is_banned boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Robust trigger to auto-create profile on new auth user
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (
    id, email, full_name, created_at, updated_at
  ) values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data->>'full_name',''), split_part(new.email,'@',1)),
    timezone('utc', now()),
    timezone('utc', now())
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. Courses Table
create table public.courses (
  id uuid default uuid_generate_v4() primary key,
  instructor_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  description text,
  thumbnail_url text,
  demo_video_url text not null, -- Mandatory as requested
  price numeric default 0,
  status text default 'pending' check (status in ('pending', 'published', 'rejected', 'suspended')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Modules Table
create table public.modules (
  id uuid default uuid_generate_v4() primary key,
  course_id uuid references public.courses(id) on delete cascade not null,
  title text not null,
  description text,
  content_url text,
  content_type text check (content_type in ('video', 'material')),
  "order" integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Enrollments Table
create table public.enrollments (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  course_id uuid references public.courses(id) on delete cascade not null,
  progress integer default 0,
  completed boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, course_id)
);

-- RLS Policies

-- Profiles
alter table public.profiles enable row level security;
create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  using ( true );

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile"
  on public.profiles for update
  using ( auth.uid() = id );

-- Admins
alter table public.admins enable row level security;
create policy "Admins are viewable by everyone" -- Needed for checkIsAdmin helper
  on public.admins for select
  using ( true );

-- Courses
alter table public.courses enable row level security;
create policy "Published courses are viewable by everyone"
  on public.courses for select
  using ( status = 'published' );

create policy "Users can view their own courses (instructor)"
  on public.courses for select
  using ( auth.uid() = instructor_id );

create policy "Instructors can insert courses"
  on public.courses for insert
  with check ( auth.uid() = instructor_id );

create policy "Instructors can update their own courses"
  on public.courses for update
  using ( auth.uid() = instructor_id );

-- Modules
alter table public.modules enable row level security;
create policy "Modules viewable by enrolled users or instructor"
  on public.modules for select
  using ( 
    exists (
      select 1 from public.enrollments 
      where user_id = auth.uid() and course_id = modules.course_id
    ) 
    or 
    exists (
      select 1 from public.courses 
      where id = modules.course_id and instructor_id = auth.uid()
    )
  );

create policy "Instructors can insert modules"
  on public.modules for insert
  with check ( 
    exists (
      select 1 from public.courses 
      where id = course_id and instructor_id = auth.uid()
    )
  );

-- Enrollments
alter table public.enrollments enable row level security;
create policy "Users can view their own enrollments"
  on public.enrollments for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own enrollments"
  on public.enrollments for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own enrollments"
  on public.enrollments for update
  using ( auth.uid() = user_id );

-- Admin Policies (simplified for now, ideally would check email against admins table)
-- For now, we rely on the application logic to gate admin features, but RLS should ideally enforce it too.
-- Since the user requested "independent table", we can use a helper function in Supabase or just rely on the frontend + backend checks.
-- A robust way is to have a trigger or a function `is_admin()` but for this task, I'll stick to the basic structure.

-- Helper functions for admin password management
create or replace function public.admin_set_password(p_email text, p_password text)
returns void
language plpgsql
security definer
as $$
begin
  insert into public.admins (email, password_hash)
  values (lower(trim(p_email)), crypt(p_password, gen_salt('bf')))
  on conflict (email) do update
    set password_hash = excluded.password_hash;
end;
$$;

create or replace function public.admin_verify(p_email text, p_password text)
returns boolean
language sql
security definer
as $$
  select exists (
    select 1 from public.admins
    where email = lower(trim(p_email))
      and (
        (password_hash like '$%' and password_hash = crypt(p_password, password_hash))
        or (password_hash is not null and password_hash not like '$%' and password_hash = p_password)
      )
  );
$$;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('course-content', 'course-content', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('course-thumbnails', 'course-thumbnails', true)
on conflict (id) do nothing;

-- Storage RLS Policies
-- Public read access for our buckets
create policy if not exists "Public read avatars"
  on storage.objects for select
  using ( bucket_id = 'avatars' );

create policy if not exists "Public read course-content"
  on storage.objects for select
  using ( bucket_id = 'course-content' );

create policy if not exists "Public read course-thumbnails"
  on storage.objects for select
  using ( bucket_id = 'course-thumbnails' );

-- Authenticated users can upload/update/delete ONLY within their own folder: '<uid>/*'
create policy if not exists "Users upload own avatars"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.role() = 'authenticated'
    and split_part(name, '/', 1) = auth.uid()::text
  );

create policy if not exists "Users update own avatars"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and split_part(name, '/', 1) = auth.uid()::text
  );

create policy if not exists "Users delete own avatars"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and split_part(name, '/', 1) = auth.uid()::text
  );

create policy if not exists "Users upload own course-content"
  on storage.objects for insert
  with check (
    bucket_id = 'course-content'
    and auth.role() = 'authenticated'
    and split_part(name, '/', 1) = auth.uid()::text
  );

create policy if not exists "Users update own course-content"
  on storage.objects for update
  using (
    bucket_id = 'course-content'
    and split_part(name, '/', 1) = auth.uid()::text
  );

create policy if not exists "Users delete own course-content"
  on storage.objects for delete
  using (
    bucket_id = 'course-content'
    and split_part(name, '/', 1) = auth.uid()::text
  );

create policy if not exists "Users upload own course-thumbnails"
  on storage.objects for insert
  with check (
    bucket_id = 'course-thumbnails'
    and auth.role() = 'authenticated'
    and split_part(name, '/', 1) = auth.uid()::text
  );

create policy if not exists "Users update own course-thumbnails"
  on storage.objects for update
  using (
    bucket_id = 'course-thumbnails'
    and split_part(name, '/', 1) = auth.uid()::text
  );

create policy if not exists "Users delete own course-thumbnails"
  on storage.objects for delete
  using (
    bucket_id = 'course-thumbnails'
    and split_part(name, '/', 1) = auth.uid()::text
  );
