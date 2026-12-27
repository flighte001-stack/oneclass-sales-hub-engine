-- 公告會議型開始/結束日期可選「無」或「待確認」；日期欄位為 null 時以 mode 區分。
alter table public.content_items
  add column if not exists start_date_mode text,
  add column if not exists end_date_mode text;
alter table public.supervisor_announcements
  add column if not exists start_date_mode text,
  add column if not exists end_date_mode text;
comment on column public.content_items.start_date_mode is '開始日期方式：date=指定日期、none=無、tbd=待確認';
comment on column public.content_items.end_date_mode is '結束日期方式：date=指定日期、none=無（一直持續）、tbd=待確認';
comment on column public.supervisor_announcements.start_date_mode is '開始日期方式：date=指定日期、none=無、tbd=待確認';
comment on column public.supervisor_announcements.end_date_mode is '結束日期方式：date=指定日期、none=無（一直持續）、tbd=待確認';
