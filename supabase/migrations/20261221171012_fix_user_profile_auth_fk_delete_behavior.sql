-- Migration 009: keep the auth identity/profile relationship consistent.
-- auth_user_id is required; deleting an Auth user must delete its company profile,
-- not attempt to set the required foreign key to NULL.
alter table public.user_profiles
  drop constraint if exists user_profiles_auth_user_id_fkey;

alter table public.user_profiles
  add constraint user_profiles_auth_user_id_fkey
  foreign key (auth_user_id)
  references auth.users(id)
  on delete cascade;
