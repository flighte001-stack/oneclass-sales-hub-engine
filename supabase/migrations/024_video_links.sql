-- 內容可附多筆影片連結（YouTube 等），與匯入網頁、附件並存。
alter table public.content_items
  add column if not exists video_links jsonb not null default '[]'::jsonb;
alter table public.supervisor_announcements
  add column if not exists video_links jsonb not null default '[]'::jsonb;
comment on column public.content_items.video_links is '影片連結清單 [{title,url}]，開啟內容時依序內嵌播放';
comment on column public.supervisor_announcements.video_links is '影片連結清單 [{title,url}]，開啟內容時依序內嵌播放';
