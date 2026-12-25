-- 主管公告區與「公告與會議紀錄」欄位一致（2026-12-25 使用者截圖要求）
-- 只加欄位、不動既有資料與 RLS：主管公告仍僅處長/經理可存取。
alter table public.supervisor_announcements
  add column if not exists summary text,
  add column if not exists blocks jsonb not null default '[]'::jsonb,
  add column if not exists custom_data jsonb not null default '{}'::jsonb,
  add column if not exists status text not null default 'ongoing'
    check (status in ('ongoing', 'upcoming', 'expired')),
  add column if not exists is_pinned boolean not null default false,
  add column if not exists meeting_date date,
  add column if not exists resolution_summary text,
  add column if not exists reference_url text,
  add column if not exists reference_note text;
