-- Allow active users to create shared content. Managers/directors can manage across departments;
-- business and SDR users can update/delete only content belonging to their own department.
drop policy if exists "managers create content" on public.content_items;
drop policy if exists "managers update content" on public.content_items;
drop policy if exists "managers delete content" on public.content_items;

create policy "active users create content"
on public.content_items for insert to authenticated
with check (
  exists (
    select 1 from public.user_profiles p
    where p.auth_user_id = auth.uid() and p.status = 'active'
  )
);

create policy "users update own department content"
on public.content_items for update to authenticated
using (
  exists (
    select 1 from public.user_profiles p
    where p.auth_user_id = auth.uid() and p.status = 'active'
      and (p.role in ('director','manager') or p.department_id = content_items.department_id)
  )
)
with check (
  exists (
    select 1 from public.user_profiles p
    where p.auth_user_id = auth.uid() and p.status = 'active'
      and (p.role in ('director','manager') or p.department_id = content_items.department_id)
  )
);

create policy "users delete own department content"
on public.content_items for delete to authenticated
using (
  exists (
    select 1 from public.user_profiles p
    where p.auth_user_id = auth.uid() and p.status = 'active'
      and (p.role in ('director','manager') or p.department_id = content_items.department_id)
  )
);

update public.role_permissions
set can_create = true, can_update = true, can_delete = true
where role in ('business','sdr') and module in ('onboarding','sop','announcement');
