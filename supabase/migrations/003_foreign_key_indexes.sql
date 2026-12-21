create index if not exists user_profiles_created_by_idx
  on public.user_profiles (created_by);
create index if not exists content_items_created_by_idx
  on public.content_items (created_by);
create index if not exists content_items_updated_by_idx
  on public.content_items (updated_by);
create index if not exists supervisor_announcements_created_by_idx
  on public.supervisor_announcements (created_by);
create index if not exists supervisor_announcements_updated_by_idx
  on public.supervisor_announcements (updated_by);
create index if not exists user_bookmarks_content_id_idx
  on public.user_bookmarks (content_id);
create index if not exists audit_logs_changed_by_idx
  on public.audit_logs (changed_by);