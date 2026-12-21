create extension if not exists "pgcrypto";

create table if not exists public.user_profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  email text not null unique,
  chinese_name text not null,
  english_name text not null,
  department_id text not null check (department_id in ('dept_1', 'dept_2', 'dept_6')),
  role text not null check (role in ('director', 'manager', 'business', 'sdr')),
  status text not null default 'active' check (status in ('active', 'disabled')),
  deleted_at timestamptz,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  user_id uuid primary key references public.user_profiles(id) on delete cascade,
  theme text not null default 'light' check (theme in ('light', 'dark')),
  font_scale numeric(4,2) not null default 1.00,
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

create table if not exists public.content_items (
  id uuid primary key default gen_random_uuid(),
  module text not null check (module in ('onboarding', 'sop', 'announcement')),
  department_id text not null check (department_id in ('dept_1', 'dept_2', 'dept_6')),
  step_code text,
  sort_order int not null default 1,
  title text not null,
  summary text,
  content text not null,
  blocks jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}',
  version text,
  effective_date date,
  stage text,
  start_date date,
  end_date date,
  meeting_date date,
  resolution_summary text,
  is_pinned boolean not null default false,
  reference_url text,
  reference_note text,
  attachments jsonb not null default '[]'::jsonb,
  created_by uuid,
  updated_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.supervisor_announcements (
  id uuid primary key default gen_random_uuid(),
  department_id text not null check (department_id in ('dept_1', 'dept_2', 'dept_6')),
  title text not null,
  content text not null,
  start_date date,
  end_date date,
  tags text[] not null default '{}',
  attachments jsonb not null default '[]'::jsonb,
  created_by uuid,
  updated_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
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
  changed_by uuid,
  changed_at timestamptz not null default now()
);

alter table public.user_profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.role_permissions enable row level security;
alter table public.content_items enable row level security;
alter table public.supervisor_announcements enable row level security;
alter table public.user_bookmarks enable row level security;
alter table public.audit_logs enable row level security;
