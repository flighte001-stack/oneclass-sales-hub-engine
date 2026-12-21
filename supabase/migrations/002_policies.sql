create or replace function private.current_profile_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select up.id
  from public.user_profiles up
  where up.auth_user_id = auth.uid()
    and up.status = 'active'
  limit 1
$$;

create or replace function private.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_profiles up
    where up.auth_user_id = auth.uid()
      and up.status = 'active'
  )
$$;

create or replace function private.is_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_profiles up
    where up.auth_user_id = auth.uid()
      and up.status = 'active'
      and up.role in ('director', 'manager')
  )
$$;

revoke all on function private.current_profile_id() from public, anon;
revoke all on function private.is_active_user() from public, anon;
revoke all on function private.is_manager() from public, anon;
grant execute on function private.current_profile_id() to authenticated;
grant execute on function private.is_active_user() to authenticated;
grant execute on function private.is_manager() to authenticated;

create policy "active users read own profile or managers read all"
on public.user_profiles
for select to authenticated
using (
  (auth_user_id = (select auth.uid()) and status = 'active')
  or (select private.is_manager())
);

create policy "managers create profiles"
on public.user_profiles
for insert to authenticated
with check ((select private.is_manager()));

create policy "managers update profiles"
on public.user_profiles
for update to authenticated
using ((select private.is_manager()))
with check ((select private.is_manager()));

create policy "users read own preferences"
on public.user_preferences
for select to authenticated
using (
  user_id = (select private.current_profile_id())
  and (select private.is_active_user())
);

create policy "users create own preferences"
on public.user_preferences
for insert to authenticated
with check (
  user_id = (select private.current_profile_id())
  and (select private.is_active_user())
);

create policy "users update own preferences"
on public.user_preferences
for update to authenticated
using (
  user_id = (select private.current_profile_id())
  and (select private.is_active_user())
)
with check (
  user_id = (select private.current_profile_id())
  and (select private.is_active_user())
);

create policy "users delete own preferences"
on public.user_preferences
for delete to authenticated
using (
  user_id = (select private.current_profile_id())
  and (select private.is_active_user())
);

create policy "active users read role permissions"
on public.role_permissions
for select to authenticated
using ((select private.is_active_user()));

create policy "active users read all content"
on public.content_items
for select to authenticated
using ((select private.is_active_user()));

create policy "managers create content"
on public.content_items
for insert to authenticated
with check ((select private.is_manager()));

create policy "managers update content"
on public.content_items
for update to authenticated
using ((select private.is_manager()))
with check ((select private.is_manager()));

create policy "managers delete content"
on public.content_items
for delete to authenticated
using ((select private.is_manager()));

create policy "managers read supervisor announcements"
on public.supervisor_announcements
for select to authenticated
using ((select private.is_manager()));

create policy "managers create supervisor announcements"
on public.supervisor_announcements
for insert to authenticated
with check ((select private.is_manager()));

create policy "managers update supervisor announcements"
on public.supervisor_announcements
for update to authenticated
using ((select private.is_manager()))
with check ((select private.is_manager()));

create policy "managers delete supervisor announcements"
on public.supervisor_announcements
for delete to authenticated
using ((select private.is_manager()));

create policy "users read own bookmarks"
on public.user_bookmarks
for select to authenticated
using (
  user_id = (select private.current_profile_id())
  and (select private.is_active_user())
);

create policy "users create own bookmarks"
on public.user_bookmarks
for insert to authenticated
with check (
  user_id = (select private.current_profile_id())
  and (select private.is_active_user())
);

create policy "users delete own bookmarks"
on public.user_bookmarks
for delete to authenticated
using (
  user_id = (select private.current_profile_id())
  and (select private.is_active_user())
);

create policy "managers read audit logs"
on public.audit_logs
for select to authenticated
using ((select private.is_manager()));

create or replace function private.write_audit_log()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  before_data jsonb;
  after_data jsonb;
  target_identifier text;
  actor_id uuid;
begin
  if tg_op = 'INSERT' then
    before_data := null;
    after_data := to_jsonb(new);
    target_identifier := after_data ->> 'id';
  elsif tg_op = 'UPDATE' then
    before_data := to_jsonb(old);
    after_data := to_jsonb(new);
    target_identifier := after_data ->> 'id';
  elsif tg_op = 'DELETE' then
    before_data := to_jsonb(old);
    after_data := null;
    target_identifier := before_data ->> 'id';
  end if;

  select up.id into actor_id
  from public.user_profiles up
  where up.auth_user_id = auth.uid()
  limit 1;

  insert into public.audit_logs (
    target_table, target_id, action, before_json, after_json, changed_by
  ) values (
    tg_table_name, coalesce(target_identifier, 'unknown'), lower(tg_op),
    before_data, after_data, actor_id
  );

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function private.write_audit_log() from public, anon, authenticated;

create trigger user_profiles_audit
after insert or update or delete on public.user_profiles
for each row execute function private.write_audit_log();

create trigger user_preferences_audit
after insert or update or delete on public.user_preferences
for each row execute function private.write_audit_log();

create trigger content_items_audit
after insert or update or delete on public.content_items
for each row execute function private.write_audit_log();

create trigger supervisor_announcements_audit
after insert or update or delete on public.supervisor_announcements
for each row execute function private.write_audit_log();

create trigger role_permissions_audit
after insert or update or delete on public.role_permissions
for each row execute function private.write_audit_log();