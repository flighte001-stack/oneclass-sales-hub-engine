-- Grant the Supabase service role the table privileges required by the
-- bootstrap-first-manager and manage-users Edge Functions.
grant select, insert, update, delete on table public.user_profiles to service_role;
grant select, insert on table public.audit_logs to service_role;
