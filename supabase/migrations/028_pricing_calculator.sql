-- 報價試算（2027-01-01 使用者 OneClass.html 整合）：價格/優惠/業權上限存雲端，
-- 只有處長/經理能改（RLS 把關，非前端藏按鈕），業務/SDR 只能讀設定試算。
create table if not exists public.pricing_settings (
  id int primary key check (id = 1),
  settings jsonb not null default '{}'::jsonb,
  updated_by uuid references public.user_profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);
alter table public.pricing_settings enable row level security;
grant select, insert, update on public.pricing_settings to authenticated;

drop policy if exists "active users read pricing settings" on public.pricing_settings;
create policy "active users read pricing settings"
on public.pricing_settings for select to authenticated
using ((select private.is_active_user()));

drop policy if exists "managers insert pricing settings" on public.pricing_settings;
create policy "managers insert pricing settings"
on public.pricing_settings for insert to authenticated
with check ((select private.is_manager()));

drop policy if exists "managers update pricing settings" on public.pricing_settings;
create policy "managers update pricing settings"
on public.pricing_settings for update to authenticated
using ((select private.is_manager()))
with check ((select private.is_manager()));

-- 預設值由原檔匯入：3 筆範例活動（日期比照原檔以當月計算）＋業權上限新約/續約各 1 筆。
-- 價格表預設值在前端 DEFAULT_PRICE_BOOK（原檔價目），主管在後台儲存後即以雲端 settings.priceBook 為準。
insert into public.pricing_settings (id, settings)
values (1, jsonb_build_object(
  'authMax', jsonb_build_object('new', 1, 'renew', 1),
  'promos', jsonb_build_array(
    jsonb_build_object('id','promo_newyear_1','name','元旦優惠',
      'startDate', to_char(date_trunc('month', current_date), 'YYYY-MM-DD'),
      'endDate', to_char(date_trunc('month', current_date) + interval '30 days', 'YYYY-MM-DD'),
      'amount', 2000, 'target', 'both',
      'grades', jsonb_build_array('elem25','jh25','jh50'),
      'classes', jsonb_build_array(240,360), 'enabled', true),
    jsonb_build_object('id','promo_active_1','name','跨年早鳥加碼折抵',
      'startDate', to_char(date_trunc('month', current_date), 'YYYY-MM-DD'),
      'endDate', to_char(date_trunc('month', current_date) + interval '27 days', 'YYYY-MM-DD'),
      'amount', 1500, 'target', 'both',
      'grades', jsonb_build_array('elem25','jh25','jh50'),
      'classes', jsonb_build_array(8,24,48,96,144,192,240,360), 'enabled', true),
    jsonb_build_object('id','promo_expired_1','name','雙 11 快閃回饋（過期範例）',
      'startDate', to_char(date_trunc('month', current_date) - interval '1 month', 'YYYY-MM-DD'),
      'endDate', to_char(date_trunc('month', current_date) - interval '1 month' + interval '14 days', 'YYYY-MM-DD'),
      'amount', 2000, 'target', 'new',
      'grades', jsonb_build_array('elem25','jh25','jh50'),
      'classes', jsonb_build_array(144,192,240,360), 'enabled', true)
  )
))
on conflict (id) do nothing;

-- 主管改設定後全員即時同步
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='pricing_settings') then
    alter publication supabase_realtime add table public.pricing_settings;
  end if;
end $$;

-- 左邊「報價試算」區域：內建區域（不可刪只能隱藏），可被處長/經理拖曳排序比照其他區域
insert into public.system_modules (module_key, title, description, icon, sort_order, is_enabled, is_system, page_config)
values ('pricing', '報價試算', '課程報價與優惠試算，價格與優惠由主管在後台統一設定。', 'BarChart3', 8, true, true,
  '{"layout":"cards","columns":[],"showSearch":false,"allowCreate":false,"allowEdit":false,"allowDelete":false,"content_format":"general"}'::jsonb)
on conflict (module_key) do update set title = excluded.title, description = excluded.description, is_enabled = true, is_system = true;

insert into public.role_permissions (role, module, can_read, can_create, can_update, can_delete)
values
  ('director','pricing',true,true,true,true),
  ('manager','pricing',true,true,true,true),
  ('business','pricing',true,false,false,false),
  ('sdr','pricing',true,false,false,false)
on conflict (role, module) do update set can_read = excluded.can_read, can_create = excluded.can_create, can_update = excluded.can_update, can_delete = excluded.can_delete;

-- 放在通訊錄下方：後面最上層項目順延一位（只在尚未建立時執行）
do $$
declare dir_order int;
begin
  if not exists (select 1 from public.system_menu_items where route_key = 'pricing') then
    select sort_order into dir_order from public.system_menu_items where route_key = 'directory' and parent_id is null;
    if dir_order is not null then
      update public.system_menu_items set sort_order = sort_order + 1
      where parent_id is null and sort_order > dir_order;
      insert into public.system_menu_items (label, route_key, module_id, parent_id, icon, sort_order, is_enabled, visibility_roles)
      values ('報價試算', 'pricing', (select id from public.system_modules where module_key='pricing'), null, 'BarChart3', dir_order + 1, true, array['director','manager','business','sdr']);
    else
      insert into public.system_menu_items (label, route_key, module_id, parent_id, icon, sort_order, is_enabled, visibility_roles)
      values ('報價試算', 'pricing', (select id from public.system_modules where module_key='pricing'), null, 'BarChart3', 99, true, array['director','manager','business','sdr']);
    end if;
  end if;
end $$;
