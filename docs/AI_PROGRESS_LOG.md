# AI 工作進度與跨對話交接紀錄（唯一進度入口）

> 任何 AI／模型接手本專案，必須先讀本文件、README、SPEC、HANDOFF_RULES、CHANGELOG，並核對 main 與 Supabase 專案。每完成一個可辨識工作段落，立即更新本文件及 CHANGELOG。未測試不得標示驗收通過。

## 專案識別與安全邊界
- Repository：`flighte001-stack/oneclass-sales-hub-engine`
- Branch：`main`
- GitHub 工作帳號：`flighte001@gmail.com`（Owner：`flighte001-stack`）
- Supabase Organization：`OneClass Sales Hub Engine`
- Supabase Project：`oneclass-sales-hub-engine2`
- Supabase Project ID：`tlsfyalnsnasmziueivo`
- Region：Tokyo / `ap-northeast-1`
- Cloudflare：工作帳號 `flighte001@gmail.com`；Pages 專案尚未完成設定。
- 不操作舊 Supabase Project `sadyvjihqxtzcqmsnegs`，不修改舊 Repository `company-work-hub` 的 checkpoint `v1-final-2026-10-14`。
- 禁止關閉 RLS；禁止把 service_role／secret key 放入前端、GitHub 或文件。

## 目前狀態（2026-12-21）

### 已完成／已部署
- [x] 工作帳號 Supabase Organization 與 Tokyo Project 已建立，Dashboard 曾確認 Healthy；本輪再次讀取 Project metadata，狀態為 `ACTIVE_HEALTHY`。
- [x] Database migrations：`001_init`、`002_policies`、`003_foreign_key_indexes`、`004_account_audit_dedup` 均已套用。
- [x] 7 張 public tables 啟用 RLS；已建立 20 條 RLS policies、12 筆角色權限及 private schema role helper functions。
- [x] director 的 `department_id` 必須為 NULL；manager/business/sdr 必須屬於 dept_1、dept_2、dept_6。
- [x] `manage-users` 與 `bootstrap-first-director` Edge Functions 為 ACTIVE，且 `verify_jwt=true`。
- [x] 首位 director bootstrap 僅允許已驗證的 `flighte001@gmail.com`，且 user_profiles 必須為空。
- [x] 帳號管理由 Edge Function 使用 server-side Supabase Admin API；前端沒有 service_role key。
- [x] 已建立 React 19 + TypeScript + Vite 前端骨架：登入、首位 director 初始化入口、總覽、三大內容模組、主管公告 CRUD、帳號管理、操作紀錄、個人偏好及搜尋。
- [x] 新人教學已加入步驟代碼／排序欄位；SOP 已加入版本、生效日及適用階段欄位。
- [x] 新人教學已改為左側步驟導覽、右側內容閱讀，步驟依 sort_order 自動編號，支援上一步／下一步。
- [x] 公告／會議卡片顯示會議日期、公告期間、決議摘要及外部參考連結。
- [x] 個人收藏已接上 user_bookmarks RLS 表，新增／取消收藏及「我的收藏」頁。
- [x] 新增可排序的結構化內容積木編輯器（標題、文字、重點提醒、條列），儲存至 content_items.blocks。
- [x] 卡片密度 2x2／3x3／4x4／5x5 已實際套用到卡片與統計網格；全域字體大小已透過 CSS 變數縮放全站字級。
- [x] 操作紀錄已加入內容／主管公告與本人偏好回溯功能。
- [x] 全域篩選已加入部門、狀態、內容類型、日期區間；搜尋納入 SOP 欄位、會議摘要、外部參考資訊、blocks 與附件 JSON。
- [x] Migration `005_storage_access_policies`、`006_audit_primary_keys` 已套用：所有 active user 可讀私有附件；僅 director／manager 可上傳、更新、刪除。
- [x] `setup-attachment-storage` Edge Function 已部署（ACTIVE、JWT required），manager-only 建立 private bucket `knowledge-attachments`，10 MB 單檔限制，允許圖片／PDF／Office／文字檔，拒絕音訊與影片。
- [x] 前端已加入多附件上傳、簽名連結下載及刪除內容後清除附件；主管公告與三大內容模組皆支援附件。
- [x] 操作紀錄新增回溯按鈕：支援 content_items、supervisor_announcements，以及操作者本人 user_preferences 的 insert/update/delete 回復；回復動作由登入者 JWT 直接寫入並觸發新 audit log。
- [x] README 已補充本機啟動、環境變數、Cloudflare Pages 設定與安全原則。
- [x] GitHub Actions workflow 已建立，包含 push、pull_request、workflow_dispatch；Build command 為 `tsc --noEmit && vite build`。

### 本輪修正
- [x] 修正 `src/App.tsx` 內先前以字面反斜線寫入的換行字元。
- [x] 修正設定頁 JSX 的 page-heading className 引號。
- [x] 主管公告載入時補上前端列表所需的 module/status/is_pinned 欄位。
- [x] Build script 改用 `tsc --noEmit`，避免使用未配置 project references 的 `tsc -b`。

### 尚未驗收／未完成
- [x] 前端 production build 已通過：GitHub Actions run 50812917825，commit 48348f6ca86093dbfd6c1438de2213bc86a77a4d，npm install、tsc --noEmit、vite build 全部成功。
- [ ] 尚未建立並驗證 Auth 首位使用者 `flighte001@gmail.com)，因此 bootstrap 與登入流程尚未端到端測試。
- [ ] 尚未用四種真實角色測試 RLS、主管區隔離、帳號停用／恢復及舊 Session 存取阻擋。
- [ ] 前端尚未完成：圖片縮圖預覽、內容積木實際驗收、系統層級設定／權限回溯、更多 UI 細節。
- [ ] Cloudflare Pages 尚未連接 Repository、設定環境變數及部署。
- [ ] 尚未建立驗收 Tag；不可將目前版本視為正式上線。

## 最近完成工作
- 本輪前端主要模組已接入 Supabase：新人教學步驟導覽、SOP metadata、公告／會議紀錄、主管公告、帳號管理、個人收藏、全域搜尋／篩選、私有附件上傳下載、操作紀錄及部分回溯。
### 2026-12-21｜新人教學導覽與公告呈現
- 新增 `OnboardingView`：左側步驟導覽、依 sort_order 自動編號、右側內容／積木／附件閱讀，支援上一步與下一步。
- 公告與會議紀錄卡片補上會議日期、公告日期區間、決議摘要及外部參考資料連結。
- Commits：`fdba32c`、`b9b9284`、`6e9eb13`、`48755da`。
- 驗收：程式碼寫入 main；尚未完成 npm build 與瀏覽器端驗收。

### 2026-12-21｜結構化積木與個人顯示設定
- 新增 `BlockEditor`：支援標題、文字、重點提醒、條列四種積木，新增／移除／上下排序，儲存於 `content_items.blocks`；內容卡片顯示積木預覽。
- 卡片密度設定 2x2／3x3／4x4／5x5 已實際套用到 dashboard 統計卡及內容卡，並有平板／手機響應式覆寫。
- 全域字級透過 CSS `--font-scale` 變數縮放所有字體規則，偏好仍存於 `user_preferences`。
- Commits：`2742e3d`、`33f1316`、`93ec54c`、`5770ba2`、`7a190c7`、`0a1d9bb`。
- 驗收：GitHub 更新成功；尚未取得 npm build 成功結果。

### 2026-12-21｜操作紀錄回溯
- 新增並套用 Migration `006_audit_primary_keys`：user_preferences audit target_id 改用 user_id，role_permissions 使用 role:module，避免複合主鍵資料寫入 unknown。
- 前端操作紀錄新增回溯：content_items／supervisor_announcements 可回復 insert、update、delete；user_preferences 僅允許本人回復自己的異動。回溯透過使用者 JWT 執行，資料庫 trigger 會留下新的異動紀錄。
- GitHub commits：`58b1f0b`、`3e90538`、`1765f2c`、`20246b1`。
- 驗收：Migration 006 成功；回溯程式碼已寫入；尚未以真實主管帳號端到端測試。

### 2026-12-21｜私有附件 Storage 與多附件功能
- 新增並套用 Migration `005_storage_access_policies`：`knowledge-attachments` bucket 的 Storage RLS policies，active user 可讀，director／manager 可上傳、更新、刪除。
- 新增並部署 `setup-attachment-storage` Edge Function（ACTIVE，verify_jwt=true），使用 service-role 僅在已登入 active director／manager 呼叫時建立 private bucket；允許圖片、PDF、Office、TXT、CSV，單檔 10 MB，拒絕 MP3／MP4。
- 前端新增主管設定頁的一次性初始化按鈕；新增／編輯內容與主管公告可多檔上傳，卡片以 5 分鐘 signed URL 開啟附件，刪除內容後清除附件物件。
- GitHub commits：`778c871`、`cb33f1a`、`2298146`、`d677ac0`、`bdb5fad`、`c585342`、`77ebf16`、`615e99d`、`609546f`。
- 驗收：Migration 005 成功；Edge Function ACTIVE 且 JWT required；Security Advisor 無 security issue。尚未建立 bucket（需首位 director／manager 登入後按設定頁初始化），尚未實際上傳／下載測試。Function v2 亦會在 bucket 已存在時重新套用 private、MIME 與大小限制，避免沿用不安全設定。

### 2026-12-21｜收藏與全域篩選
- 修改 `src/App.tsx`：串接 `user_bookmarks`，新增個人收藏、取消收藏與我的收藏頁；新增部門／狀態／類型／日期篩選及擴充搜尋欄位。
- 修改 `src/styles.css`：新增收藏按鈕與篩選控制項的響應式樣式。
- Commits：`56bb1c2`、`bc88c4b`、`3cb68ab`、`9c643b4`、`da81156`、`58dcc39`、`91945e2`。
- 驗收：GitHub 寫入成功；尚未執行 production build，需待 CI workflow_dispatch。

### 2026-12-21｜前端 Build 首次通過
- CI 第一輪修正 ContentList props type signature；第二輪補上 src/vite-env.d.ts（Vite client types）。
- GitHub Actions run 50812917825 對 commit 48348f6ca86093dbfd6c1438de2213bc86a77a4d 執行成功：npm install、tsc --noEmit、vite build 均成功。
- 這是程式編譯／打包驗收，不代表 Auth、RLS、Storage 或瀏覽器端端到端測試已完成。

### 2026-12-21｜登入初始化與帳號狀態修正
- 修正首次登入流程：沒有 profile 的已驗證 `flighte001@gmail.com` 保留 Auth session 並顯示一次性 bootstrap；其他無 profile 帳號登出；disabled profile 登出。
- 修正管理者修改／停用自己的帳號後的前端狀態：自我停用登出，自我職務修改重新載入 profile 並返回總覽，避免以舊角色繼續顯示管理功能。
- Commits：`2dc6f59`、`cd62c6c`、`cdbf265`、`12d662b`。

### 2026-12-21｜前端程式修正與欄位補強
- 修改 `src/App.tsx`：修復字面換行、修正設定頁 JSX、統一主管公告列表資料形狀、加入新人教學步驟代碼／排序及 SOP version/effective_date/stage 欄位，並擴充搜尋欄位。
- 修改 `package.json`：build script 改為 `tsc --noEmit && vite build`。
- 修改 `.github/workflows/ci.yml`：加入手動 workflow_dispatch。
- Commits：`22b6202b611535df97e40147f3fb0fd95b5ea790`、`99b1ac7cd6044fcd28db78a5f52a97b8b375e25f`、`27871f02e1143b3a6113914676374d0c613347e8`、`822b25ee539c44599dce7670bc6bae6b91f224f1`、`6c98b773c1dbbd23b36df47c444a5d24827cb57c`。
- 驗收：GitHub 檔案更新成功；未能在本執行環境 clone GitHub（DNS/network unavailable）；GitHub Actions 尚無新 run，因此 TypeScript／Vite build 仍未驗收。

### 2026-12-21｜React + Vite 前端第一版
- 建立 React + Vite 前端骨架與登入、控制台、三大內容模組、主管區、個人偏好、帳號管理、操作紀錄 UI。
- 建立 README 與 CI workflow。
- 主管公告新增／編輯／刪除已接入 Supabase table；公告欄位含日期、會議日期、決議摘要及外部參考連結。

### 2026-12-21｜Supabase 後端基礎
- Migrations：001_init、002_policies、003_foreign_key_indexes、004_account_audit_dedup。
- Edge Functions：manage-users、bootstrap-first-director。
- 目前已建立 schema 與後端流程，但尚未有 Auth 測試使用者及端到端權限測試。

## 下一步（直接執行順序）

1. 繼續檢查並修正前端完整程式碼，確保所有 JSX／TypeScript 與 Supabase table 欄位一致。
2. 取得可重現的 production build 成功結果；若 GitHub Actions 未自動觸發，需由使用者在 Actions 執行 workflow_dispatch，或改用可執行 CI 的部署方式。
3. 完成積木式內容編輯器與附件端到端測試（附件上傳程式已接入；bucket 需首位主管登入後初始化並測試；維持不支援 MP3／MP4 上傳）。
4. 建立並驗證工作 Email Auth 使用者，執行一次性首位 director bootstrap。
5. 建立測試角色，執行登入、RLS、主管區隔離、帳號停用／恢復及 audit log 驗收。
6. 設定 Cloudflare Pages：連接工作 GitHub repo，Production branch main，Build command `npm run build`，Output directory `dist`，設定 `VITE_SUPABASE_URL` 與 `VITE_SUPABASE_ANON_KEY`。
7. 部署後進行瀏覽器端端到端測試；驗收通過才建立 decisions snapshot 與 Git Tag。

## 接手 AI 必讀
`README.md` → `docs/SPEC.md` → `docs/HANDOFF_RULES.md` → `docs/CHANGELOG_LOG.md` → 本文件及本次工作相關程式／migration。
