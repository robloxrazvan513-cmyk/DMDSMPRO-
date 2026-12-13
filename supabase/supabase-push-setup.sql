-- DMDSMPRO Push Notifications migration
create table if not exists public.device_tokens (
  token text primary key,
  platform text not null default 'android',
  app_id text not null default 'com.dmdsmpro.app',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.device_tokens enable row level security;
-- Intentionally no anon/authenticated policies: only Edge Functions using service_role can access tokens.
create index if not exists device_tokens_updated_at_idx on public.device_tokens(updated_at desc);
