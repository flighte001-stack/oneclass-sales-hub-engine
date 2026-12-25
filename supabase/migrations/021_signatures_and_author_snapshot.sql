-- 簽名系統＋作者姓名快照（2026-12-25 使用者要求）
-- 帳號停用/移除後，他發過的文章署名與簽過的名都保留（姓名快照，不靠帳號還在）。
alter table public.content_items add column if not exists created_by_name text;
alter table public.supervisor_announcements add column if not exists created_by_name text;

update public.content_items c set created_by_name = p.chinese_name || '(' || p.english_name || ')'
from public.user_profiles p where p.id = c.created_by and c.created_by_name is null;
update public.supervisor_announcements s set created_by_name = p.chinese_name || '(' || p.english_name || ')'
from public.user_profiles p where p.id = s.created_by and s.created_by_name is null;

create or replace function private.snapshot_author_name()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.created_by is not null and (tg_op = 'INSERT' or new.created_by is distinct from old.created_by or new.created_by_name is null) then
    select p.chinese_name || '(' || p.english_name || ')' into new.created_by_name
    from public.user_profiles p where p.id = new.created_by;
  end if;
  return new;
end;
$$;
revoke all on function private.snapshot_author_name() from public, anon, authenticated;
drop trigger if exists content_items_snapshot_author on public.content_items;
create trigger content_items_snapshot_author before insert or update on public.content_items
for each row execute function private.snapshot_author_name();
drop trigger if exists supervisor_snapshot_author on public.supervisor_announcements;
create trigger supervisor_snapshot_author before insert or update on public.supervisor_announcements
for each row execute function private.snapshot_author_name();

create table if not exists public.content_signatures (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.content_items(id) on delete cascade,
  profile_id uuid references public.user_profiles(id) on delete set null,
  signer_name text not null,
  signer_department_id text,
  signed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (content_id, profile_id)
);
create table if not exists public.supervisor_signatures (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.supervisor_announcements(id) on delete cascade,
  profile_id uuid references public.user_profiles(id) on delete set null,
  signer_name text not null,
  signer_department_id text,
  signed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (content_id, profile_id)
);
create index if not exists content_signatures_content_idx on public.content_signatures(content_id);
create index if not exists supervisor_signatures_content_idx on public.supervisor_signatures(content_id);

alter table public.content_signatures enable row level security;
alter table public.supervisor_signatures enable row level security;
grant select on public.content_signatures to authenticated;
grant select on public.supervisor_signatures to authenticated;
-- 寫入只走下方 RPC（security definer），不直接開放 insert/update/delete。
drop policy if exists "active users read content signatures" on public.content_signatures;
create policy "active users read content signatures" on public.content_signatures
for select to authenticated using ((select private.is_active_user()));
drop policy if exists "managers read supervisor signatures" on public.supervisor_signatures;
create policy "managers read supervisor signatures" on public.supervisor_signatures
for select to authenticated using ((select private.is_manager()));

drop trigger if exists content_signatures_audit on public.content_signatures;
create trigger content_signatures_audit after insert or update or delete on public.content_signatures
for each row execute function private.write_audit_log();
drop trigger if exists supervisor_signatures_audit on public.supervisor_signatures;
create trigger supervisor_signatures_audit after insert or update or delete on public.supervisor_signatures
for each row execute function private.write_audit_log();
drop trigger if exists content_signatures_updated_at on public.content_signatures;
create trigger content_signatures_updated_at before update on public.content_signatures
for each row execute function private.set_updated_at();
drop trigger if exists supervisor_signatures_updated_at on public.supervisor_signatures;
create trigger supervisor_signatures_updated_at before update on public.supervisor_signatures
for each row execute function private.set_updated_at();

-- 可選簽到員工清單（一般同仁讀不到全部帳號資料，用此函式只回姓名/部門/職務）
create or replace function public.list_signable_employees()
returns table(id uuid, chinese_name text, english_name text, department_id text, role text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.chinese_name, p.english_name, p.department_id, p.role
  from public.user_profiles p
  where p.status = 'active' and p.deleted_at is null
    and private.is_active_user()
  order by p.department_id nulls first, p.chinese_name;
$$;
revoke all on function public.list_signable_employees() from public, anon;
grant execute on function public.list_signable_employees() to authenticated;

-- 設定某筆內容需要簽到的員工（保留已簽紀錄；被取消勾選的人從名單移除）
create or replace function public.set_content_signers(p_kind text, p_content_id uuid, p_profile_ids uuid[])
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor public.user_profiles%rowtype;
  ids uuid[] := coalesce(p_profile_ids, '{}');
begin
  select * into actor from public.user_profiles
  where auth_user_id = auth.uid() and status = 'active' and deleted_at is null;
  if not found then raise exception '帳號已停用，無法操作。'; end if;
  if exists (select 1 from unnest(ids) x where not exists (
    select 1 from public.user_profiles p where p.id = x and p.status = 'active' and p.deleted_at is null
  )) then raise exception '簽到名單裡有不存在或已停用的帳號，請重新選擇。'; end if;

  if p_kind = 'supervisor' then
    if actor.role not in ('director','manager') then raise exception '只有處長與經理可以設定主管公告的簽到名單。'; end if;
    if not exists (select 1 from public.supervisor_announcements where id = p_content_id) then raise exception '找不到這筆主管公告。'; end if;
    delete from public.supervisor_signatures where content_id = p_content_id and (profile_id is null or profile_id <> all(ids));
    insert into public.supervisor_signatures(content_id, profile_id, signer_name, signer_department_id)
    select p_content_id, p.id, p.chinese_name || '(' || p.english_name || ')', p.department_id
    from public.user_profiles p where p.id = any(ids)
    on conflict (content_id, profile_id) do update
      set signer_name = case when public.supervisor_signatures.signed_at is null then excluded.signer_name else public.supervisor_signatures.signer_name end,
          signer_department_id = case when public.supervisor_signatures.signed_at is null then excluded.signer_department_id else public.supervisor_signatures.signer_department_id end;
  elsif p_kind = 'content' then
    if not exists (
      select 1 from public.content_items c where c.id = p_content_id and (
        actor.role in ('director','manager') or c.created_by = actor.id
        or (private.module_permission(c.module, 'update') and private.can_manage_department(c.department_id))
      )
    ) then raise exception '你沒有權限設定這筆內容的簽到名單。'; end if;
    delete from public.content_signatures where content_id = p_content_id and (profile_id is null or profile_id <> all(ids));
    insert into public.content_signatures(content_id, profile_id, signer_name, signer_department_id)
    select p_content_id, p.id, p.chinese_name || '(' || p.english_name || ')', p.department_id
    from public.user_profiles p where p.id = any(ids)
    on conflict (content_id, profile_id) do update
      set signer_name = case when public.content_signatures.signed_at is null then excluded.signer_name else public.content_signatures.signer_name end,
          signer_department_id = case when public.content_signatures.signed_at is null then excluded.signer_department_id else public.content_signatures.signer_department_id end;
  else
    raise exception '簽名類型不正確。';
  end if;
end;
$$;
revoke all on function public.set_content_signers(text, uuid, uuid[]) from public, anon;
grant execute on function public.set_content_signers(text, uuid, uuid[]) to authenticated;

-- 員工本人簽到確認（只能簽自己）
create or replace function public.sign_content(p_kind text, p_content_id uuid)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare
  actor public.user_profiles%rowtype;
  result timestamptz;
begin
  select * into actor from public.user_profiles
  where auth_user_id = auth.uid() and status = 'active' and deleted_at is null;
  if not found then raise exception '帳號已停用，無法簽到。'; end if;
  if p_kind = 'supervisor' then
    if actor.role not in ('director','manager') then raise exception '主管公告只有處長與經理可以簽到。'; end if;
    update public.supervisor_signatures
    set signed_at = coalesce(signed_at, now()),
        signer_name = case when signed_at is null then actor.chinese_name || '(' || actor.english_name || ')' else signer_name end,
        signer_department_id = case when signed_at is null then actor.department_id else signer_department_id end
    where content_id = p_content_id and profile_id = actor.id
    returning signed_at into result;
  elsif p_kind = 'content' then
    update public.content_signatures
    set signed_at = coalesce(signed_at, now()),
        signer_name = case when signed_at is null then actor.chinese_name || '(' || actor.english_name || ')' else signer_name end,
        signer_department_id = case when signed_at is null then actor.department_id else signer_department_id end
    where content_id = p_content_id and profile_id = actor.id
    returning signed_at into result;
  else
    raise exception '簽名類型不正確。';
  end if;
  if result is null then raise exception '你不在這筆內容的簽到名單裡。'; end if;
  return result;
end;
$$;
revoke all on function public.sign_content(text, uuid) from public, anon;
grant execute on function public.sign_content(text, uuid) to authenticated;
