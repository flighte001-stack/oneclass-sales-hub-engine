-- Allow active directors and managers to manage permission rows for configurable modules.
-- Existing active-user SELECT policy remains in place.
drop policy if exists "managers manage role permissions" on public.role_permissions;
create policy "managers manage role permissions"
on public.role_permissions
for all
to authenticated
using (
  exists (
    select 1 from public.user_profiles p
    where p.auth_user_id = auth.uid()
      and p.status = 'active'
      and p.role in ('director','manager')
  )
)
with check (
  exists (
    select 1 from public.user_profiles p
    where p.auth_user_id = auth.uid()
      and p.status = 'active'
      and p.role in ('director','manager')
  )
);
