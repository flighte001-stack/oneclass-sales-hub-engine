-- Private attachment bucket access model:
-- all active users may read/download; only director/manager may create, update or delete.
create policy "active users read knowledge attachments"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'knowledge-attachments'
  and (select private.is_active_user())
);

create policy "managers upload knowledge attachments"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'knowledge-attachments'
  and (select private.is_manager())
);

create policy "managers update knowledge attachments"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'knowledge-attachments'
  and (select private.is_manager())
)
with check (
  bucket_id = 'knowledge-attachments'
  and (select private.is_manager())
);

create policy "managers delete knowledge attachments"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'knowledge-attachments'
  and (select private.is_manager())
);
