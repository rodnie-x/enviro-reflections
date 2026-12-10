-- Run this in your Supabase SQL editor

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text check (role in ('owner','guest')) default 'guest',
  remember_email boolean default false,
  created_at timestamptz default now()
);

create table reflections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  link_url text,
  thumbnail_url text,
  file_url text,
  show_thumbnail boolean default true,
  created_by text,
  created_at timestamptz default now()
);

create table comments (
  id uuid primary key default gen_random_uuid(),
  reflection_id uuid references reflections(id) on delete cascade,
  author_email text,
  content text not null,
  created_at timestamptz default now()
);

create table reactions (
  id uuid primary key default gen_random_uuid(),
  reflection_id uuid references reflections(id) on delete cascade,
  author_email text,
  emoji text not null,
  created_at timestamptz default now()
);

create table visitors (
  id uuid primary key default gen_random_uuid(),
  email text,
  visited_at timestamptz default now()
);

-- Storage bucket
insert into storage.buckets (id, name, public) values ('reflections','reflections', true);

-- RLS: enable
alter table profiles enable row level security;
alter table reflections enable row level security;
alter table comments enable row level security;
alter table reactions enable row level security;
alter table visitors enable row level security;

-- Policies (permissive for demo; tighten for production)
create policy "profiles upsert own" on profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "reflections read all" on reflections for select using (true);
create policy "reflections owner write" on reflections for insert with check (true);
create policy "comments read all" on comments for select using (true);
create policy "comments insert all" on comments for insert with check (true);
create policy "reactions read all" on reactions for select using (true);
create policy "reactions insert all" on reactions for insert with check (true);
create policy "visitors insert all" on visitors for insert with check (true);
create policy "visitors owner read" on visitors for select using (true);

-- Anonymous auth must be enabled in Supabase Auth settings
