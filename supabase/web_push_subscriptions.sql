-- DMDSMPRO Chrome/Web Push subscriptions
create table if not exists public.web_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now()
);
alter table public.web_push_subscriptions enable row level security;
drop policy if exists "web push subscribe" on public.web_push_subscriptions;
create policy "web push subscribe" on public.web_push_subscriptions
for insert to anon, authenticated
with check (user_id is null or user_id = (select auth.uid()));
drop policy if exists "web push read own" on public.web_push_subscriptions;
create policy "web push read own" on public.web_push_subscriptions
for select to authenticated
using (user_id = (select auth.uid()));
