-- Create a table for public profiles
create table if not exists profiles (
  id uuid references auth.users not null primary key,
  updated_at timestamp with time zone,
  full_name text,
  avatar_url text,
  role text check (role in ('seeker', 'provider', 'admin')) default 'seeker',
  constraint username_length check (char_length(full_name) >= 3)
);

-- Set up Row Level Security (RLS)
alter table profiles enable row level security;

create policy "Public profiles are viewable by everyone." on profiles
  for select using (true);

create policy "Users can insert their own profile." on profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile." on profiles
  for update using (auth.uid() = id);

-- Create a table for courses
create table if not exists courses (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  title text not null,
  description text,
  provider_id uuid references profiles(id) not null,
  price numeric default 0,
  image_url text
);

-- Set up RLS for courses
alter table courses enable row level security;

create policy "Courses are viewable by everyone." on courses
  for select using (true);

create policy "Providers can insert courses." on courses
  for insert with check (auth.uid() = provider_id);

create policy "Providers can update own courses." on courses
  for update using (auth.uid() = provider_id);

-- Create admins table (Independent of auth.users initially to allow pre-adding)
create table if not exists admins (
  id uuid default gen_random_uuid() primary key,
  email text not null unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for admins
alter table admins enable row level security;

create policy "Admins are viewable by everyone" on admins
  for select using (true);

-- Trigger to create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'role');
  return new;
end;
$$ language plpgsql security definer;

-- Drop trigger if exists to avoid duplication error on re-run
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
