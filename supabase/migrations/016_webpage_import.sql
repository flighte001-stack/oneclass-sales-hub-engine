-- 匯入 AI 網頁：附件空間允許 HTML（內容網頁存 content_items.custom_data.__webpage，前端 sandbox iframe 呈現）
update storage.buckets
set allowed_mime_types = array_append(allowed_mime_types, 'text/html')
where id = 'knowledge-attachments'
  and not ('text/html' = any(allowed_mime_types));
