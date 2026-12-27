-- 通訊錄：所有同仁輸入自己通訊基本資料；處長/經理可改所有人，業務/SDR 只能新增/修改自己（綁登入帳號）
create table if not exists public.directory_contacts (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.user_profiles(id) on delete set null,
  group_name text not null default '',
  chinese_name text not null,
  english_name text not null default '',
  phone text not null default '',
  birthday_month int check (birthday_month between 1 and 12),
  birthday_day int check (birthday_day between 1 and 31),
  hire_date date,
  photo_path text,
  sort_order int not null default 0,
  created_by uuid references public.user_profiles(id) on delete set null,
  updated_by uuid references public.user_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists directory_contacts_profile_unique
  on public.directory_contacts(profile_id) where profile_id is not null;
create index if not exists directory_contacts_sort_idx
  on public.directory_contacts(sort_order, created_at);

alter table public.directory_contacts enable row level security;
grant select, insert, update, delete on public.directory_contacts to authenticated;

drop policy if exists "active users read directory contacts" on public.directory_contacts;
create policy "active users read directory contacts"
on public.directory_contacts for select to authenticated
using ((select private.is_active_user()));

drop policy if exists "managers or self create directory contact" on public.directory_contacts;
create policy "managers or self create directory contact"
on public.directory_contacts for insert to authenticated
with check (
  (select private.is_manager())
  or profile_id = (select private.current_profile_id())
);

drop policy if exists "managers or self update directory contact" on public.directory_contacts;
create policy "managers or self update directory contact"
on public.directory_contacts for update to authenticated
using (
  (select private.is_manager())
  or profile_id = (select private.current_profile_id())
)
with check (
  (select private.is_manager())
  or profile_id = (select private.current_profile_id())
);

drop policy if exists "managers delete directory contact" on public.directory_contacts;
create policy "managers delete directory contact"
on public.directory_contacts for delete to authenticated
using ((select private.is_manager()));

-- 照片存附件空間 directory/<本人 profile_id>/ 底下：本人可上傳/更換/刪除自己的照片，主管可管理全部
drop policy if exists "directory photo self upload" on storage.objects;
create policy "directory photo self upload"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'knowledge-attachments'
  and name like 'directory/' || (select private.current_profile_id())::text || '/%'
);

drop policy if exists "directory photo self update" on storage.objects;
create policy "directory photo self update"
on storage.objects for update to authenticated
using (
  bucket_id = 'knowledge-attachments'
  and name like 'directory/' || (select private.current_profile_id())::text || '/%'
)
with check (
  bucket_id = 'knowledge-attachments'
  and name like 'directory/' || (select private.current_profile_id())::text || '/%'
);

drop policy if exists "directory photo self delete" on storage.objects;
create policy "directory photo self delete"
on storage.objects for delete to authenticated
using (
  bucket_id = 'knowledge-attachments'
  and name like 'directory/' || (select private.current_profile_id())::text || '/%'
);

-- 通訊錄做成內建區域（is_system，不可刪只能隱藏），左邊可被處長/經理拖曳移動比照一般區域
insert into public.system_modules (module_key, title, description, icon, sort_order, is_enabled, is_system, page_config)
values ('directory', '通訊錄', '所有同仁的通訊與基本資料，業務與 SDR 只能新增或修改自己的資料。', 'Users', 7, true, true,
  '{"layout":"cards","columns":[],"showSearch":true,"allowCreate":true,"allowEdit":true,"allowDelete":true,"content_format":"general"}'::jsonb)
on conflict (module_key) do update set title = excluded.title, description = excluded.description, is_enabled = true, is_system = true;

insert into public.role_permissions (role, module, can_read, can_create, can_update, can_delete)
values
  ('director','directory',true,true,true,true),
  ('manager','directory',true,true,true,true),
  ('business','directory',true,true,true,false),
  ('sdr','directory',true,true,true,false)
on conflict (role, module) do update set can_read = excluded.can_read, can_create = excluded.can_create, can_update = excluded.can_update, can_delete = excluded.can_delete;

-- 取代舊「K區通訊錄」：舊區域內容 0 筆（2026-12-28 查核），停用舊模組保留資料，選單改指通訊錄、放在班表下面
update public.system_modules set is_enabled = false where module_key = 'k_area';

update public.system_menu_items
set label = '通訊錄',
    route_key = 'directory',
    module_id = (select id from public.system_modules where module_key = 'directory'),
    icon = 'Users',
    parent_id = null,
    is_enabled = true,
    visibility_roles = array['director','manager','business','sdr']
where route_key = 'k_area';

-- 若舊選單不存在（全新環境）先新增，下面再排到班表正下方
insert into public.system_menu_items (label, route_key, module_id, parent_id, icon, sort_order, is_enabled, visibility_roles)
select '通訊錄', 'directory', (select id from public.system_modules where module_key = 'directory'), null, 'Users', 99, true, array['director','manager','business','sdr']
where not exists (select 1 from public.system_menu_items where route_key = 'directory');

-- 班表 sort_order=7、通訊錄須在其下：若通訊錄 sort_order <= 班表，調整為班表+1 並把後面最上層項目順延
do $$
declare
  sched_order int;
  dir_order int;
begin
  select sort_order into sched_order from public.system_menu_items where route_key = 'schedule' and parent_id is null limit 1;
  select sort_order into dir_order from public.system_menu_items where route_key = 'directory' and parent_id is null limit 1;
  if sched_order is not null and dir_order is not null and dir_order <> sched_order + 1 then
    update public.system_menu_items set sort_order = sort_order + 1
    where parent_id is null and sort_order > sched_order and route_key <> 'directory';
    update public.system_menu_items set sort_order = sched_order + 1 where route_key = 'directory' and parent_id is null;
  end if;
end $$;
