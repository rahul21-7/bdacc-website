-- BDACC Official Web Portal — Relational PostgreSQL Schema for Supabase
-- Run this in the Supabase SQL Editor to provision tables, foreign keys, triggers, and RLS policies.

create extension if not exists pgcrypto;

-- 1. User profiles linked to Supabase Auth
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  roll_number text,
  role text not null default 'member' check (role in ('admin', 'lead', 'member')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, roll_number)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'roll_number'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.is_club_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('admin', 'lead')
  );
$$;

-- 2. Club member roster
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  name text not null,
  roll_number text unique,
  role text not null,
  team_lead text,
  batch_year int,
  image_url text,
  linkedin_url text,
  github_url text,
  approved boolean not null default true,
  display_order int not null default 100,
  created_at timestamptz not null default now()
);

create index if not exists idx_members_approved_order
  on public.members (approved, display_order, created_at);

-- 3. Club events & workshops
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  category text not null check (category in ('workshop', 'competition', 'seminar', 'hackathon')),
  event_date date not null,
  event_time text not null,
  venue text not null,
  image_url text,
  short_description text not null,
  long_description text,
  status text not null default 'open' check (status in ('open', 'closed')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_events_date on public.events (event_date desc);

-- 4. Event registrations (relational junction between events and attendees/users)
create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  attendee_name text not null,
  attendee_email text not null,
  roll_number text,
  created_at timestamptz not null default now(),
  unique (event_id, attendee_email)
);

create index if not exists idx_event_registrations_event
  on public.event_registrations (event_id);

-- 5. Student consultancy & technical projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  description text not null,
  details text,
  tech_stack text[] not null default '{}',
  client_partner text,
  github_url text,
  live_url text,
  lead_member_id uuid references public.members(id) on delete set null,
  is_featured boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. Club blog posts & technical articles
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  tag text not null,
  excerpt text not null,
  content text,
  published_at date not null default current_date,
  author_id uuid references public.members(id) on delete set null,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security across all tables
alter table public.profiles enable row level security;
alter table public.members enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.projects enable row level security;
alter table public.blog_posts enable row level security;

-- Profiles policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_club_staff());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Members policies
drop policy if exists "Public can view approved members" on public.members;
create policy "Public can view approved members"
  on public.members for select
  using (approved = true or public.is_club_staff());

drop policy if exists "Authenticated users can request membership" on public.members;
create policy "Authenticated users can request membership"
  on public.members for insert
  to authenticated
  with check (profile_id = auth.uid() and approved = false);

drop policy if exists "Club staff can manage members" on public.members;
create policy "Club staff can manage members"
  on public.members for all
  using (public.is_club_staff())
  with check (public.is_club_staff());

-- Events policies
drop policy if exists "Public can view events" on public.events;
create policy "Public can view events"
  on public.events for select
  using (true);

drop policy if exists "Club staff can manage events" on public.events;
create policy "Club staff can manage events"
  on public.events for all
  using (public.is_club_staff())
  with check (public.is_club_staff());

-- Event registrations policies
drop policy if exists "Users can view own registrations or staff can view all" on public.event_registrations;
create policy "Users can view own registrations or staff can view all"
  on public.event_registrations for select
  using (auth.uid() = user_id or public.is_club_staff());

drop policy if exists "Anyone can register for open events" on public.event_registrations;
create policy "Anyone can register for open events"
  on public.event_registrations for insert
  with check (
    exists (
      select 1 from public.events e
      where e.id = event_id and e.status = 'open'
    )
  );

-- Projects policies
drop policy if exists "Public can view projects" on public.projects;
create policy "Public can view projects"
  on public.projects for select
  using (true);

drop policy if exists "Club staff can manage projects" on public.projects;
create policy "Club staff can manage projects"
  on public.projects for all
  using (public.is_club_staff())
  with check (public.is_club_staff());

-- Blog posts policies
drop policy if exists "Public can view published blogs" on public.blog_posts;
create policy "Public can view published blogs"
  on public.blog_posts for select
  using (is_published = true or public.is_club_staff());

drop policy if exists "Club staff can manage blogs" on public.blog_posts;
create policy "Club staff can manage blogs"
  on public.blog_posts for all
  using (public.is_club_staff())
  with check (public.is_club_staff());

-- Table-level grants required by PostgREST (row access remains enforced by RLS above)
grant usage on schema public to anon, authenticated;
grant select on public.members, public.events, public.projects, public.blog_posts to anon, authenticated;
grant insert on public.event_registrations to anon, authenticated;
grant select on public.event_registrations to authenticated;
grant select, update on public.profiles to authenticated;
grant insert, update, delete on public.members, public.events, public.projects, public.blog_posts to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
