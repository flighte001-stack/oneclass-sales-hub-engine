# 跨 AI 交接、留痕與回溯規則（Muse / GPT 共用）

1. **免費與邊界紅線**：全程免費優先；不操作舊 Supabase 專案 `sadyvjihqxtzcqmsnegs`；不修改既有 `company-work-hub` checkpoint `v1-final-2026-10-14`；禁止關閉 RLS。
2. **每次討論／異動必留紀錄**：
   - 每次變更必須在 `docs/CHANGELOG_LOG.md` 新增一筆紀錄（日期、AI、異動摘要、影響檔案、驗收結果）。
   - 規格變更同步更新 `docs/SPEC.md`。
   - 每次驗收通過，建立 Git Tag（如 `v0.1-auth-ok`）並在 `decisions/` 留快照。
3. **換 AI 接手與回溯**：
   - Muse 成果不滿意或中途出錯時，切回上一個已驗收的 Tag / Commit 再交給 GPT 接手，禁止在壞掉的分支硬疊補丁。
   - 新接手 AI 必須先讀 `README.md`、`docs/SPEC.md`、`docs/HANDOFF_RULES.md`、`docs/CHANGELOG_LOG.md` 再動手。
4. **附件保護**：刪除資料列前須檢查引用，不可未盤點即硬刪外部連結或 Storage 物件。
