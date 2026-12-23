-- 今日工作摘要：記錄每位使用者上次看過摘要的日期（一天只自動彈一次）
alter table public.user_preferences add column if not exists last_summary_date date;
