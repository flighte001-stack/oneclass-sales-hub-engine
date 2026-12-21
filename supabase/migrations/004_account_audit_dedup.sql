-- Account lifecycle mutations are performed through the manager-only Edge Function.
-- That function writes an audit row with the verified actor profile ID. Avoid duplicate
-- trigger-generated rows whose auth.uid() is NULL in the service-role execution context.
drop trigger if exists user_profiles_audit on public.user_profiles;