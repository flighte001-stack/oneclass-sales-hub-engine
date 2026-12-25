-- 新人教學改為群組標題：左邊只展開/收合支線（如開發SOP），自己不再是內容頁。
-- 不刪除 onboarding 模組與任何 content_items；模組停用隱藏，既有資料保留。
update public.system_menu_items
set module_id = null,
    route_key = 'onboarding_group'
where route_key = 'onboarding'
  and label = '新人教學';

update public.system_modules
set is_enabled = false
where module_key = 'onboarding';
