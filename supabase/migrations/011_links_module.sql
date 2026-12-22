insert into public.system_modules (module_key,title,description,icon,sort_order,is_enabled,page_config)
values ('links','常用檔案/連結區','工作常用表單、Google 試算表與檔案連結','Folder',40,true,'{"layout":"cards"}'::jsonb)
on conflict (module_key) do update set title=excluded.title,description=excluded.description,is_enabled=true;
insert into public.system_menu_items (label,route_key,module_id,sort_order,is_enabled,visibility_roles)
select '常用檔案/連結區','links',id,40,true,array['director','manager','business','sdr'] from public.system_modules where module_key='links'
on conflict do nothing;
insert into public.role_permissions (role,module,can_read,can_create,can_update,can_delete)
values ('director','links',true,true,true,true),('manager','links',true,true,true,true),('business','links',true,true,true,true),('sdr','links',true,true,true,true)
on conflict (role,module) do update set can_read=true;
select module_key,title from public.system_modules where module_key='links';
