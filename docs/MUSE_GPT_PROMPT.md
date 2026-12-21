# Muse / GPT 共用啟動指令

請先完整閱讀 Repo 內的 `README.md`、`docs/SPEC.md`、`docs/HANDOFF_RULES.md`、`docs/CHANGELOG_LOG.md` 與 `supabase/migrations/001_init.sql`。
依規格建立全新獨立專案（React + Vite + Supabase + Cloudflare Pages 免費版），遵守所有紅線與留痕規則：

1. 先完成 Auth、`user_profiles`、`user_preferences`、`role_permissions`、`content_items`、`supervisor_announcements`、`audit_logs` 與 RLS 政策。
2. 實作帳號管理區（公司 Email、6 碼密碼、中英文並陳、同設備記憶登入、處長／經理管理與停用後移除防呆）。
3. 實作核心控制台（白底／黑底、`rem` 級距字體縮放、2x2～5x5 卡片密度、系統變更紀錄與「回到此狀態」回溯）。
4. 實作三大模組（新人教學左側編號＋積木、工作 SOP 含版本／生效日／適用階段、公告與會議紀錄含狀態／置頂／收藏／會議日期與決議摘要、主管區隔離、外部錄音檔資訊／連結、全域搜尋與篩選）。
5. 每次修改後更新 `docs/CHANGELOG_LOG.md`，並列出變更摘要、風險與驗收步驟。
