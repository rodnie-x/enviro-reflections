-- 002: security hardening + features. Run AFTER 001, in the Supabase SQL editor.
-- BEFORE running the last section: create both owner users in Auth > Users
-- (Add user, tick "Auto Confirm", use a NEW strong password).

-- ---------- schema fixes ----------
alter table reflections add column if not exists tags text;
alter table reflections add column if not exists updated_at timestamptz;
alter table comments  add column if not exists author_id uuid default auth.uid();
alter table reactions add column if not exists author_id uuid default auth.uid();
alter table reflections add constraint reflections_len check (char_length(title) <= 200 and char_length(content) <= 20000) not valid;
alter table comments    add constraint comments_len    check (char_length(content) between 1 and 1000) not valid;
alter table reactions   add constraint reactions_len   check (char_length(emoji) between 1 and 16) not valid;
create unique index if not exists reactions_one_per_user on reactions (reflection_id, author_id, emoji);

-- ---------- owners: the ONLY source of truth for "who is owner" ----------
create table if not exists owners (user_id uuid primary key references auth.users(id) on delete cascade);
alter table owners enable row level security;
create or replace function public.is_owner() returns boolean
  language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.owners where user_id = auth.uid()) $$;
grant execute on function public.is_owner() to anon, authenticated;
drop policy if exists "owners read self" on owners;
create policy "owners read self" on owners for select using (user_id = auth.uid());

-- ---------- replace the permissive policies ----------
drop policy if exists "profiles upsert own" on profiles;
drop policy if exists "reflections read all" on reflections;
drop policy if exists "reflections owner write" on reflections;
drop policy if exists "comments read all" on comments;
drop policy if exists "comments insert all" on comments;
drop policy if exists "reactions read all" on reactions;
drop policy if exists "reactions insert all" on reactions;
drop policy if exists "visitors insert all" on visitors;
drop policy if exists "visitors owner read" on visitors;

-- profiles: a user may only touch their own row and can never self-assign a role
create policy "profiles select own" on profiles for select using (auth.uid() = id);
create policy "profiles insert own" on profiles for insert with check (auth.uid() = id and role = 'guest');
create policy "profiles update own" on profiles for update using (auth.uid() = id) with check (auth.uid() = id and role = 'guest');

-- reflections: everyone reads, only owners write
create policy "reflections read"   on reflections for select using (true);
create policy "reflections insert" on reflections for insert with check (public.is_owner());
create policy "reflections update" on reflections for update using (public.is_owner()) with check (public.is_owner());
create policy "reflections delete" on reflections for delete using (public.is_owner());

-- comments: signed-in users post as themselves; author or owner may delete (moderation)
create policy "comments read"   on comments for select using (true);
create policy "comments insert" on comments for insert with check (auth.uid() is not null and author_id = auth.uid());
create policy "comments delete" on comments for delete using (public.is_owner() or author_id = auth.uid());

-- reactions: one per user per emoji, toggleable
create policy "reactions read"   on reactions for select using (true);
create policy "reactions insert" on reactions for insert with check (auth.uid() is not null and author_id = auth.uid());
create policy "reactions delete" on reactions for delete using (author_id = auth.uid());

-- visitors: anyone signed in can log a visit, only owners can read the list
create policy "visitors insert" on visitors for insert with check (auth.uid() is not null);
create policy "visitors read"   on visitors for select using (public.is_owner());

-- storage: public read (bucket is public), owner-only upload/delete
drop policy if exists "owner upload" on storage.objects;
drop policy if exists "owner delete" on storage.objects;
create policy "owner upload" on storage.objects for insert with check (bucket_id = 'reflections' and public.is_owner());
create policy "owner delete" on storage.objects for delete using (bucket_id = 'reflections' and public.is_owner());

-- ---------- LAST: register owners (run after creating the two Auth users) ----------
insert into owners (user_id)
select id from auth.users where email in ('shekinahleid@gmail.com','shekishekileilei@gmail.com')
on conflict do nothing;
