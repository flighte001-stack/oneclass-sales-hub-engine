-- 017: 操作紀錄保留最近 1000 筆（2026-12-24 使用者要求）。
-- 原本 audit_logs 無上限保存，畫面只顯示最近 100 筆；每筆含 before/after JSON，
-- 網頁匯入內容會讓單筆變大，長期無上限會吃掉免費資料庫空間。
-- 改為：每次寫入新紀錄後，自動清除超過最近 1000 筆的最舊紀錄（帳號異動一併計）。

create or replace function private.prune_audit_logs()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.audit_logs
  where id in (
    select id from public.audit_logs
    order by changed_at desc, id desc
    offset 1000
  );
  return null;
end;
$$;

revoke all on function private.prune_audit_logs() from public, anon, authenticated;

drop trigger if exists audit_logs_prune_retention on public.audit_logs;
create trigger audit_logs_prune_retention
  after insert on public.audit_logs
  for each statement execute function private.prune_audit_logs();

-- 立即清掉目前已超過 1000 筆的部分（目前未超過則不刪任何一筆）。
delete from public.audit_logs
where id in (
  select id from public.audit_logs
  order by changed_at desc, id desc
  offset 1000
);
