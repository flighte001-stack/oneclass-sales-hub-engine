-- 公告與會議紀錄、主管公告區：資料來源與來源截圖（2026-12-25 使用者要求）
-- 兩區拿掉內容積木編輯/顯示（舊 blocks 資料保留不刪），改加資料來源下拉與來源截圖，
-- 證明公告是公司發的。只加欄位、既有資料相容（來源可留空、截圖預設空陣列）。
alter table public.content_items
  add column if not exists source_type text
    check (source_type is null or source_type in ('outlook', 'teams', 'bx', 'line', 'other')),
  add column if not exists source_other text,
  add column if not exists source_screenshots jsonb not null default '[]'::jsonb;

alter table public.supervisor_announcements
  add column if not exists source_type text
    check (source_type is null or source_type in ('outlook', 'teams', 'bx', 'line', 'other')),
  add column if not exists source_other text,
  add column if not exists source_screenshots jsonb not null default '[]'::jsonb;

-- 來源截圖上傳：公告區業務/SDR 也能新增公告，原本附件上傳只限處長/經理會讓貼圖失敗。
-- 只放寬 source-screenshots/ 路徑給啟用帳號上傳；讀取維持啟用帳號、更新/刪除維持處長/經理。
drop policy if exists "active users upload source screenshots" on storage.objects;
create policy "active users upload source screenshots"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'knowledge-attachments'
  and name like 'source-screenshots/%'
  and (select private.is_active_user())
);
