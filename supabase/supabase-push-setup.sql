-- DMDSMPRO device tokens.
-- The main setup creates this table with user_id; this file is safe to run on its own too.
create table if not exists public.device_tokens (
  token text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  platform text not null default 'android',
  app_id text not null default 'com.dmdsmpro.app',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.device_tokens enable row level security;

drop policy if exists "device_tokens_owner_read" on public.device_tokens;
create policy "device_tokens_owner_read" on public.device_tokens
for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "device_tokens_owner_insert" on public.device_tokens;
create policy "device_tokens_owner_insert" on public.device_tokens
for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists "device_tokens_owner_update" on public.device_tokens;
create policy "device_tokens_owner_update" on public.device_tokens
for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "device_tokens_owner_delete" on public.device_tokens;
create policy "device_tokens_owner_delete" on public.device_tokens
for delete to authenticated using (user_id = (select auth.uid()));

grant select, insert, update, delete on public.device_tokens to authenticated;
grant select, insert, update, delete on public.device_tokens to service_role;
create index if not exists device_tokens_user_idx on public.device_tokens(user_id);
create index if not exists device_tokens_updated_at_idx on public.device_tokens(updated_at desc);
