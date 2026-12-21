create extension if not exists "pgcrypto";

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table if not exists public.user_profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  email text not null,
  chinese_name text not null,
  english_name text not null,
  department_id text,
  role text not null,
  status text not null default 'active',
  deleted_at timestamptz,
  created_by uuid references public.user_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint user_profiles_role_check check (role in ('director', 'manager', 'business', 'sdr')),
  constraint user_profiles_status_check check (status in ('active', 'disabled')),
  constraint user_profiles_department_role_check check (
    (role = 'director' and department_id is null)
    or
    (role in ('manager', 'business', 'sdr') and department_id in ('dept_1', 'dept_2', 'dept_6'))
  )
);

create unique index if not exists user_profiles_email_lower_uidx
  on public.user_profiles (lower(email));

create table if not exists public.user_preferences (
  user_id uuid primary key references public.user_profiles(id) on delete cascade,
  theme text not null default 'light' check (theme in ('light', 'dark')),
  font_scale numeric(4,2) not null default 1.00 check (font_scale between 0.75 and 1.75),
  card_grid text not null default '3x3' check (card_grid in ('2x2', '3x3', '4x4', '5x5')),
  updated_at timestamptz not null default now()
);

create table if not exists public.role_permissions (
  role text not null check (role in ('director', 'manager', 'business', 'sdr')),
  module text not null check (module in ('onboarding', 'sop', 'announcement')),
  can_read boolean not null default true,
  can_create boolean not null default false,
  can_update boolean not null default false,
  can_delete boolean not null default false,
  primary key (role, module)
);

insert into public.role_permissions (role, module, can_read, can_create, can_update, can_delete)
select roles.role, modules.module, true,
       roles.role in ('director', 'manager'),
       roles.role in ('director', 'manager'),
       roles.role in ('director', 'manager')
from (values ('director'), ('manager'), ('business'), ('sdr')) as roles(role)
cross join (values ('onboarding'), ('sop'), ('announcement')) as modules(module)
on conflict (role, module) do update set
  can_read = excluded.can_read,
  can_create = excluded.can_create,
  can_update = excluded.can_update,
  can_delete = excluded.can_delete;

create table if not exists public.content_items (
  id uuid primary key default gen_random_uuid(),
  module text not null check (module in ('onboarding', 'sop', 'announcement')),
  department_id text not null check (department_id in ('dept_1', 'dept_2', 'dept_6')),
  step_code text,
  sort_order integer not null default 1,
  title text not null,
  summary text,
  content text not null default '',
  blocks jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}',
  version text,
  effective_date date,
  stage text,
  status text not null default 'ongoing' check (status in ('ongoing', 'upcoming', 'expired')),
  start_date date,
  end_date date,
  meeting_date date,
  resolution_summary text,
  is_pinned boolean not null default false,
  reference_url text,
  reference_note text,
  attachments jsonb not null default '[]'::jsonb,
  created_by uuid references public.user_profiles(id) on delete set null,
  updated_by uuid references public.user_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint content_items_date_range_check check (start_date is null or end_date is null or end_date >= start_date)
);

create table if not exists public.supervisor_announcements (
  id uuid primary key default gen_random_uuid(),
  department_id text not null check (department_id in ('dept_1', 'dept_2', 'dept_6')),
  title text not null,
  content text not null default '',
  start_date date,
  end_date date,
  tags text[] not null default '{}',
  attachments jsonb not null default '[]'::jsonb,
  created_by uuid references public.user_profiles(id) on delete set null,
  updated_by uuid references public.user_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint supervisor_announcements_date_range_check check (start_date is null or end_date is null or end_date >= start_date)
);

create table if not exists public.user_bookmarks (
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  content_id uuid not null references public.content_items(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, content_id)
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  target_table text not null,
  target_id text not null,
  action text not null,
  before_json jsonb,
  after_json jsonb,
  changed_by uuid references public.user_profiles(id) on delete set null,
  changed_at timestamptz not null default now()
);

create index if not exists content_items_module_department_idx
  on public.content_items (module, department_id);
create index if not exists content_items_dates_idx
  on public.content_items (start_date, end_date);
create index if not exists content_items_created_at_idx
  on public.content_items (created_at desc);
create index if not exists supervisor_announcements_department_idx
  on public.supervisor_announcements (department_id);
create index if not exists audit_logs_changed_at_idx
  on public.audit_logs (changed_at desc);
create index if not exists audit_logs_target_idx
  on public.audit_logs (target_table, target_id);

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function private.set_updated_at() from public, anon, authenticated;

create trigger user_profiles_set_updated_at before update on public.user_profiles
for each row execute function private.set_updated_at();
create trigger user_preferences_set_updated_at before update on public.user_preferences
for each row execute function private.set_updated_at();
create trigger content_items_set_updated_at before update on public.content_items
for each row execute function private.set_updated_at();
create trigger supervisor_announcements_set_updated_at before update on public.supervisor_announcements
for each row execute function private.set_updated_at();

alter table public.user_profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.role_permissions enable row level security;
alter table public.content_items enable row level security;
alter table public.supervisor_announcements enable row level security;
alter table public.user_bookmarks enable row level security;
alter table public.audit_logs enable row level security;

grant select, insert, update on public.user_profiles to authenticated;
grant select, insert, update, delete on public.user_preferences to authenticated;
grant select on public.role_permissions to authenticated;
grant select, insert, update, delete on public.content_items to authenticated;
grant select, insert, update, delete on public.supervisor_announcements to authenticated;
grant select, insert, delete on public.user_bookmarks to authenticated;
grant select on public.audit_logs to authenticated;
