-- 014: 卡片個人偏好（標色／釘選／個人排序），每位使用者各自設定、互不影響。
-- content_item_id 不設 foreign key：主管公告存在 supervisor_announcements 另一張表，
-- 卡片偏好需同時支援兩種內容；內容刪除後偏好列成為孤兒不影響畫面（查不到內容就不顯示）。

create table if not exists public.user_card_prefs (
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  content_item_id uuid not null,
  color text check (color is null or color in ('yellow','blue','green','red','orange','pink','gray')),
  pinned boolean not null default false,
  sort_order double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, content_item_id)
);

create index if not exists user_card_prefs_content_idx
  on public.user_card_prefs (content_item_id);

drop trigger if exists user_card_prefs_set_updated_at on public.user_card_prefs;
create trigger user_card_prefs_set_updated_at
  before update on public.user_card_prefs
  for each row execute function private.set_updated_at();

alter table public.user_card_prefs enable row level security;

drop policy if exists "users read own card prefs" on public.user_card_prefs;
create policy "users read own card prefs"
on public.user_card_prefs
for select to authenticated
using (
  user_id = (select private.current_profile_id())
  and (select private.is_active_user())
);

drop policy if exists "users create own card prefs" on public.user_card_prefs;
create policy "users create own card prefs"
on public.user_card_prefs
for insert to authenticated
with check (
  user_id = (select private.current_profile_id())
  and (select private.is_active_user())
);

drop policy if exists "users update own card prefs" on public.user_card_prefs;
create policy "users update own card prefs"
on public.user_card_prefs
for update to authenticated
using (
  user_id = (select private.current_profile_id())
  and (select private.is_active_user())
)
with check (
  user_id = (select private.current_profile_id())
  and (select private.is_active_user())
);

drop policy if exists "users delete own card prefs" on public.user_card_prefs;
create policy "users delete own card prefs"
on public.user_card_prefs
for delete to authenticated
using (
  user_id = (select private.current_profile_id())
  and (select private.is_active_user())
);

grant select, insert, update, delete on public.user_card_prefs to authenticated;
