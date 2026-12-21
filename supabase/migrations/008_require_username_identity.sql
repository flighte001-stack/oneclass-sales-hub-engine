-- Migration 008: enforce application username identity on every company profile.
-- The profile table was verified empty before this constraint was applied.
alter table public.user_profiles
  alter column username set not null,
  alter column auth_user_id set not null;

comment on column public.user_profiles.username is
  'Required canonical lowercase alphanumeric company login name; never store passwords here.';
