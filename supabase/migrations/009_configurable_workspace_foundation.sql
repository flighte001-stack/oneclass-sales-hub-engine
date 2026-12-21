-- 009: configurable workspace foundation. Modules, navigation and custom fields are data-driven.
create table if not exists public.system_modules (
 id uuid primary key default gen_random_uuid(),
 module_key text not null unique check (module_key ~ '^[a-z][a-z0-9_]{1,47}$'),
 title text not null, description text not null default '', icon text not null default 'Folder',
 is_enabled boolean not null default true, sort_order integer not null default 100,
 page_config jsonb not null default '{"layout":"list","sections":[]}'::jsonb,
 created_by uuid references public.user_profiles(id) on delete set null,
 updated_by uuid references public.user_profiles(id) on delete set null,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.system_menu_items (
 id uuid primary key default gen_random_uuid(),
 parent_id uuid references public.system_menu_items(id) on delete cascade,
 module_id uuid references public.system_modules(id) on delete cascade,
 label text not null, icon text not null default 'Folder',
 route_key text not null unique check (route_key ~ '^[a-z][a-z0-9_]{1,63}$'),
 sort_order integer not null default 100, is_enabled boolean not null default true,
 visibility_roles text[] not null default array['director','manager','business','sdr']::text[],
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.system_custom_fields (
 id uuid primary key default gen_random_uuid(),
 module_id uuid not null references public.system_modules(id) on delete cascade,
 field_key text not null check (field_key ~ '^[a-z][a-z0-9_]{1,47}$'),
 label text not null,
 field_type text not null check (field_type in ('text','textarea','number','date','select','checkbox','url')),
 options jsonb not null default '[]'::jsonb, is_required boolean not null default false,
 sort_order integer not null default 100, is_enabled boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(module_id,field_key)
);
alter table public.content_items add column if not exists custom_data jsonb not null default '{}'::jsonb;
do $$ declare c record; begin
 for c in select conname from pg_constraint where conrelid='public.content_items'::regclass and contype='c' and pg_get_constraintdef(oid) ilike '%module%'
 loop execute format('alter table public.content_items drop constraint %I',c.conname); end loop;
end $$;
alter table public.system_modules enable row level security;
alter table public.system_menu_items enable row level security;
alter table public.system_custom_fields enable row level security;
create policy system_modules_read_active on public.system_modules for select to authenticated
using (is_enabled or exists(select 1 from public.user_profiles p where p.auth_user_id=auth.uid() and p.status='active' and p.role in ('director','manager')));
create policy system_modules_manage on public.system_modules for all to authenticated
using (exists(select 1 from public.user_profiles p where p.auth_user_id=auth.uid() and p.status='active' and p.role in ('director','manager')))
with check (exists(select 1 from public.user_profiles p where p.auth_user_id=auth.uid() and p.status='active' and p.role in ('director','manager')));
create policy system_menu_read_active on public.system_menu_items for select to authenticated
using ((is_enabled and exists(select 1 from public.user_profiles p where p.auth_user_id=auth.uid() and p.status='active' and p.role=any(visibility_roles))) or exists(select 1 from public.user_profiles p where p.auth_user_id=auth.uid() and p.status='active' and p.role in ('director','manager')));
create policy system_menu_manage on public.system_menu_items for all to authenticated
using (exists(select 1 from public.user_profiles p where p.auth_user_id=auth.uid() and p.status='active' and p.role in ('director','manager')))
with check (exists(select 1 from public.user_profiles p where p.auth_user_id=auth.uid() and p.status='active' and p.role in ('director','manager')));
create policy system_fields_read on public.system_custom_fields for select to authenticated
using (is_enabled or exists(select 1 from public.user_profiles p where p.auth_user_id=auth.uid() and p.status='active' and p.role in ('director','manager')));
create policy system_fields_manage on public.system_custom_fields for all to authenticated
using (exists(select 1 from public.user_profiles p where p.auth_user_id=auth.uid() and p.status='active' and p.role in ('director','manager')))
with check (exists(select 1 from public.user_profiles p where p.auth_user_id=auth.uid() and p.status='active' and p.role in ('director','manager')));
insert into public.system_modules(module_key,title,description,icon,sort_order) values
('onboarding','新人教學','新人訓練與上手教材','BookOpen',10),
('sop','同仁工作 SOP','標準作業流程與規範','FileText',20),
('announcement','公告與會議紀錄','公司公告、會議與決議','Bell',30)
on conflict(module_key) do nothing;
insert into public.system_menu_items(label,route_key,module_id,sort_order,visibility_roles)
select title,module_key,id,sort_order,array['director','manager','business','sdr']::text[] from public.system_modules
where module_key in ('onboarding','sop','announcement') on conflict(route_key) do nothing;
grant select,insert,update,delete on public.system_modules,public.system_menu_items,public.system_custom_fields to authenticated,service_role;
