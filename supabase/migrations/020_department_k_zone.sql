-- K區 (dept_k): content the director publishes for everyone, not one department.
-- Account departments stay dept_1/dept_2/dept_6 (a person belongs to a real
-- department); only content and supervisor announcements may use dept_k.
-- Read: existing policies already let every active user read content, and
-- supervisor announcements stay director/manager only.
-- Create/update/delete: private.can_manage_department('dept_k') is true only
-- for director/manager (nobody's own department is dept_k), so general users
-- can read K區 content but cannot create or change it.

alter table public.content_items
  drop constraint if exists content_items_department_id_check;
alter table public.content_items
  add constraint content_items_department_id_check
  check (department_id in ('dept_1', 'dept_2', 'dept_6', 'dept_k'));

alter table public.supervisor_announcements
  drop constraint if exists supervisor_announcements_department_id_check;
alter table public.supervisor_announcements
  add constraint supervisor_announcements_department_id_check
  check (department_id in ('dept_1', 'dept_2', 'dept_6', 'dept_k'));
