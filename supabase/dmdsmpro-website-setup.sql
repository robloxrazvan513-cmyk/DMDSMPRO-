-- DMDSMPRO: schema pentru website, conturi, staff și notificări.
-- Rulează în Supabase SQL Editor. Nu include UID-uri sau chei private.

create extension if not exists pgcrypto;
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  username text,
  display_name text,
  avatar_url text,
  role text not null default 'helper'
    check (role in ('founder','cofounder','manager','administrator','moderator','helper','developer')),
  active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function private.has_any_role(allowed_roles text[])
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.active = true and p.role = any(allowed_roles)
  );
$$;
revoke all on function private.has_any_role(text[]) from public, anon;
grant execute on function private.has_any_role(text[]) to authenticated;

create or replace function private.is_active_staff()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.active = true
  );
$$;
revoke all on function private.is_active_staff() from public, anon;
grant execute on function private.is_active_staff() to authenticated;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles(id,email,display_name,username,role,active)
  values (
    new.id, new.email,
    coalesce(new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name'),
    coalesce(new.raw_user_meta_data->>'user_name',new.raw_user_meta_data->>'preferred_username'),
    'helper', false
  ) on conflict(id) do nothing;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  ip text not null default '',
  discord text not null default '',
  vote text not null default '',
  donate text not null default '',
  store text not null default '',
  logo text not null default '',
  updated_at timestamptz not null default now()
);
create table if not exists public.site_rules (
  id integer primary key default 1 check (id = 1),
  items jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null default 'Anunț',
  body text not null,
  author uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.players (
  name text primary key,
  kills integer not null default 0 check (kills >= 0),
  deaths integer not null default 0 check (deaths >= 0),
  money numeric(12,2) not null default 0 check (money >= 0)
);
create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  role text not null check (role in ('cofounder','manager','administrator','moderator','helper','developer')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending','accepted','revoked'))
);
create table if not exists public.device_tokens (
  token text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  platform text not null default 'android',
  app_id text not null default 'com.dmdsmpro.app',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.site_settings(id) values (1) on conflict(id) do nothing;
insert into public.site_rules(id,items) values (1,'[]'::jsonb) on conflict(id) do nothing;

alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.site_rules enable row level security;
alter table public.news enable row level security;
alter table public.players enable row level security;
alter table public.invites enable row level security;
alter table public.device_tokens enable row level security;

drop policy if exists "profiles_read_self_or_staff" on public.profiles;
create policy "profiles_read_self_or_staff" on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select private.is_active_staff()));

drop policy if exists "profiles_update_self_or_staff" on public.profiles;
create policy "profiles_update_self_or_staff" on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

drop policy if exists "profiles_founder_manage_access" on public.profiles;
revoke update(role,active) on public.profiles from authenticated;
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update(username,display_name,avatar_url) on table public.profiles to authenticated;

create or replace function private.admin_set_user_access(
  target_user uuid, new_role text, new_active boolean, target_email text
) returns void language plpgsql security definer set search_path = ''
as $$
declare existing_email text;
begin
  if not exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and active = true and role = 'founder'
  ) then
    raise exception 'Doar fondatorul poate modifica rolurile și aprobarea conturilor.';
  end if;
  if target_user = (select auth.uid()) then
    raise exception 'Fondatorul nu își poate modifica propriul rol prin această funcție.';
  end if;
  if new_role not in ('founder','cofounder','manager','administrator','moderator','helper','developer') then
    raise exception 'Rol invalid.';
  end if;
  select lower(email) into existing_email from public.profiles where id = target_user;
  if existing_email is null or existing_email <> lower(target_email) then
    raise exception 'ID-ul și e-mailul nu corespund unui cont existent.';
  end if;
  update public.profiles set role=new_role, active=new_active, updated_at=now() where id=target_user;
  if not found then raise exception 'Profilul nu a fost găsit.'; end if;
end;
$$;
revoke all on function private.admin_set_user_access(uuid,text,boolean,text) from public, anon;
grant execute on function private.admin_set_user_access(uuid,text,boolean,text) to authenticated;

create or replace function public.admin_set_user_access(
  target_user uuid, new_role text, new_active boolean, target_email text
) returns void language sql security invoker set search_path = ''
as $$
  select private.admin_set_user_access(target_user,new_role,new_active,target_email);
$$;
revoke all on function public.admin_set_user_access(uuid,text,boolean,text) from public, anon;
grant execute on function public.admin_set_user_access(uuid,text,boolean,text) to authenticated;

drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "site_settings_staff_insert" on public.site_settings;
create policy "site_settings_staff_insert" on public.site_settings for insert to authenticated with check ((select private.is_active_staff()));
drop policy if exists "site_settings_staff_update" on public.site_settings;
create policy "site_settings_staff_update" on public.site_settings for update to authenticated using ((select private.is_active_staff())) with check ((select private.is_active_staff()));
drop policy if exists "site_settings_staff_delete" on public.site_settings;
create policy "site_settings_staff_delete" on public.site_settings for delete to authenticated using ((select private.is_active_staff()));

drop policy if exists "site_rules_public_read" on public.site_rules;
create policy "site_rules_public_read" on public.site_rules for select to anon, authenticated using (true);
drop policy if exists "site_rules_staff_insert" on public.site_rules;
create policy "site_rules_staff_insert" on public.site_rules for insert to authenticated with check ((select private.is_active_staff()));
drop policy if exists "site_rules_staff_update" on public.site_rules;
create policy "site_rules_staff_update" on public.site_rules for update to authenticated using ((select private.is_active_staff())) with check ((select private.is_active_staff()));
drop policy if exists "site_rules_staff_delete" on public.site_rules;
create policy "site_rules_staff_delete" on public.site_rules for delete to authenticated using ((select private.is_active_staff()));

drop policy if exists "news_public_read" on public.news;
create policy "news_public_read" on public.news for select to anon, authenticated using (true);
drop policy if exists "news_staff_insert" on public.news;
create policy "news_staff_insert" on public.news for insert to authenticated with check ((select private.is_active_staff()) and author = (select auth.uid()));
drop policy if exists "news_staff_update" on public.news;
create policy "news_staff_update" on public.news for update to authenticated using ((select private.is_active_staff())) with check ((select private.is_active_staff()));
drop policy if exists "news_staff_delete" on public.news;
create policy "news_staff_delete" on public.news for delete to authenticated using ((select private.is_active_staff()));

drop policy if exists "players_public_read" on public.players;
create policy "players_public_read" on public.players for select to anon, authenticated using (true);
drop policy if exists "players_staff_insert" on public.players;
create policy "players_staff_insert" on public.players for insert to authenticated with check ((select private.is_active_staff()));
drop policy if exists "players_staff_update" on public.players;
create policy "players_staff_update" on public.players for update to authenticated using ((select private.is_active_staff())) with check ((select private.is_active_staff()));
drop policy if exists "players_staff_delete" on public.players;
create policy "players_staff_delete" on public.players for delete to authenticated using ((select private.is_active_staff()));

drop policy if exists "invites_founder_read" on public.invites;
create policy "invites_founder_read" on public.invites for select to authenticated using ((select private.has_any_role(array['founder'])));
drop policy if exists "invites_founder_insert" on public.invites;
create policy "invites_founder_insert" on public.invites for insert to authenticated with check ((select private.has_any_role(array['founder'])) and created_by=(select auth.uid()));
drop policy if exists "invites_founder_update" on public.invites;
create policy "invites_founder_update" on public.invites for update to authenticated using ((select private.has_any_role(array['founder']))) with check ((select private.has_any_role(array['founder'])));
drop policy if exists "invites_founder_delete" on public.invites;
create policy "invites_founder_delete" on public.invites for delete to authenticated using ((select private.has_any_role(array['founder'])));

drop policy if exists "device_tokens_owner_read" on public.device_tokens;
create policy "device_tokens_owner_read" on public.device_tokens for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists "device_tokens_owner_insert" on public.device_tokens;
create policy "device_tokens_owner_insert" on public.device_tokens for insert to authenticated with check (user_id=(select auth.uid()));
drop policy if exists "device_tokens_owner_update" on public.device_tokens;
create policy "device_tokens_owner_update" on public.device_tokens for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
drop policy if exists "device_tokens_owner_delete" on public.device_tokens;
create policy "device_tokens_owner_delete" on public.device_tokens for delete to authenticated using (user_id=(select auth.uid()));

grant usage on schema public to anon, authenticated;
grant select on public.site_settings,public.site_rules,public.news,public.players to anon,authenticated;
grant insert,update,delete on public.site_settings,public.site_rules,public.news,public.players to authenticated;
grant select,insert,update,delete on public.invites,public.device_tokens to authenticated;
grant select,insert,update,delete on public.site_settings,public.site_rules,public.news,public.players,public.invites,public.device_tokens to service_role;

do $$ begin alter publication supabase_realtime add table public.news; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.site_rules; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.site_settings; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.players; exception when duplicate_object then null; end $$;
