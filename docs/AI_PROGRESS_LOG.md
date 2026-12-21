# AI 工作進度與跨對話交接紀錄（唯一進度入口）

> **強制規則：任何 AI、任何模型、任何接手者，在本專案進行任何設計、討論決策、程式碼、資料庫、設定、測試或部署工作時，都必須依本文件規則留存進度。**
>
> 本文件是「目前做到哪裡、下一步做什麼」的唯一進度入口；`docs/SPEC.md` 是正式需求規格，`docs/CHANGELOG_LOG.md` 是變更索引，兩者不可互相取代。

## 1. 每次開始工作前（強制）
1. 先讀本文件，確認最新的「目前狀態」「最近完成工作」「待辦與下一步」「阻塞事項」。
2. 再讀 `README.md`、`docs/SPEC.md`、`docs/HANDOFF_RULES.md`、`docs/CHANGELOG_LOG.md)，以及本次工作涉及的 migration、程式碼或決策文件。
3. 檢查 GitHub `main` 最新 commit，避免覆蓋其他 AI 或使用者剛完成的變更。
4. 檢查正確的 Supabase Project / Cloudflare 專案；嚴禁因名稱相似而操作錯誤專案。
5. 若本文件與實際系統狀態不一致，先查證並更新本文件，不得直接猜測後續步驟。

## 2. 每一個工作段落結束時（強制）
每完成一個可辨識的工作段落，就必須立即回寫本文件，不可等整個大型任務全部完成才補紀錄。至少記錄：
- 日期與執行 AI／模型（未知時寫「AI 未標示」）。
- 工作段落／目的。
- 已完成的操作與決策。
- 變更檔案、資料表、函式、政策、設定或外部服務。
- 實際執行的指令／Migration／Commit／部署識別碼（如有；不可記錄密碼、Secret、Service Role Key）。
- 驗收方式與實際結果；未測試必須明確標示「未測試」。
- 未完成事項、風險、錯誤與阻塞原因。
- 下一個 AI 可以直接執行的明確步驟。

如果工作段落只產生建議、尚未執行，也要標示為「提案／待使用者確認」，不可寫成已完成。

## 3. 每次交接或對話結束前（強制）
1. 更新「目前狀態」及「下一步」，確保另一個 AI 不需要依賴聊天紀錄猜測。
2. 更新 `docs/CHANGELOG_LOG.md`，索引重要決策與實際異動；規格有變更時同步更新 `docs/SPEC.md`。
3. 重要決策應另存 `decisions/` 快照；驗收通過才建立 Git Tag，不得將未驗收工作標成已驗收。
4. 回覆使用者時提供最新進度檔案路徑、commit SHA、完成／未完成項目。
5. GitHub 寫入失敗時，必須明確告知使用者「尚未回寫」，不可宣稱已記錄；在可寫入恢復前，不可把本地或聊天內容當作已持久保存。

## 4. 目前專案識別與不可違反的邊界
- Repository：`flighte001-stack/oneclass-sales-hub-engine`
- Branch：`main`（本專案維持 main，不自行建立分支或 PR，除非使用者另行指示）
- GitHub 工作帳號：`flighte001@gmail.com`（GitHub 使用者／Owner：`flighte001-stack`）
- Supabase Organization：`OneClass Sales Hub Engine`
- Supabase Project：`oneclass-sales-hub-engine2`
- Supabase Project ID：`tlsfyalnsnasmziueivo`
- Supabase Region：Tokyo / `ap-northeast-1`
- Cloudflare：使用工作帳號 `flighte001@gmail.com`；正式 Pages 專案尚待確認／設定。
- 不操作舊 Supabase Project `sadyvjihqxtzcqmsnegs`。
- 不修改舊 Repository `company-work-hub` 的 checkpoint `v1-final-2026-10-14`。
- 不得關閉 RLS；不得把 Supabase `service_role`／secret key 放進前端。
- 不得把任何密碼、API Secret、Service Role Key、個人存取權杖寫入此紀錄。
- 重要規格以 `docs/SPEC.md` 為準；工作進度以本文件為準。

## 5. 目前狀態（2026-12-21）
### 已完成
- [x] 新建工作帳號 Supabase Organization：`OneClass Sales Hub Engine`（Free）。
- [x] 建立東京 Supabase Project：`oneclass-sales-hub-engine2`，Project ID `tlsfyalnsnasmziueivo`，Region `ap-northeast-1`。
- [x] Dashboard 畫面確認 Project 狀態為 `Healthy`。
- [x] ChatGPT Supabase Connector 已重新授權；曾成功列出 Organization／Project、讀取 public tables、查詢 migrations、執行 SQL。
- [x] 已套用 Migration `001_init`、`002_policies`、`003_foreign_key_indexes`、`004_account_audit_dedup`；public schema 建立 7 張應用資料表。
- [x] 將 `public.rls_auto_enable()` 的 EXECUTE 權限自 `PUBLIC`、`anon`、`authenticated` 撤回；此前回查顯示 anon/authenticated 不可執行、postgres 可執行。
- [x] GitHub 工作帳號連線可寫入 repo `flighte001-stack/oneclass-sales-hub-engine` 的 `main`。
- [x] 已確認 `director` 與 `manager` 完全同權；不設 `system_admin`；經理可修改包含自己的職務；帳號停用可恢復，不提供獨立永久刪除功能。
- [x] 使用者確認：處長帳號 `department_id` 設為 `NULL`，不隸屬單一部門。
- [x] 更新 `docs/SPEC.md`：正式記錄 director 的部門 NULL 規則及跨 AI 工作紀錄要求。
- [x] 更新 `docs/HANDOFF_RULES.md`：強制每段工作後回寫進度、開始前必讀及交接前更新。
- [x] 建立本文件 `docs/AI_PROGRESS_LOG.md` 作為唯一即時進度入口。
- [x] 更新 `docs/CHANGELOG_LOG.md` 記錄以上決策與制度。

### 尚未完成／不可誤報
- [x] `001_init.sql` 已修正並套用：director department_id 必須 NULL；manager/business/sdr 必須為三個有效部門之一；含資料表、外鍵、索引、updated_at triggers。
- [x] `002_policies.sql` 已套用：建立 20 條 RLS policies，使用 private schema SECURITY DEFINER helper 避免 user_profiles 同表遞迴；所有 7 張 public tables 已啟用 RLS。
- [x] `manage-users` Edge Function 已部署（JWT required），僅 active director/manager 可建立帳號、修改資料、停用／恢復、重設密碼；使用 server-side Admin API。\n- [x] `bootstrap-first-director` Edge Function 已部署（JWT required），僅允許已驗證 `flighte001@gmail.com` 在尚無任何 profile 時建立首位 director。\n- [x] `004_account_audit_dedup` 已套用，避免帳號管理 Edge Function 與 user_profiles trigger 重複寫入 audit log。
- [ ] 尚未以四種真實 Auth 測試帳號執行端到端角色權限與停用帳號測試。
- [ ] 確認 Cloudflare Pages 工作帳號與部署設定。
- [ ] 完成驗收後才建立 Git Tag 及 decisions 快照。

## 6. 最近完成工作
### 2026-12-21｜React + Vite 前端第一版\n- 建立 React 19 + TypeScript + Vite 專案骨架：`package.json`、`index.html`、`vite.config.ts`、`tsconfig.json`、`.env.example`、`.gitignore`、`src/main.tsx`、`src/lib/supabase.ts`、`src/App.tsx`、`src/styles.css`。\n- 第一版包含登入、首次處長初始化入口、儀表板、三大內容模組、主管公告新增／編輯／刪除、管理者帳號建立／編輯／停用／恢復／重設密碼、操作紀錄檢視、個人主題／字級／卡片密度設定及搜尋。\n- README 已補上本機啟動、環境變數、Cloudflare Pages build 設定與安全原則。\n- 新增 GitHub Actions build workflow。第一次 workflow 因 setup-node 的 npm cache 找不到 lockfile 而在 setup-node 階段失敗（尚未執行 npm install/build）；已移除 cache 依賴，但 GitHub connector 後續 commit 未觸發新 workflow，因此前端 build 仍標記未驗收。主管公告 UI、操作紀錄 UI 與公告欄位已再補強。\n\n### 2026-12-21｜Auth 帳號管理 Edge Functions 部署\n- 新增 `supabase/functions/manage-users/index.ts` 並部署 `manage-users`（ACTIVE，verify_jwt=true）。使用請求者 JWT 驗證登入者，並由 server-side Admin API 執行帳號建立、修改、停用／恢復、重設密碼；每項操作寫入 audit_logs；不提供永久刪除。\n- 新增 `supabase/functions/bootstrap-first-director/index.ts` 並部署 `bootstrap-first-director`（ACTIVE，verify_jwt=true）。僅接受已驗證的 `flighte001@gmail.com`，且 `user_profiles` 必須完全空白，才建立首位 director；此端點不能重複使用。\n- 兩個函式原始碼均已寫入 GitHub。尚未有 Auth 使用者，故尚未完成真實登入與端到端呼叫測試。\n\n### 2026-12-21｜資料庫初始結構、RLS 與稽核
- 修正並套用 `001_init`：7 張資料表、department-role CHECK、偏好設定、12 筆角色權限、索引、updated_at triggers、RLS 啟用與基本 grants。
- 建立並套用 `002_policies`：20 條 RLS policies；active user 可讀三大內容；director/manager 可管理內容、帳號資料及主管公告；業務/SDR唯讀內容；個人偏好與收藏限定本人；audit_logs 僅主管可讀。
- 建立 `private.current_profile_id()`、`private.is_active_user()`、`private.is_manager()`，使用 SECURITY DEFINER 並固定 search_path，避免 user_profiles policy recursive lookup。
- 建立 audit triggers，記錄 user_profiles、user_preferences、content_items、supervisor_announcements、role_permissions 異動。
- 建立並套用 `003_foreign_key_indexes`，補齊 advisor 指出的外鍵索引。
- 驗證：7 張 public tables、20 條 policies、12 筆 role_permissions；RLS 已啟用；migration history 有 001/002/003。Supabase Issues 無 security/health finding；目前僅回報尚未有流量時的 unused index 資訊警告。真實 JWT 角色端到端測試尚未完成。

### 2026-12-21｜跨 AI 持續進度紀錄制度建立
- 使用者要求：任何 AI 每完成一個步驟或工作段落，都要回寫紀錄，避免模型額度用完或換對話後失去進度。
- 建立 `docs/AI_PROGRESS_LOG.md` 作為唯一即時進度入口，明訂開始工作前必讀、每段工作後立即回寫、交接前更新狀態與下一步。
- 更新 `docs/HANDOFF_RULES.md`，要求所有 AI／模型／代理人遵守，並規範 GitHub 寫入失敗時不得宣稱已保存。
- 更新 `docs/SPEC.md`，同步記錄此制度。

### 2026-12-21｜組織部門欄位決策
- 使用者明確確認：處長不隸屬單一部門，`user_profiles.department_id` 對 `director` 允許 `NULL`。
- `manager`、`business`、`sdr` 必須指定 `dept_1`、`dept_2`、`dept_6` 其中一個部門。
- SPEC 已更新；Migration 尚未修改或套用。

## 7. 待辦與下一步（接手 AI 直接從此處開始）
1. 讀取 `supabase/migrations/001_init.sql` 完整內容及其欄位、CHECK constraints、外鍵與 RLS 啟用狀態；不要只做字串取代。
2. 依現有 schema 設計正確的角色／部門 constraints。若使用 CHECK，需避免 NULL 三值邏輯漏洞；明確驗證 director 與其他角色的分支。
3. 檢查 `user_profiles` 的建立者欄位、處長帳號建立流程，以及是否存在同表 RLS recursion 風險。
4. 先產出並審查 migration 與 RLS policy 設計，再執行資料庫變更；任何 destructive operation 先停下來確認。
5. 每完成一個工作段落，立即更新本文件及 CHANGELOG；規格改動同步 SPEC。
6. 尚未完成 RLS 與 Auth 安全驗收前，不得宣稱帳號權限系統已完成，也不得建立驗收 Tag。

## 8. 交接摘要
- **最後完成：** 建立 AI 進度紀錄制度；確認 director 的 department_id 可為 NULL；同步更新 SPEC、HANDOFF_RULES、CHANGELOG。
- **目前狀態：** Tokyo Supabase Project Healthy；尚未建立正式應用資料表與 RLS policies。
- **尚未完成：** 檢查並修正初始 migration、設計 RLS、Auth server-side 流程、角色測試、Cloudflare Pages。
- **下一步：** 讀取並審查 `supabase/migrations/001_init.sql`，依正式決議修正 schema 設計。
- **最新相關 commits：** 本輪資料庫 Migration commits：`8c08862c79f75e97d23fdc513533af05dbe8aa2b`（001）、`014d3ecdd3c31650e9cd8d1e45a18f8fb87e2a5c`（002）、`2d988e46c4e963a6070b4315a6fdd1ab7c0005a4`（003）。
- **驗收狀態：** 文件回寫成功；未執行 migration、RLS 或 Auth 功能驗收。
