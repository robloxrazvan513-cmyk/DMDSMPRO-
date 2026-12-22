-- DMDSMPRO ULTIMATE schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  role text not null default 'USER' check (role in ('OWNER','CO_OWNER','ADMIN','MODERATOR','USER')),
  created_at timestamptz not null default now()
);
create table if not exists public.training_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null check (mode in ('Sword PvP','Axe PvP','Mace PvP','Elytra PvP','Crystal PvP','Bow PvP','Shield PvP','Trident PvP','UHC','Netherite PvP')),
  duration_seconds integer not null default 0 check (duration_seconds between 0 and 86400),
  xp_awarded integer not null default 0 check (xp_awarded between 0 and 1000),
  wins integer not null default 0 check (wins between 0 and 100),
  created_at timestamptz not null default now()
);
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  published boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.profiles where id=auth.uid() and role in ('OWNER','CO_OWNER','ADMIN','MODERATOR')); $$;
create or replace function public.is_owner()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.profiles where id=auth.uid() and role='OWNER'); $$;
alter table public.profiles enable row level security;
alter table public.training_sessions enable row level security;
alter table public.announcements enable row level security;
alter table public.notifications enable row level security;
drop policy if exists "profiles read authenticated" on public.profiles;
create policy "profiles read authenticated" on public.profiles for select to authenticated using (true);
drop policy if exists "profile self update limited" on public.profiles;
create policy "profile self update limited" on public.profiles for update to authenticated using (id=auth.uid()) with check (id=auth.uid() and role=(select p.role from public.profiles p where p.id=auth.uid()));
drop policy if exists "owner manages profiles" on public.profiles;
create policy "owner manages profiles" on public.profiles for all to authenticated using (public.is_owner()) with check (public.is_owner());
drop policy if exists "sessions read" on public.training_sessions;
create policy "sessions read" on public.training_sessions for select to authenticated using (true);
drop policy if exists "users add own sessions" on public.training_sessions;
create policy "users add own sessions" on public.training_sessions for insert to authenticated with check (user_id=auth.uid());
drop policy if exists "owner manages sessions" on public.training_sessions;
create policy "owner manages sessions" on public.training_sessions for all to authenticated using (public.is_owner()) with check (public.is_owner());
drop policy if exists "published announcements public" on public.announcements;
create policy "published announcements public" on public.announcements for select using (published=true or public.is_staff());
drop policy if exists "staff manages announcements" on public.announcements;
create policy "staff manages announcements" on public.announcements for all to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "users read own notifications" on public.notifications;
create policy "users read own notifications" on public.notifications for select to authenticated using (user_id=auth.uid() or public.is_staff());
drop policy if exists "users update own notifications" on public.notifications;
create policy "users update own notifications" on public.notifications for update to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
drop policy if exists "staff creates notifications" on public.notifications;
create policy "staff creates notifications" on public.notifications for insert to authenticated with check (public.is_staff());
-- IMPORTANT: create your account first, then replace UUID below with your auth.users.id:
-- update public.profiles set role='OWNER' where id='YOUR-AUTH-USER-UUID';
-- Do not expose service_role keys in the website or Android app.
