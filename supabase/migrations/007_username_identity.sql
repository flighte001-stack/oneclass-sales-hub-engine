-- Migration 007: introduce username identity while retaining Auth UUID linkage.
-- Existing profile table is empty at rollout; no account rows are rewritten.
alter table public.user_profiles
  add column if not exists username text;

alter table public.user_profiles
  alter column email drop not null;

alter table public.user_profiles
  add constraint user_profiles_username_format_check
  check (username is null or (username = lower(username) and username ~ '^[a-z0-9]+$'));

create unique index if not exists user_profiles_username_lower_uidx
  on public.user_profiles (lower(username))
  where username is not null;

comment on column public.user_profiles.username is
  'Canonical lowercase alphanumeric login name. Password authentication maps this name to a server-managed synthetic Supabase Auth email; never store passwords here.';
comment on column public.user_profiles.email is
  'Legacy compatibility field only. Company users do not need or provide an email address.';
