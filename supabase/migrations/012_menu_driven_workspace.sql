-- 012: menu-driven workspace (phase 2)
-- 1) Seed system_menu_items for built-in pages so the left nav is fully data-driven.
-- 2) Normalize system_modules.page_config defaults (layout/columns/button toggles).
-- 3) Fix RLS: system config readable only by active users; content CRUD enforced
--    by role_permissions + department scope (director/manager unrestricted).
-- 4) Audit + updated_at triggers for system_modules / system_menu_items / system_custom_fields.
-- 5) Missing grants: role_permissions writes for managers, service_role table access.

-- ---------- 1. Built-in menu seeds ----------
insert into public.system_menu_items(label, route_key, module_id, icon, sort_order, is_enabled, visibility_roles) values
  ('總覽', 'dashboard', null, 'LayoutDashboard', 5, true, array['director','manager','business','sdr']),
  ('主管公告區', 'supervisor', null, 'Shield', 50, true, array['director','manager']),
  ('我的收藏', 'favorites', null, 'Bookmark', 60, true, array['director','manager','business','sdr']),
  ('帳號管理', 'accounts', null, 'Users', 70, true, array['director','manager']),
  ('操作紀錄', 'audit', null, 'Activity', 80, true, array['director','manager']),
  ('系統控制台', 'system', null, 'Settings', 90, true, array['director','manager']),
  ('個人設定', 'settings', null, 'Settings', 100, true, array['director','manager','business','sdr'])
on conflict (route_key) do nothing;

-- Module menu items inherit the module icon (seeded as generic Folder before).
update public.system_menu_items mi
set icon = m.icon
from public.system_modules m
where mi.module_id = m.id and mi.icon = 'Folder' and m.icon <> 'Folder';

-- Menu sanity constraints.
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'system_menu_items_parent_not_self') then
    alter table public.system_menu_items
      add constraint system_menu_items_parent_not_self check (parent_id is null or parent_id <> id);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'system_menu_items_visibility_roles_check') then
    alter table public.system_menu_items
      add constraint system_menu_items_visibility_roles_check
      check (visibility_roles <@ array['director','manager','business','sdr']::text[]
             and coalesce(array_length(visibility_roles, 1), 0) >= 1);
  end if;
end $$;

create index if not exists system_menu_items_parent_idx on public.system_menu_items(parent_id, sort_order);
create index if not exists system_menu_items_module_idx on public.system_menu_items(module_id);
create index if not exists system_custom_fields_module_idx on public.system_custom_fields(module_id, sort_order);

-- ---------- 2. page_config defaults ----------
alter table public.system_modules
  alter column page_config set default
  '{"layout":"cards","columns":[],"showSearch":true,"allowCreate":true,"allowEdit":true,"allowDelete":true}'::jsonb;

update public.system_modules
set page_config = '{"columns":[],"showSearch":true,"allowCreate":true,"allowEdit":true,"allowDelete":true}'::jsonb
                  || coalesce(page_config, '{}'::jsonb);

update public.system_modules
set page_config = jsonb_set(page_config, '{layout}',
      to_jsonb(case when module_key = 'onboarding' then 'steps' else 'cards' end))
where page_config->>'layout' is null or page_config->>'layout' not in ('cards','table','steps');

-- Every module gets permission rows for all roles (department scope is enforced by RLS).
insert into public.role_permissions(role, module, can_read, can_create, can_update, can_delete)
select r.role, m.module_key, true, true, true, true
from public.system_modules m
cross join (values ('director'),('manager'),('business'),('sdr')) as r(role)
on conflict (role, module) do nothing;

-- ---------- 3. RLS helpers + policies ----------
create or replace function private.is_active_user()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_profiles up
                 where up.auth_user_id = auth.uid() and up.status = 'active' and up.deleted_at is null)
$$;

create or replace function private.is_manager()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_profiles up
                 where up.auth_user_id = auth.uid() and up.status = 'active' and up.deleted_at is null
                   and up.role in ('director','manager'))
$$;

-- director/manager: unrestricted. business/sdr: role_permissions row decides.
create or replace function private.module_permission(p_module text, p_action text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_profiles p
    where p.auth_user_id = auth.uid() and p.status = 'active' and p.deleted_at is null
      and (p.role in ('director','manager')
           or exists (select 1 from public.role_permissions rp
                      where rp.role = p.role and rp.module = p_module
                        and case p_action
                              when 'read' then rp.can_read
                              when 'create' then rp.can_create
                              when 'update' then rp.can_update
                              when 'delete' then rp.can_delete
                              else false end))
  )
$$;

-- director/manager: any department. Others: own department only.
create or replace function private.can_manage_department(p_department text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_profiles p
    where p.auth_user_id = auth.uid() and p.status = 'active' and p.deleted_at is null
      and (p.role in ('director','manager') or p.department_id = p_department)
  )
$$;

revoke all on function private.module_permission(text, text) from public, anon;
revoke all on function private.can_manage_department(text) from public, anon;
grant execute on function private.module_permission(text, text) to authenticated;
grant execute on function private.can_manage_department(text) to authenticated;

-- System config: readable by active users only (disabled/no-profile accounts get nothing);
-- disabled rows visible to managers so the console can re-enable them.
drop policy if exists system_modules_read_active on public.system_modules;
create policy system_modules_read_active on public.system_modules for select to authenticated
using ((select private.is_active_user()) and (is_enabled or (select private.is_manager())));

drop policy if exists system_fields_read on public.system_custom_fields;
create policy system_fields_read on public.system_custom_fields for select to authenticated
using ((select private.is_active_user()) and (is_enabled or (select private.is_manager())));

-- Content: role_permissions + department scope, for built-in and dynamic modules alike.
drop policy if exists "active users read all content" on public.content_items;
drop policy if exists "active users create content" on public.content_items;
drop policy if exists "users update own department content" on public.content_items;
drop policy if exists "users delete own department content" on public.content_items;

create policy "content read by module permission" on public.content_items
for select to authenticated
using ((select private.module_permission(module, 'read')));

create policy "content create by module permission" on public.content_items
for insert to authenticated
with check ((select private.module_permission(module, 'create'))
            and (select private.can_manage_department(department_id)));

create policy "content update by module permission" on public.content_items
for update to authenticated
using ((select private.module_permission(module, 'update'))
       and (select private.can_manage_department(department_id)))
with check ((select private.module_permission(module, 'update'))
            and (select private.can_manage_department(department_id)));

create policy "content delete by module permission" on public.content_items
for delete to authenticated
using ((select private.module_permission(module, 'delete'))
       and (select private.can_manage_department(department_id)));

-- ---------- 4. Audit + updated_at triggers for system config ----------
drop trigger if exists system_modules_audit on public.system_modules;
create trigger system_modules_audit after insert or update or delete on public.system_modules
for each row execute function private.write_audit_log();

drop trigger if exists system_menu_items_audit on public.system_menu_items;
create trigger system_menu_items_audit after insert or update or delete on public.system_menu_items
for each row execute function private.write_audit_log();

drop trigger if exists system_custom_fields_audit on public.system_custom_fields;
create trigger system_custom_fields_audit after insert or update or delete on public.system_custom_fields
for each row execute function private.write_audit_log();

drop trigger if exists system_modules_set_updated_at on public.system_modules;
create trigger system_modules_set_updated_at before update on public.system_modules
for each row execute function private.set_updated_at();

drop trigger if exists system_menu_items_set_updated_at on public.system_menu_items;
create trigger system_menu_items_set_updated_at before update on public.system_menu_items
for each row execute function private.set_updated_at();

drop trigger if exists system_custom_fields_set_updated_at on public.system_custom_fields;
create trigger system_custom_fields_set_updated_at before update on public.system_custom_fields
for each row execute function private.set_updated_at();

-- ---------- 5. Grants ----------
-- Managers manage role_permissions rows from the console (policy already existed,
-- but authenticated lacked table privileges, so inserts failed with 42501).
grant insert, update, delete on public.role_permissions to authenticated;

-- service_role (Edge Functions / admin tooling) table access; RLS is bypassed
-- for service_role but table privileges are still required.
grant select, insert, update, delete on
  public.content_items, public.supervisor_announcements, public.role_permissions,
  public.user_bookmarks, public.user_preferences
to service_role;
grant select, insert on public.audit_logs to service_role;
