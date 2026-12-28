-- 027: 「公告與會議紀錄」改為一般區域（2026-12-28 使用者要求）。
-- 不再系統內建保護：可改這是什麼/位置/內容格式，也可刪除（刪前確認在前端）。
-- 現有內容保留不動；其他內建區域（新人教學、同仁工作 SOP、常用檔案/連結區、通訊錄）維持保護。

update public.system_modules
set is_system = false
where module_key = 'announcement';

create or replace function private.block_system_module_delete()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.is_system or old.module_key in ('onboarding', 'sop', 'links') then
    raise exception '系統內建區域不能刪除，只能停用。';
  end if;
  return old;
end;
$$;

revoke all on function private.block_system_module_delete() from public, anon, authenticated;

create or replace function public.delete_system_module(p_module_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_module public.system_modules%rowtype;
  v_actor uuid;
  v_content_count integer;
  v_field_count integer;
  v_permission_count integer;
  v_menu_count integer;
  v_child_menu_count integer;
begin
  if not (select private.is_manager()) then
    raise exception '只有處長與經理可以刪除功能區域。';
  end if;

  select * into v_module from public.system_modules where id = p_module_id;
  if not found then
    raise exception '找不到這個功能區域，可能已經被刪除了。';
  end if;

  if v_module.is_system or v_module.module_key in ('onboarding', 'sop', 'links') then
    raise exception '「%」是系統內建區域，不能刪除，只能停用。', v_module.title;
  end if;

  select up.id into v_actor
  from public.user_profiles up
  where up.auth_user_id = auth.uid()
  limit 1;

  select count(*) into v_content_count
    from public.content_items where module = v_module.module_key;
  select count(*) into v_field_count
    from public.system_custom_fields where module_id = v_module.id;
  select count(*) into v_permission_count
    from public.role_permissions where module = v_module.module_key;
  select count(*) into v_menu_count
    from public.system_menu_items where module_id = v_module.id;
  with recursive descendants as (
    select id from public.system_menu_items where module_id = v_module.id
    union all
    select mi.id from public.system_menu_items mi
    join descendants d on mi.parent_id = d.id
  )
  select count(*) into v_child_menu_count
    from descendants
   where id not in (select id from public.system_menu_items where module_id = v_module.id);

  delete from public.content_items where module = v_module.module_key;
  delete from public.role_permissions where module = v_module.module_key;
  delete from public.system_modules where id = v_module.id;

  insert into public.audit_logs (target_table, target_id, action, before_json, after_json, changed_by)
  values (
    'system_modules',
    v_module.id::text,
    'delete_module',
    jsonb_build_object(
      'module_key', v_module.module_key,
      'title', v_module.title,
      'deleted_content_count', v_content_count,
      'deleted_custom_field_count', v_field_count,
      'deleted_permission_count', v_permission_count,
      'deleted_menu_item_count', v_menu_count,
      'deleted_child_menu_item_count', v_child_menu_count
    ),
    null,
    v_actor
  );

  return jsonb_build_object(
    'module_key', v_module.module_key,
    'title', v_module.title,
    'deleted_content_count', v_content_count,
    'deleted_custom_field_count', v_field_count,
    'deleted_permission_count', v_permission_count,
    'deleted_menu_item_count', v_menu_count,
    'deleted_child_menu_item_count', v_child_menu_count
  );
end;
$$;

revoke all on function public.delete_system_module(uuid) from public, anon;
grant execute on function public.delete_system_module(uuid) to authenticated;
