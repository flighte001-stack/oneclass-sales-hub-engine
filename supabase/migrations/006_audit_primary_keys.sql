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
  elsif tg_op = 'UPDATE' then
    before_data := to_jsonb(old);
    after_data := to_jsonb(new);
  elsif tg_op = 'DELETE' then
    before_data := to_jsonb(old);
    after_data := null;
  end if;

  if tg_table_name = 'user_preferences' then
    target_identifier := coalesce(after_data ->> 'user_id', before_data ->> 'user_id');
  elsif tg_table_name = 'role_permissions' then
    target_identifier := concat(
      coalesce(after_data ->> 'role', before_data ->> 'role'),
      ':',
      coalesce(after_data ->> 'module', before_data ->> 'module')
    );
  else
    target_identifier := coalesce(after_data ->> 'id', before_data ->> 'id');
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

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

revoke all on function private.write_audit_log() from public, anon, authenticated;
