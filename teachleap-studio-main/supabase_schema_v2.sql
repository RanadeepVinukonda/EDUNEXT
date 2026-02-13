-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- 1. Profiles Table (Unified User)
-- Note: Supabase automatically handles auth.users. This table extends that data.
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text not null,
  full_name text,
  avatar_url text,
  banner_url text,
  bio text,
  hobbies text[], -- Array of strings
  class_goal text,
  skills text[], -- Array of strings
  is_banned boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Admins Table (Independent)
-- Stores emails of users who have admin access.
-- Does NOT reference auth.users directly to avoid hard dependency, 
-- but application logic will check if logged-in user's email exists here.
create table public.admins (
  id uuid default uuid_generate_v4() primary key,
  email text unique not null,
  full_name text,
  role text default 'admin', -- 'super_admin', 'moderator', etc. if needed later
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Courses Table
create type course_status as enum ('draft', 'pending', 'published', 'rejected', 'suspended');

create table public.courses (
  id uuid default uuid_generate_v4() primary key,
  instructor_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  description text,
  thumbnail_url text,
  demo_video_url text not null, -- Mandatory demo lecture
  price decimal(10, 2) default 0,
  category text,
  status course_status default 'pending',
  admin_feedback text, -- Reason for rejection/suspension
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Modules Table (Sections within a course)
create table public.modules (
  id uuid default uuid_generate_v4() primary key,
  course_id uuid references public.courses(id) on delete cascade not null,
  title text not null,
  order_index integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Lessons Table (Content within a module)
create table public.lessons (
  id uuid default uuid_generate_v4() primary key,
  module_id uuid references public.modules(id) on delete cascade not null,
  title text not null,
  content_type text check (content_type in ('video', 'text', 'quiz', 'pdf')),
  content_url text, -- For videos/PDFs
  text_content text, -- For text lessons
  is_free boolean default false, -- Previewable lessons
  order_index integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. Enrollments Table (Student-Course relation)
create table public.enrollments (
  id uuid default uuid_generate_v4() primary key,
  student_id uuid references public.profiles(id) on delete cascade not null,
  course_id uuid references public.courses(id) on delete cascade not null,
  enrolled_at timestamp with time zone default timezone('utc'::text, now()) not null,
  completed_at timestamp with time zone,
  progress integer default 0,
  unique(student_id, course_id)
);

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.admins enable row level security;
alter table public.courses enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.enrollments enable row level security;

-- Profiles Policies
create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  using ( true );

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile"
  on public.profiles for update
  using ( auth.uid() = id );

-- Admins Policies
-- Only allow read if the checking user's email is in the table (recursion check needed carefully)
-- Or simpler: Open read for server-side checks, but strictly restrict write.
-- For client-side 'checkIsAdmin', we need to allow reading the table.
create policy "Admins table viewable by everyone (for role check)"
  on public.admins for select
  using ( true );

-- Courses Policies
create policy "Published courses are viewable by everyone"
  on public.courses for select
  using ( status = 'published' );

create policy "Instructors can see their own courses (any status)"
  on public.courses for select
  using ( auth.uid() = instructor_id );

create policy "Admins can see all courses"
  on public.courses for select
  using ( exists (select 1 from public.admins where email = auth.jwt() ->> 'email') );

create policy "Instructors can insert courses"
  on public.courses for insert
  with check ( auth.uid() = instructor_id );

create policy "Instructors can update own courses"
  on public.courses for update
  using ( auth.uid() = instructor_id );

create policy "Admins can update courses (approve/reject)"
  on public.courses for update
  using ( exists (select 1 from public.admins where email = auth.jwt() ->> 'email') );

-- Modules & Lessons Policies (Inherit access from course)
create policy "View modules if course is accessible"
  on public.modules for select
  using (
    exists (
      select 1 from public.courses
      where id = public.modules.course_id
      and (status = 'published' or instructor_id = auth.uid() or exists (select 1 from public.admins where email = auth.jwt() ->> 'email'))
    )
  );

create policy "Instructors can manage modules"
  on public.modules for all
  using (
    exists (
      select 1 from public.courses
      where id = public.modules.course_id
      and instructor_id = auth.uid()
    )
  );

create policy "View lessons if course is accessible"
  on public.lessons for select
  using (
    exists (
      select 1 from public.modules
      join public.courses on public.modules.course_id = public.courses.id
      where public.modules.id = public.lessons.module_id
      and (courses.status = 'published' or courses.instructor_id = auth.uid() or exists (select 1 from public.admins where email = auth.jwt() ->> 'email'))
    )
  );

create policy "Instructors can manage lessons"
  on public.lessons for all
  using (
    exists (
      select 1 from public.modules
      join public.courses on public.modules.course_id = public.courses.id
      where public.modules.id = public.lessons.module_id
      and courses.instructor_id = auth.uid()
    )
  );

-- Enrollments Policies
create policy "Users can view own enrollments"
  on public.enrollments for select
  using ( auth.uid() = student_id );

create policy "Users can enroll themselves"
  on public.enrollments for insert
  with check ( auth.uid() = student_id );

-- Storage Buckets (Script to run in SQL Editor)
-- insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);
-- insert into storage.buckets (id, name, public) values ('course-content', 'course-content', true);
-- insert into storage.buckets (id, name, public) values ('course-thumbnails', 'course-thumbnails', true);
