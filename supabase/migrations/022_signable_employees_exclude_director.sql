-- 簽名系統選人：處長不需要簽名，名單只列業務一/二/六部啟用中帳號
create or replace function public.list_signable_employees()
returns table(id uuid, chinese_name text, english_name text, department_id text, role text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.chinese_name, p.english_name, p.department_id, p.role
  from public.user_profiles p
  where p.status = 'active' and p.deleted_at is null
    and p.role <> 'director'
    and p.department_id in ('dept_1','dept_2','dept_6')
    and private.is_active_user()
  order by p.department_id, p.chinese_name;
$$;
revoke all on function public.list_signable_employees() from public, anon;
grant execute on function public.list_signable_employees() to authenticated;

-- 處長不能被加入簽名名單（前端已排除，後端再擋一次）
create or replace function private.reject_director_signer()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.profile_id is not null and exists (
    select 1 from public.user_profiles p where p.id = new.profile_id and p.role = 'director'
  ) then raise exception '處長不需要簽名，不能加入簽到名單。'; end if;
  return new;
end;
$$;
drop trigger if exists content_signatures_no_director on public.content_signatures;
create trigger content_signatures_no_director before insert or update of profile_id on public.content_signatures
for each row execute function private.reject_director_signer();
drop trigger if exists supervisor_signatures_no_director on public.supervisor_signatures;
create trigger supervisor_signatures_no_director before insert or update of profile_id on public.supervisor_signatures
for each row execute function private.reject_director_signer();
