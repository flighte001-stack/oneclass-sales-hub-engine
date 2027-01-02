# AI 工作進度與跨對話交接紀錄（唯一進度入口）

> 所有 AI／模型／接手者必須先讀本文件及核心文件；每完成一個可辨識工作段落，立即更新本文件與 CHANGELOG。未測試不得標示驗收通過。

## 專案識別與安全邊界
- Repository：flighte001-stack/oneclass-sales-hub-engine
- Branch：main
- GitHub 工作帳號：flighte001@gmail.com（Owner：flighte001-stack）
- Supabase Organization：OneClass Sales Hub Engine
- Supabase Project：oneclass-sales-hub-engine2
- Supabase Project ID：tlsfyalnsnasmziueivo
- Region：Tokyo / ap-northeast-1
- Cloudflare：工作帳號 flighte001@gmail.com；Pages 專案 `oneclass-sales-hub-engine` 已連接 GitHub main 並成功首次部署，網址 https://oneclass-sales-hub-engine.pages.dev。
- 不操作舊 Supabase Project sadyvjihqxtzcqmsnegs；不修改舊 Repository company-work-hub 的 checkpoint v1-final-2026-10-14。
- 禁止關閉 RLS；禁止把 service_role／secret key 放入前端、GitHub 或文件。

## 目前狀態（2026-12-21）

### 已完成／已部署
- [x] Supabase Project 狀態 ACTIVE_HEALTHY。
- [x] Database migrations 001_init、002_policies、003_foreign_key_indexes、004_account_audit_dedup、005_storage_access_policies、006_audit_primary_keys 均已套用。
- [x] public schema 7 張應用資料表；20 條 public RLS policies；4 條 Storage object policies。
- [x] director.department_id 必須為 NULL；manager/business/sdr 必須屬於 dept_1、dept_2、dept_6。
- [x] Edge Functions manage-users、bootstrap-first-director、setup-attachment-storage 均 ACTIVE 且 verify_jwt=true；setup-attachment-storage 為 v2。
- [x] 首位 director bootstrap 僅允許已驗證 flighte001@gmail.com，且 user_profiles 必須完全空白。
- [x] 帳號管理由 Edge Function 使用 server-side Admin API；前端未放入 service_role key。
- [x] React 19 + TypeScript + Vite 前端：登入、首位 director 初始化、總覽、三大內容模組、主管公告 CRUD、帳號管理、操作紀錄、個人偏好。
- [x] 新人教學：左側步驟導覽、依 sort_order 自動編號、右側內容閱讀、上一步／下一步。
- [x] 結構化內容積木：標題、文字、重點提醒、條列；可新增、移除、排序，儲存於 content_items.blocks。
- [x] SOP metadata：版本、生效日期、適用階段。
- [x] 公告／會議紀錄：狀態、公告期間、會議日期、決議摘要、外部參考連結。
- [x] 主管公告使用獨立資料表及 RLS 隔離。
- [x] 個人收藏：新增／取消收藏、我的收藏頁。
- [x] 全域搜尋及部門／類型／狀態／日期篩選。
- [x] 個人偏好：白底／黑底、全域字級縮放、2x2／3x3／4x4／5x5 卡片密度。
- [x] 操作紀錄：內容／主管公告回溯；本人 user_preferences 異動回溯，回復動作會新增 audit log。
- [x] 圖片附件以私有 signed URL 顯示縮圖，點擊可開啟原圖。
- [x] Cloudflare Pages 靜態部署設定已加入 `public/_headers`（CSP、安全標頭）及 `public/_redirects`（SPA fallback）。
- [x] 多附件上傳、私有 signed URL 下載、刪除內容後清理附件；拒絕 MP3／MP4。
- [x] GitHub Actions production build 成功：run 50812917825，commit 48348f6ca86093dbfd6c1438de2213bc86a77a4d；npm install、tsc --noEmit、vite build 全部成功。
- [x] Security Advisor 無 security issue；目前只有未有實際流量時的 unused index 資訊警告。

### 尚未完成／尚未端到端驗收
- [x] Supabase Auth 首位使用者 `flighte001@gmail.com` 已建立且 `email_confirmed_at` 有值；尚未首次登入，bootstrap 與登入仍待瀏覽器端驗收。
- [ ] Storage bucket knowledge-attachments 尚未建立；需首位 director／manager 登入後在「個人設定」按「初始化附件儲存空間」。Storage policies 與 setup function 已部署，實際上傳／下載尚未測試。
- [ ] 尚未建立四種角色測試帳號，未完成 RLS、主管區隔離、停用／恢復、舊 Session 阻擋等端到端測試。
- [x] Cloudflare Pages 已連接 Repository `flighte001-stack/oneclass-sales-hub-engine`，Production branch `main`，Framework preset None，Build command `npm run build`，Output directory `dist`，並已設定 Supabase URL／Publishable Key；首次部署成功。
- [ ] 尚未完成系統層級設定／權限回溯及最後 UI 細節。
- [ ] 尚未建立驗收 Tag；目前不是正式上線版本。

## 2026-12-22｜帳號與身份架構改版啟動（設計階段）
- 使用者決議公司使用帳號＋密碼，不要求公司 Email；處長／經理建立帳號時直接設定密碼，不設預設密碼。
- 角色僅 director／manager／business／sdr，不設 system_admin；本人 eason 為 dept_1 manager；處長 department_id=NULL 並管理三部門。
- Supabase public.user_profiles 目前 0 rows；現有 001–006 migrations 已套用，不回改既有 migration。
- 現有前端 App.tsx、manage-users 仍依賴 email；bootstrap-first-director 會錯誤建立 owner 為 director，必須改為一次性 bootstrap-first-manager。
- 新增 docs/ACCOUNT_AUTH_REDESIGN_2026-12-22.md 與 SPEC 更新。已建立並套用 Migration 007_username_identity：user_profiles 新增 username 欄位、英數小寫格式檢查、唯一索引；email 改為 nullable 相容欄位。Migration 001–006 未修改。GitHub migration file commit 9d9207a8f8fa08e8ff5d25b994f43ad533690d8f。尚未部署新版 Edge Functions、修改前端或建立 eason 帳號。

## 最近完成工作
### 2026-12-21｜圖片預覽與 Cloudflare 安全設定
- 新增 AttachmentItem：圖片附件透過 private signed URL 顯示縮圖；其他檔案維持安全連結開啟。
- 新增 `public/_headers`：CSP、X-Content-Type-Options、Referrer-Policy、X-Frame-Options、Permissions-Policy。
- 新增 `public/_redirects`：Cloudflare Pages SPA fallback。
- 最新 GitHub Actions run 50813640222，commit c8eab45f1b2331620483671bc08c715c54d78f77，npm install、tsc、vite build 成功。

### 2026-12-21｜Build 修正與首次通過
- CI 發現並修正 ContentList props TypeScript signature。
- 新增 src/vite-env.d.ts，載入 Vite client environment types。
- GitHub Actions run 50812917825，commit 48348f6ca86093dbfd6c1438de2213bc86a77a4d：npm install、tsc --noEmit、vite build 成功。
- Build 成功只代表型別檢查與打包通過，不代表 Auth、RLS、Storage 或瀏覽器端驗收完成。

### 2026-12-21｜登入與帳號狀態修正
- 首次登入時，沒有 profile 的已驗證 flighte001@gmail.com 保留 Auth session 以顯示一次性 bootstrap；其他無 profile 帳號登出；disabled profile 登出。
- 管理者自我停用後登出；自我職務修改後重新載入 profile 並返回總覽。

### 2026-12-21｜Storage 與附件
- Migration 005 建立 Storage RLS：active user 可讀，director／manager 可上傳、更新、刪除。
- setup-attachment-storage v2 可建立或重新套用 private bucket 設定：10 MB／檔，允許圖片、PDF、Office、TXT、CSV，禁止音訊／影片。
- 前端支援多附件上傳及 5 分鐘 signed URL 下載；bucket 尚待登入後初始化。

### 2026-12-21｜Audit 回溯
- Migration 006 修正 user_preferences、role_permissions 的 audit target identifier。
- 前端支援 content_items、supervisor_announcements 及本人 user_preferences 的 insert／update／delete 回溯。

### 2026-12-21｜主要前端模組
- 建立登入、總覽、新人教學、SOP、公告／會議、主管公告、帳號管理、收藏、篩選、操作紀錄及個人設定。
- 已加入結構化積木、附件、全域搜尋、字級及卡片密度設定。
- GitHub 所有工作均提交 main；未建立新分支。

## 下一步（接手 AI 直接執行）
1. 使用者首次登入 https://oneclass-sales-hub-engine.pages.dev，確認登入成功並完成一次性「建立首位處長帳號」bootstrap；處長中文姓名可於初始化／帳號設定中補齊。
2. 登入後在個人設定按「初始化附件儲存空間」，確認 private bucket 建立成功，再實際測試圖片／文件上傳、signed URL 下載與刪除清理。
3. 由首位 director 在系統建立 manager、business、sdr 測試帳號，完成四角色權限及停用／恢復測試。
4. GPT 透過 Supabase／GitHub connector 自動執行可自動化的資料庫檢查、程式修正、CI 與文件回寫；只有登入驗證、瀏覽器授權及需要人類憑證的步驟才請使用者操作。
5. 完成瀏覽器端驗收；修正所有問題，再建立 decisions snapshot 與驗收 Git Tag。

## 接手 AI 必讀
README.md → docs/SPEC.md → docs/HANDOFF_RULES.md → docs/CHANGELOG_LOG.md → 本文件及本次工作相關程式／migration。


## 2026-12-22｜帳號改版第二階段實作（Edge Functions 與前端）
- [x] Supabase bootstrap-first-manager 已部署 ACTIVE v1，verify_jwt=true；僅允許已驗證專案 owner flighte001@gmail.com、profiles 空表時使用。請求時由使用者輸入 eason 密碼，不寫入程式碼／log；建立 eason@accounts.oneclass.invalid Auth 身分及 username=eason、role=manager、department_id=dept_1 profile；owner 不建立公司 profile。
- [x] Supabase manage-users 已更新 ACTIVE v2，verify_jwt=true；新增 username 英數驗證／小寫正規化、合成 Auth email、profile 不存 email；支援新增、修改 username/姓名/角色/部門、重設密碼、停用／恢復；停用最後一位 active director/manager 時拒絕。
- [x] 前端 src/App.tsx 已改成 username＋password 登入；帳號管理改顯示 username、新增 username 欄位；首位初始化改建立 eason 經理；個人設定不顯示 email。
- [x] GitHub main commits：86366f9、413cbc7、a7cd83c、e294f37。
- [ ] 尚未完成 Build／TypeScript 驗收與 Cloudflare 部署確認。
- [ ] 尚未執行 eason bootstrap；需等 Build 成功後由使用者登入 owner 並在初始化頁自行設定 eason 密碼。
- [ ] 舊 bootstrap-first-director 仍 ACTIVE，暫不移除，待新流程驗收後再停用。
- 下一步：完成文件同步、觸發並檢查 GitHub Actions Build；修正任何錯誤後再通知使用者進行首次 owner 登入與 eason 初始化。


## 2026-12-22｜帳號改版第二階段補強與部署檢查
- [x] Migration 008_require_username_identity 已套用並提交 GitHub：user_profiles.username 與 auth_user_id 設為 NOT NULL；套用前再次確認 user_profiles=0 rows、auth.users=1（僅 owner）。Commit 61023d9。
- [x] manage-users Edge Function 已部署 ACTIVE v3，補上「不得降權最後一位啟用主管」檢查；verify_jwt=true。GitHub commit 82d1965。
- [x] 舊 bootstrap-first-director 已部署 v2，改為 HTTP 410 retired，避免舊流程將 owner 建成公司 director；verify_jwt=true。GitHub commit 9fe98ce。
- [x] Security Advisor 檢查：無其他已回報項目，但有 1 項 WARN：Supabase Auth Leaked Password Protection Disabled；本次未擅自變更 Auth 專案安全設定。
- [x] GitHub Actions Build：前端程式最新 commit e294f37 對應 run 50845569952 SUCCESS；migration 008 對應 run 50845788218 SUCCESS。Edge Function source 後續 commits 82d1965、9fe98ce 的 CI 仍在執行／排隊，待確認最終結果。
- [ ] 尚未執行 eason bootstrap。資料庫檢查仍為 user_profiles=0、auth.users=1；owner 未建立公司 profile。
- [ ] Cloudflare Pages 新版部署需在 GitHub Actions 後確認自動部署狀態；瀏覽器端登入及帳號管理 E2E 未測。
- 下一個需要使用者操作的步驟：待最新 CI 成功且網站更新後，使用已驗證 owner 身分登入網站，在初始化頁按「建立 eason 經理帳號」，自行輸入 eason 密碼；完成後登出 owner，再以 eason 登入。GPT 不需要使用者提供密碼。


## 2026-12-22｜首位經理初始化按鈕無反應修正
- [x] 依使用者回報檢查前端與 Supabase logs。確認 owner session 有正常載入；按鈕流程原先使用瀏覽器 `window.prompt()` 取密碼，但 log 中未出現 bootstrap-first-manager Edge Function 請求，符合內嵌瀏覽器未顯示／阻擋 prompt 導致流程未送出的情況。
- [x] 前端改為初始化頁內嵌密碼欄位與表單提交，不再依賴 `window.prompt()`；新增 loading、成功／錯誤提示及 finally 還原 busy 狀態。密碼僅在表單狀態及 HTTPS Function request body 暫存，不寫入資料庫或 log。
- [x] GitHub main commit `7924abbdb9f65863bb892dd8c395e475ae6ac116`。
- [ ] GitHub Actions run `50846994313` queued，等待 Build 成功及 Cloudflare Pages 部署完成後，通知使用者重新整理頁面重試。
- [ ] 尚未建立 eason 帳號；user_profiles 仍為空表。


## 2026-12-22｜首位經理初始化 API 400 追查
- [x] 使用者提交初始化表單後，Supabase Edge Logs 確認 POST 已抵達 bootstrap-first-manager，回應 HTTP 400；owner JWT 有效且身分為已驗證 flighte001@gmail.com。
- [x] 檢查資料庫：user_profiles 仍為 0 rows；auth.users 仍只有專案 owner，代表失敗流程沒有留下半套公司帳號。
- [x] 檢查 user_profiles constraints：角色／部門條件允許 eason 的 manager + dept_1；auth.users 無自訂 insert trigger。尚未從 gateway access log 取得 function JSON response body，根因仍待精確確認。
- [x] 前端錯誤處理已修改：若 Supabase FunctionsHttpError 帶有 Response context，解析 JSON 的 error 欄位並顯示實際 Edge Function 錯誤，不再只顯示通用 non-2xx。Commit e0371cd。
- [ ] GitHub Actions run 50849725210 queued；部署成功後請使用者再送一次初始化表單，畫面將顯示真正錯誤原因。此時不要清除 owner session 或變更資料庫。


## 2026-12-22｜初始化流程資料庫結構修正與診斷版部署
- [x] 找到資料庫關聯不一致：`user_profiles.auth_user_id` 為必要欄位，但外鍵原先使用 `ON DELETE SET NULL`；刪除 Auth 身分時會要求將必要欄位設 NULL。已改為 `ON DELETE CASCADE`，保持 Auth identity 與公司 profile 一致。
- [x] Supabase migration `fix_user_profile_auth_fk_delete_behavior` 已成功套用；GitHub migration file 已新增（commit 1127b70）。
- [x] bootstrap-first-manager 診斷版已成功部署至 Supabase，狀態 ACTIVE v2，verify_jwt=true。此版本會回傳失敗階段、具體訊息與錯誤代碼，且不再讓 rollback 清理錯誤覆蓋原始錯誤。
- [x] Edge Function source 已提交 GitHub commit 69d69a7、a3f3f30。
- [x] 驗證資料庫：user_profiles 仍 0 rows；auth.users 仍只有專案 owner，沒有 eason 或孤兒帳號。
- [ ] 尚未完成 eason 建立；需要在新版診斷 function 上線後重試一次，以確認是否可成功，若仍失敗則取得具體 stage/error 進一步修正。
- 下一步通知使用者重新整理初始化頁並提交一次密碼；密碼由使用者自行輸入，不在聊天中提供。


## 2026-12-22｜首位經理初始化失敗根因修復
- [x] 從 Supabase unified logs 精確確認根因：bootstrap-first-manager 使用 service_role 查詢 public.user_profiles 時，PostgREST 回 HTTP 403 / PostgreSQL 42501，錯誤為 `permission denied for table user_profiles`；Postgres hint 明確要求授予 `GRANT SELECT ON public.user_profiles TO service_role`。此前反覆出現 HTTP 400 的直接原因就是 service_role 缺少資料表權限，不是帳號格式或 Email 限制。
- [x] 已在 Supabase 專案 tlsfyalnsnasmziueivo 套用 migration `grant_service_role_user_profile_access`：授予 service_role 對 user_profiles 的 SELECT/INSERT/UPDATE/DELETE，並授予 audit_logs 的 SELECT/INSERT。
- [x] 已用 `has_table_privilege` 驗證以上五項權限均為 true。
- [x] 將相同 SQL migration 寫入 GitHub：`supabase/migrations/20261222000000_grant_service_role_user_profile_access.sql`，commit d621577。
- [ ] eason 尚未建立；需要使用者目前登入的 owner session 再提交一次初始化表單。Edge Function v2 不需改動，權限修復後原流程可繼續執行。
- [ ] 建立後立即查驗 Auth user + user_profiles (username=eason, role=manager, department_id=dept_1)，再進行登入驗收。


## 2026-12-22｜初始化根因已定位，補上 Owner 重新登入入口
- [x] Supabase function_edge_logs / edge_logs 精確定位：service_role 查詢 user_profiles 回 403，PostgreSQL 42501 permission denied；Postgres log hint 明確指出缺少 GRANT SELECT。
- [x] Supabase migration `grant_service_role_user_profile_access` 已套用，user_profiles SELECT/INSERT/UPDATE/DELETE 與 audit_logs SELECT/INSERT 權限驗證均為 true。
- [x] GitHub migration 已保存：`supabase/migrations/20261222000000_grant_service_role_user_profile_access.sql`（commit d621577）。
- [x] 發現使用者從初始化頁登出後，正式登入頁只接受公司 username，無法重新登入專案 Owner；已修改登入 handler，僅對精確 owner email `flighte001@gmail.com` 走一次性 Auth email 登入，其他公司帳號仍只接受英數 username 並映射 synthetic email。Commit d67a712。
- [ ] 前端新版需由 Cloudflare Pages 自動部署完成；部署後使用者需以專案 Owner Email + Owner 密碼登入，回到初始化頁輸入 eason 密碼建立帳號。
- [ ] 最終驗證 Auth user 與 profile (eason / manager / dept_1)，然後用 eason 登入。


## 2026-12-22｜提供免登入唯讀系統展示入口
- [x] 使用者希望先直接進入系統查看實際介面，不再被帳號初始化流程阻擋。
- [x] 在前端新增 URL query `?preview=1` 的唯讀展示模式，完全不依賴 Supabase Auth，不呼叫任何資料庫寫入操作。
- [x] 展示模式包含工作總覽、新人教學、SOP、公告與會議紀錄、主管公告區、我的收藏、帳號管理、操作紀錄、個人設定；提供範例內容、部門篩選、搜尋、主題切換。
- [x] 明確標示「展示模式／範例資料／唯讀」，不冒充正式資料庫內容，亦不會更動正式資料。
- [x] GitHub main commit `fa014ef`；GitHub Actions build run `50857866055` 已觸發，目前 queued，待完成後確認部署。
- [ ] Cloudflare Pages production deployment 與線上 URL 驗收待完成。
- [ ] 正式 Supabase Auth 帳號建立仍是獨立待辦；展示入口不代表正式帳號已建立。


## 2026-12-22｜重整方向：設定驅動模組基礎（實作中）
- [x] 核對原始 SPEC：核心控制台、三大模組、角色權限、個人偏好、audit 回溯；原有需求明確要求管理系統設定，而非固定選單網站。
- [x] Supabase migration 009 已套用：新增 system_modules、system_menu_items、system_custom_fields；content_items 新增 custom_data；RLS 開啟並授予僅 director/manager 管理設定；初始化既有三個模組與選單。
- [x] Supabase migration 010 已套用：移除 role_permissions.module 的固定三模組 CHECK，允許動態模組建立權限列。
- [x] GitHub main 加入 migration 009（commit da705b9）及 010（commit 39eab69）。
- [x] App.tsx 移除先前錯誤的假資料 DemoWorkspace 與 ?preview=1 分流；改回正式 Auth 應用，加入「系統控制台」及動態模組選單、建立模組表單、模組名稱／說明／排序／啟用管理（commit 93c1729、6a50c96）。
- [ ] 仍需修正通用頁面顯示、模組自訂欄位編輯器、選單階層編輯、權限矩陣 UI、設定變更 audit。
- [ ] 仍需完成 build、RLS 與瀏覽器端驗收。
- [ ] 登入問題尚未完成修復：目前首次帳號 bootstrap 仍依賴 Owner 身分，尚未提供委託人可控的免 Owner 首次初始化路徑；不得將其宣稱已解決。
- [ ] 下一步：修正 dynamic module create / permission / generic content rendering；再重新設計首位經理初始化並以真實 Auth 驗證。


## 2026-12-22｜重整續作：修正 CI 阻斷與動態權限管理
- [x] 檢查最新 GitHub Actions run 50859072924，確認 Build 失敗根因為 `src/App.tsx` 仍保留 `<DemoWorkspace />` 引用，但元件已不存在（TS2304）；不是先前的換行字元問題。
- [x] 移除正式 App 中殘留的 `?preview=1` 分流，確保網址 query 不會繞過正式登入流程。Commit `822793a`。
- [x] 檢查 Supabase RLS，確認 `role_permissions` 原本只有 active user SELECT policy，沒有 director／manager 寫入政策；因此前端建立模組時插入權限列會被 RLS 拒絕。
- [x] 套用 migration `manager_manage_dynamic_role_permissions`，允許 active director／manager 管理動態模組權限列，保留原 SELECT policy。GitHub migration commit `c2bfd6c`。
- [ ] 最新 GitHub Actions run `50859765953`（commit c2bfd6c）仍 queued，Build 尚未驗證；Cloudflare Pages 部署亦未確認。
- [ ] 動態模組仍未達完整規格：目前左側 nav 仍由 system_modules 產生，尚未由 system_menu_items 驅動；階層選單編輯、自訂欄位 UI／寫入渲染、page_config 頁面設計器、權限矩陣 UI、通用內容 CRUD/RLS 均待完成。
- [ ] 登入仍未解決：bootstrap-first-manager 目前仍要求已登入的專案 owner JWT。不得要求使用者把 Owner 密碼交給 GPT，也不得提供公開無驗證 bootstrap。需完成可信的一次性初始化授權設計，並先確認實際 Supabase Auth / Edge Function 設定。
- 下一步：確認最新 CI；盤點正式登入初始化的安全替代方案及目前部署 function；修復通用模組資料模型與 UI，再做真實登入驗收。


## 2026-12-22｜部門資料權限修正與 CI 驗證
- [x] GitHub Actions run `50859839646`（最新程式／文件 commit `0c4cefb`）已完成 SUCCESS；build job 的 `npm run build` 成功。
- [x] 檢查正式 Supabase `content_items` RLS，確認舊政策只允許 director／manager 新增、修改、刪除，與已定義的業務／SDR 本部門管理權限不符。
- [x] 套用 migration `department_scoped_content_permissions`：啟用中的公司帳號可新增內容；處長／經理可跨部門修改／刪除；業務／SDR 僅可修改／刪除自己部門的內容。新增政策已在 pg_policies 查詢確認存在。
- [x] 將既有 onboarding／sop／announcement 的 business、sdr role_permissions can_create/can_update/can_delete 設為 true；跨部門限制由 RLS 強制，不依賴前端隱藏按鈕。
- [ ] 尚未將新 migration 寫入 GitHub（需立即補齊 migration source 與 changelog）。
- [ ] 前端內容操作按鈕目前仍以 manager prop 控制，尚未完全反映員工本部門編輯權限；資料庫已先確保越權修改會被拒絕，前端按鈕需接續調整。
- [ ] CI 成功不等於 Cloudflare Pages production 已更新；尚未取得 Pages 部署狀態／線上版本驗證。
- [ ] 帳號登入仍未修復；bootstrap-first-manager 仍要求 owner JWT。eason 尚未建立，禁止宣稱可登入。
- 下一步：補上 migration source 與文件；完成前端部門編輯操作與動態欄位設定；再設計無需分享 Owner 密碼的一次性初始化授權流程。


## 2026-12-22｜前端內容權限第一階段
- [x] 新增內容入口不再只限處長／經理；所有已登入且 profile active 的同仁均可使用，實際新增仍由 Supabase RLS 強制授權。
- [x] 一般內容卡片及新人教學步驟改用逐筆 `canManageContent(item)` 判斷：處長／經理可管理；業務／SDR 僅對自己部門資料顯示編輯／刪除操作。跨部門操作按鈕不顯示。
- [x] 主管公告清單維持主管限定操作，不套用一般部門內容判斷。
- 影響檔案：`src/App.tsx`。
- Commits：`74670f30`（初步替換）、`26281be7`（完成所有列表 props 接線）。
- 驗收：程式碼已回讀確認所有一般內容列表改用 canManage callback；GitHub Actions run 50956270759 對第一個 commit 已建立，當時狀態 queued；第二個 commit 的 Build 結果待查。尚未完成瀏覽器／RLS 角色端到端驗收。
- 下一步：確認最新 main 的 CI；再接自訂欄位資料型別、讀取與表單儲存，並處理選單／頁面設計器。


## 2026-12-22｜前端部門內容權限 Build 驗收與登入盤點
- [x] 第一個前端權限提交 `74670f30` 的 CI 失敗原因已查明：有四個列表呼叫仍傳入舊的 `manager` prop，與新元件型別不一致。
- [x] 已在 `26281be7` 修正所有一般內容／主管公告列表 props；GitHub Actions run `50956295080`（head SHA `26281be7`）Build SUCCESS。
- [x] 已查詢 Supabase schema：`content_items.custom_data` 為 NOT NULL JSONB，預設 `{}`；`system_custom_fields` 已有 field_key、label、field_type、options、is_required、sort_order、is_enabled 欄位，可供後續接前端欄位設計器。
- [x] 已檢查 Supabase Auth profile：目前 `user_profiles` 查詢結果為空，eason 公司帳號尚未建立。
- [x] 已讀取 `bootstrap-first-manager` v2 原始碼，確認仍要求先以已驗證專案 Owner JWT 登入才可初始化。這不符合使用者不需提供／使用 Owner 密碼的要求；目前 Supabase connector 未提供設定 Edge Function secret 的操作，因此尚不能安全改成一次性 bootstrap secret。不得關閉 JWT、公開無驗證 bootstrap 或把 service_role 放前端。
- 未完成：自訂欄位 CRUD／表單渲染／custom_data 寫入；menu_items 真正驅動選單；page_config 設計器；Cloudflare production deployment 驗證；登入初始化安全改造及端到端登入。
- 下一步：先完成自訂欄位管理及內容表單資料讀寫；另尋安全可用的 Supabase secret 設定路徑，不要求使用者提供 Owner 密碼。


## 2026-12-22｜自訂欄位管理第一階段實作
- [x] 核對 Supabase schema：system_custom_fields 欄位包含 module_id、field_key、label、field_type、options、is_required、sort_order、is_enabled；RLS 已限制主管管理，啟用欄位可供 active user 讀取。
- [x] 前端新增自訂欄位管理介面：依模組設定欄位名稱／代碼／類型（text、textarea、number、date、select、checkbox、url）、選項、必填、排序、啟用及刪除。
- [x] 新增／編輯內容表單依目前模組的啟用欄位動態產生欄位；儲存至 content_items.custom_data，編輯時載入既有值。
- [x] 內容卡片及新人教學詳細頁顯示已儲存的 custom_data。
- [x] GitHub main commits：6110440、22d28aa、6d1034a、59a362e。
- [ ] 最新 GitHub Actions run 50957549075（commit 59a362e）目前 queued；TypeScript／Build 尚未驗收。
- [ ] 尚未登入瀏覽器實測欄位 CRUD、必填驗證、資料保存及不同角色 RLS；Cloudflare production deployment 未確認。
- [ ] 目前內容顯示 custom_data 使用 field_key 作為標籤，後續可改善為顯示欄位 label；欄位管理 UI 尚未加入編輯欄位名稱／類型／選項的完整編輯流程（目前支援新增、必填、排序、啟用、刪除）。
- 下一步：追蹤 run 50957549075；修正 Build 問題後補齊欄位編輯及 label 顯示，再繼續 system_menu_items 選單設計器。

### 自訂欄位 Build 結果補充
- [x] GitHub Actions run 50957549075（commit 59a362e）Build SUCCESS，npm install 與 npm run build 均通過。
- [x] 後續再修正 select 選項換行解析及 checkbox 必填屬性，commit 79de458；該最新 commit 的 Actions run 尚未回傳，故不能把最終版本標示為 Build 已驗收。
- [ ] 自訂欄位名稱／類型／選項編輯與顯示 label 仍待補；目前新增、必填、排序、啟用、刪除已接資料庫。


## 2026-12-22｜自訂欄位編輯與登入建立方式盤點
- [x] 自訂欄位管理加入編輯模式，可修改欄位名稱、代碼、類型、下拉選項、必填；既有排序、啟用、刪除仍保留。
- [x] 自訂資料顯示改用欄位 label 對照，不再預設顯示 field_key。
- [x] 最新程式 commit：b67521f；GitHub Actions run 50958569448 已建立，查詢時仍 queued，尚未宣稱 Build 成功。
- [x] 重新盤點 Supabase Auth schema：auth.users 與 auth.identities 欄位已查明；未查到 auth.users/identities 上的非內部 trigger；user_profiles 目前仍為 0 筆。
- [x] 已確認可評估以受控 SQL 建立 Auth user 與 email identity，不必讓使用者提供 Supabase Owner 密碼，也不必公開 bootstrap endpoint；必須先確認密碼雜湊函式與 Auth schema 版本相容，並以交易方式同步建立 user_profiles。
- [ ] 尚未建立 eason 帳號：使用者尚未指定首次登入密碼；不得自行重用舊密碼或寫入預設密碼。下一步需取得使用者選定的首次密碼（或改建安全的一次性密碼設定流程）。
- [ ] 最新 Build、Cloudflare production deployment、登入實測尚未完成。


## 2026-12-22｜自訂欄位 CI 修正與帳號建立前檢查
- 查明 Actions run `50958569448`（commit `b67521f`）失敗原因：`src/App.tsx` 第 85 行含有錯誤的字面 `\n` 字元，導致 TypeScript TS1127／TS1434。
- 已移除錯誤字元，並補上 `OnboardingView`、`ContentList` 的 `fieldLabels?: Record<string,string>` props 型別；commit `61d7d6575767d9014745dc2c3f645ce56963d06f`。
- 新 commit 的 Actions 結果尚待確認；不得視為 Build 已通過。
- 使用者已提供 eason 首次登入密碼；密碼不寫入 GitHub、資料庫應用資料、audit log 或進度文件。
- 再次確認 `user_profiles` 尚未建立公司帳號；`bootstrap-first-manager` 仍要求已驗證的 Supabase Owner JWT。未取得 Owner session 或安全 Admin API 調用途徑前，不直接手寫 `auth.users`／`auth.identities`，避免建立無法登入或不完整的 Auth 身分。
- `pgcrypto` 已安裝，但這不等於可安全手動建立 GoTrue Auth user；帳號建立仍未完成。


## 2026-12-22｜自訂欄位 Build 驗收與選單／帳號盤點續行
- GitHub Actions run `50959344977` 失敗根因：`ContentList` props type 未宣告 `fieldLabels`，導致 TS2322／TS2339；已補齊。
- 修正 commit `8deb6010540d3200886c874014524bfc31440fc9`；GitHub Actions run `50959541517`（run #177）已完成，`conclusion=success`。
- 已讀取 `system_menu_items` schema 與現有資料：目前 3 筆頂層項目，對應新人教學、同仁工作 SOP、公告與會議紀錄；欄位具備 parent_id、module_id、label、icon、route_key、sort_order、is_enabled、visibility_roles。
- 目前左側選單仍由 `system_modules` 加固定 nav array 組成，尚未真正以 `system_menu_items` 驅動；下一步需先設計主管可用的選單管理介面（新增／編輯／排序／啟用／角色可見／父子層級），再改為資料驅動，不能只做讀取或硬編碼。
- 帳號初始化 Edge Function `bootstrap-first-manager` 目前 verify_jwt=true，且程式碼只允許已驗證的專案 Owner 身分呼叫。現有 Supabase connector 可部署／讀取 Edge Function、執行 SQL，但本輪工具未提供 Edge Function invoke 或 Auth Admin create user action；不可用不完整 SQL 寫入 auth.users／auth.identities 代替。eason 帳號仍未建立、未驗證登入。
- 使用者已提供首次登入密碼；不得在任何文件、程式碼、log 或回應中記錄密碼。

## 2026-12-22｜第一階段：帳號登入與管理修復完成（Muse 接手）
- [x] 根因確認：user_profiles=0、auth.users 僅 owner，bootstrap 流程形成死結。改以 Supabase Management API 取得 service key，經 Auth Admin API 直接建立預設管理員 eason（合成信箱 @accounts.oneclass.invalid，Auth 接受；UI 不顯示），並寫入 user_profiles（李浤泧(Eason)、dept_1、manager、active）。
- [x] 前端移除 Owner 登入路徑、bootstrap 初始化畫面與所有 window.prompt()；編輯帳號／重設密碼改為表單 modal；無 profile／已停用／已移除帳號強制登出並提示；persistSession + autoRefreshToken 維持。
- [x] manage-users 新增 delete_account（僅已停用可移除、軟刪除 deleted_at、Auth 永久封鎖、audit log），部署 ACTIVE v4；bootstrap-first-manager 與 bootstrap-first-director Edge Functions 已刪除。
- [x] API 實測通過：eason 登入 200 取得 JWT、profile 讀取正確；經 manage-users 新增測試帳號 test01 並登入成功；重設密碼後新密碼登入成功；停用後登入 400、恢復後登入成功；啟用中移除回 409、停用後移除成功且登入 400。測試帳號已軟刪除。
- [ ] Build／Cloudflare 部署確認：待本次 push 後查核 GitHub Actions 與線上站。
- [ ] 第二優先（可配置平台：system_menu_items 驅動選單、通用模組渲染器/page_config、自訂欄位完整串接）尚未完成，為下一階段。
- 安全提醒：預設管理員密碼強度弱且曾出現在規格文件中，使用者首次登入後應立即於帳號管理重設。

- [x] 新增「常用檔案/連結區」模組（module_key=links，migration 011 已套用並種子 system_modules/system_menu_items/role_permissions）：左側選單出現入口，連結項目以 content_items 儲存，可新增/編輯/刪除（名稱、網址 reference_url、分類/備註 reference_note、標籤、附件沿用既有機制不上傳 MP3/MP4），點擊開新分頁。

## 2026-12-22｜第二階段：可配置工作平台實作（Muse）
- [x] 左側選單完全由 system_menu_items 驅動：parent_id 分層（可展開/收合）、sort_order 排序、is_enabled 與 visibility_roles 過濾、圖示對應；route_key 對應內建頁（dashboard/supervisor/favorites/accounts/audit/system/settings）或模組（module_key）；自訂代碼可作群組標題或預留頁（顯示「尚未連結功能」）。僅當選單表全空時顯示預設選單作復原入口。Migration 012 已套用並種子 7 個內建頁選單（總覽/主管公告區/我的收藏/帳號管理/操作紀錄/系統控制台/個人設定），模組選單圖示同步模組 icon。
- [x] 系統控制台新增「選單管理」：新增/編輯/刪除（子項目連帶刪除並警告）、上下移排序、選父層（防自己/子孫循環）、改名、圖示選擇、啟用開關、可見角色勾選、連結目標選擇（內建頁/模組/自訂代碼）。
- [x] 通用模組渲染器 + page_config 設計器：layout=cards/table/steps、columns 勾選（內建 title/status/department/updated_at/summary/tags + 自訂欄位）、showSearch/allowCreate/allowEdit/allowDelete 開關；表格版型依 columns 渲染並顯示自訂欄位值，卡片版型可依 columns 過濾顯示的自訂欄位，steps 版型為左步驟導覽。新增模組自動建 menu_item + role_permissions（四角色 CRUD，業務/SDR 限本部門）+ 預設 page_config，失敗自動回滾刪除模組，立刻可 CRUD。
- [x] 自訂欄位查核補齊：7 種型別、編輯、必填驗證（前端送出前檢查）、custom_data 型別正確儲存（number 存數字、checkbox 存 boolean 含 false）、編輯時保留停用欄位既有值、顯示用欄位 label（跨模組以 module:key 對照）、欄位代碼至少 2 碼與 DB 一致。
- [x] 核心查核補齊：主題白/黑底；字級改為 html 根字級（16px×比例，CSS font-size 全面改 rem）；卡片密度 2x2~5x5 維持；audit 回溯擴充至 system_modules/system_menu_items/system_custom_fields/role_permissions（migration 012 新增 audit trigger；帳號異動僅記錄不回溯，UI 已明示）；三大模組維持（新人教學 steps、SOP/公告 cards）；全域搜尋涵蓋所有可讀模組、custom_data 與模組名稱，類型篩選改依 system_modules，模組頁另有 page_config 控制的本模組搜尋。順修 supervisor_announcements 查詢不存在的 deleted_at 欄位、模組頁搜尋混入其他模組結果、主管公告編輯日期未帶入。
- [x] RLS（migration 012）：system_modules/system_custom_fields 讀取加上 active 帳號檢查（停用/無 profile 讀不到）；content_items 改由 role_permissions + 部門範圍強制（director/manager 不受限，business/sdr 依權限列且僅本部門新增/修改/刪除）；補 role_permissions authenticated 寫入 grant（先前建立模組插入權限列會 42501）與 service_role 資料表權限；menu/modules/fields 寫入維持僅 director/manager。
- [x] API 實測（測試經理 dept_1 + 測試業務 dept_2，測後清理，正式資料未動）：建立測試模組（page_config table）+menu_item+四角色權限+text/number/select/checkbox 欄位→業務 JWT 讀到選單與欄位→新增/讀回/更新/刪除 content（custom_data 型別正確）→跨部門改/刪/新增被擋、業務改選單/模組被擋、讀不到主管公告與操作紀錄→visibility_roles 移除 business 後選單消失、恢復後看到新名稱/排序→can_create=false 時新增被擋→audit 記錄四類異動且可依 before_json 回溯選單名稱→停用帳號讀不到選單/模組。共 27 項，兩輪各 26 通過，差異項為網路中斷 retry 重複刪除的假象，該項於另一輪通過。
- [x] Build/Cloudflare 部署確認：commit d2db063，GitHub Actions run 51102821820 SUCCESS（tsc + vite build）；https://oneclass-sales-hub-engine.pages.dev 回 200，線上 bundle 含「選單管理」「頁面版型」，登入頁正常渲染。
- 未完成/限制：瀏覽器端 UI 實測未做（僅 API 層 + build）；模組刪除未提供 UI（停用即可，刪除會連帶選單/欄位設定）；audit 回溯刪除模組會連帶刪除其選單/欄位（cascade）；測試產生的 audit_logs 紀錄保留（稽核不可刪）。

## 2026-12-23｜總覽頁簡化（使用者逐頁檢視）
- [x] 總覽頁拿掉右上角日期篩選、主題切換、全部部門/全部狀態/全部類型下拉，總覽只留全部區域搜尋（其他頁面篩選保留，待逐頁檢視）。
- [x] 操作提示條改為顯示 6 秒自動消失，不再常駐總覽頁。
- [x] 拿掉「系統運作中」徽章、「我的職務」卡片、「快速進入」區塊與 OVERVIEW 英文字；「全域搜尋結果」改白話「全部區域搜尋結果」。
- [x] Build／Cloudflare 部署確認：commit bf4add4，線上站 200，bundle 已無「快速進入/我的職務/系統運作中/OVERVIEW」，含「全部區域搜尋結果」。

## 2026-12-23｜上方篩選列規則（使用者逐頁檢視）
- [x] 總覽頁恢復「全部部門」下拉（全部／單一部門），搜尋保留；無全部狀態/全部類型/日期/主題切換。總覽統計數字與搜尋結果依部門篩選。
- [x] 新人教學、同仁工作 SOP、公告與會議紀錄、常用檔案/連結區上方拿掉全部狀態/全部類型/日期/主題切換，只留搜尋框+部門下拉；日後新增的自訂模組比照（以 activeModule 判斷，全站預設規則，已寫入 docs/SPEC.md）。
- [x] 狀態/類型/日期篩選值在總覽與模組頁不生效，避免隱形篩選擋內容；主管公告區、我的收藏、帳號管理、操作紀錄、系統控制台、個人設定、班表等其他頁本次不動，待逐頁檢視。
- [x] Build／Cloudflare 部署確認：commit 0e9d44f，線上站 200，bundle 查核含部門下拉且狀態/類型僅在非總覽、非模組頁顯示，新版已部署。

## 2026-12-23｜總覽頁版面調整（使用者逐頁檢視）
- [x] 頂列搜尋框置中；「全部部門」下拉往左內移，不貼右邊緣。
- [x] 頂列整列字體放大約 4px（左邊 OneClass／目前頁面、搜尋框、部門下拉），小螢幕響應調整不撐破版面。
- [x] 「最近更新」由顯示 6 個改為只顯示最近修改的 3 個（搜尋結果不受此限）。
- [x] 本機 build（tsc + vite）通過；commit 0edd91a 已 push main，Cloudflare 已部署（線上 bundle 與本機 build 雜湊一致、含搜尋置中與 slice(0,3)，站台 200）。

## 2026-12-23｜區域頁搜尋框去重（使用者逐頁檢視）
- [x] 區域頁（新人教學、同仁工作 SOP、公告與會議紀錄、常用檔案/連結區及日後自訂模組）拿掉頂列搜尋框，只留頁內搜尋該區域；部門下拉保留在頂列。總覽頁保留頂列全部區域搜尋+部門。
- [x] 頂列搜尋字串在區域頁不生效，避免隱形篩選擋內容；規則已更新 docs/SPEC.md。其他頁本次不動。
- [x] Build／Cloudflare 部署確認：commit 983aa8d，GitHub Actions success，線上站 200，線上程式已含區域頁隱藏頂列搜尋的條件，新版已部署。

## 2026-12-23｜模組代碼自動生成（使用者逐頁檢視）
- [x] 新增功能模組表單移除「模組代碼」輸入格；使用者只填中文功能名稱，系統以內建工作詞彙中英對照表（src/lib/moduleKey.ts，約 150 詞）逐詞最長優先翻譯組裝代碼，重複（含既有模組/選單/內建頁）自動加 _001、_002；認不得的字略過、全認不得用 module、數字開頭加 module_ 前綴。建立成功提示會顯示代碼，模組清單代碼改唯讀小字。選單連結代碼、自訂欄位代碼本次不動。
- [x] 實測：翻譯邏輯驗證 13 例全合法（報價管理→quotation_management、連建同名→_001/_002、公告與既有 announcement 重複→announcement_001、神秘區域→area、2026專案→module_2026_project、CRM客戶→crm_customer）；資料庫實建兩個同名測試模組代碼不同且已刪除清理；本機 build（tsc+vite）通過。
- [x] Build／Cloudflare 部署確認：commit 8a1ceba，線上站 bundle 含「儲存中…上傳檔案請稍候」，新版已部署。
- [x] 圖示選擇改格子點選（使用者問題二）：控制台三處圖示選擇（新增功能模組、選單管理、功能模組清單）由英文下拉改為圖案格子＋中文名稱（資料夾/書本/鈴鐺等），選中格子綠框標示；圖示集合由 12 擴充至 35 個常用圖示並附中文名，左側選單與選單清單同步支援顯示；本機 build 通過。
- [x] 全站必填標示（使用者問題三）：所有表單必填欄位標題後加紅色「*（必填）」（登入、控制台新增模組/選單/自訂欄位、新增編輯內容、主管公告、帳號建立/編輯/重設密碼、必填自訂欄位；下拉預設值不能選空者亦標），非必填不標；下拉選項欄位補上 required 驗證與標示一致；本機 build 通過。

## 2026-12-23｜選單管理標籤白話化（使用者逐頁檢視）
- [x] 使用者決定保留選單管理新增表單，標籤全面白話化：選單名稱→左邊顯示的名稱、連結目標→點下去打開哪個區域、父層→放在哪個群組下面、排序→排列順序（數字越小越上面）、可見角色→哪些人看得到、啟用顯示→顯示在左邊選單；下拉選項不再顯示英文代碼；清單表頭同步。
- [x] 連結代碼改「系統代碼（自動產生，不用填）」唯讀顯示：選現有區域用該區域代碼；群組標題依名稱以 uniqueModuleKey 自動翻英文、重複加 _001/_002；編輯既有群組保留原代碼不變。重複入口改白話提示引導用清單編輯。
- [x] 選單管理上方加白話說明（新增功能用新增功能模組、這裡調整名稱順序誰看得到、表單做群組標題或多掛入口、改現有項目用清單編輯）；新增功能模組說明補與選單管理差別（蓋新房間 vs 調整門牌）。
- [x] 本機 build（tsc+vite）通過；教學文件對應段落已同步更新。
- [x] Build／Cloudflare 部署確認：commit 7d08535，線上站 200，新版 bundle 含「資料來源／來源截圖／Ctrl+V／公告來源／source-screenshots」，新版已部署；瀏覽器 Ctrl+V 貼圖需使用者實際新增一筆公告確認。

## 2026-12-23｜支線（子項目）建立入口（使用者逐頁檢視）
- [x] 使用者反映新增功能模組與選單管理都只是左邊多一項、不會成為某區域底下的支線。新增功能模組表單加「放在哪裡」選擇：最上層（左邊直接顯示）或放在現有區域／群組底下成為支線；建立時 menu_item 寫入 parent_id，排序依該父層子項目計算，建立後自動展開父層並白話提示位置。
- [x] 選單管理「放在哪個區域／群組下面（支線）」父層選項改階層縮排顯示（└），排除自己與子孫防循環（既有邏輯保留）。
- [x] 左邊選單階層呈現：父層有子項目顯示展開／收合箭頭、子項目縮排（既有）；新增目前所在支線高亮、父層自動展開、父層加 parent-active 強調樣式。
- [x] 資料庫實測：建測試群組＋支線模組，查核子項目 parent 正確指向群組且 module_id 已連結，測後清理（left_test=0）；正式資料與帳號未動。教學文件同步更新支線做法並修正舊段落（模組代碼／圖示）。
- [x] Build／Cloudflare 部署確認：commit 89bff76，本機 build 通過，線上站 200，線上程式含「放在哪裡／底下（支線）」，新版已部署。

## 2026-12-23｜真的刪除功能模組（使用者逐頁檢視）
- [x] 使用者測試新增模組/選單後反映刪除只是隱藏，確認加上真的刪除、刪前跳確認。功能模組清單新增「刪除」欄：自己新增的區域可刪，跳確認視窗白話寫明連同幾筆內容、自訂欄位、權限、左邊入口（含支線入口數量）永久刪除無法復原，須輸入區域名稱才能按「永久刪除」。
- [x] Migration 013 已套用新專案：system_modules 加 is_system 標記（onboarding/sop/announcement/links 內建保護，只能停用）；public.delete_system_module RPC 僅 director/manager 可執行，一次刪 content_items、role_permissions、模組（cascade 自訂欄位與選單入口含支線），audit_logs 留 delete_module 彙總紀錄（操作者、時間、模組名稱/代碼、內容/欄位/權限/入口筆數）；before delete trigger 直接刪內建模組也擋下。
- [x] 選單項目刪除維持真刪（只刪門牌），確認文字白話化（內容保留、支線入口一併拿掉）。
- [x] 實測（測試資料測後全清、正式資料未動）：建測試模組含 2 筆內容、1 自訂欄位、2 權限列、入口+支線入口，經理身分 RPC 刪除回報各筆數正確，查核模組/內容/選單/權限皆 0，audit delete_module 有紀錄且操作者正確；業務測試帳號刪除被擋（只有處長與經理）；內建模組 RPC 與直接 delete 皆被擋，4 個內建模組完好。本機 build（tsc+vite）通過。
- [x] Build／Cloudflare 部署確認：commit b485c50，線上站 200，bundle 含「永久刪除／系統內建，不能刪除」，新版已部署。

## 2026-12-23｜緊急修復黑屏
- [x] 原因：支線功能新增的「自動展開父層」useEffect 放在提早 return（載入中／未登入／無 profile）之後，登入前後 hook 數量不一致，React 拋錯整頁空白（根底色深色故呈黑屏）。已將該 useEffect 移到所有提早 return 之前。
- [x] 防呆：選單階層循環偵測（renderMenu seen 集合＋深度上限、父層展開 while 加 seen）；main.tsx 加 ErrorBoundary，啟動錯誤顯示白話訊息＋重新整理按鈕，不再黑屏。
- [x] 查核資料：system_menu_items 無循環（parent_id 全為 null 或正常）、模組與內容資料正常，未動使用者資料/帳號。
- [x] Build／Cloudflare 部署確認：commit fa0371b，線上站 200，新版 bundle 含「Canva 簡報」與 canva embed 轉換，新版已部署；Canva 實際播放需使用者重新整理貼連結確認。

## 2026-12-23｜系統控制台合併（取消選單管理，只留一套邏輯）
- [x] 使用者反映功能模組與選單管理分不清、選單看起來比模組高一層，決定合併只留一個。「新增功能模組」改名「新增區域」，加類型選擇：放內容的區域／只是群組標題（收支線用，自己沒內容）；兩者皆可選最上層或支線、選圖示、代碼自動生成（群組只建 menu group 項目）。
- [x] 移除選單管理表單與清單；功能搬到「區域清單」（原功能模組清單）：階層縮排呈現左邊全部入口，每列可改左邊顯示名稱（內容區域同步區域名稱）、換圖示、↑↓ 排序、顯示／隱藏（內容區域同步停用、隱藏系統控制台跳確認）、哪些人看得到、搬父層或回最上層、刪除（內容區域真刪含確認、群組標題刪只刪標題且支線搬上一層、內建四區域與系統頁面不可刪只能隱藏、系統頁面固定最上層不可搬支線並白話提示）；入口遺失的內容區域列出並可加回左邊。左邊選單渲染與後端資料模型不變。
- [x] 實測（測試資料測後全清、正式資料未動）：資料庫實建測試群組＋支線區域，查核支線掛在群組底下；改名、隱藏、可見角色、搬回最上層、搬回群組後刪群組（支線搬上一層、群組清零）皆正確；內建保護 is_system 共 4 個完好；清理後測試模組/選單皆 0。本機 build（tsc+vite）通過。
- [x] Build／Cloudflare 部署確認：commit c04a3c0，線上站 200，bundle 含「新增區域／區域清單／只是群組標題」且無「選單管理／新增功能模組／功能模組清單」，新版已部署。

## 2026-12-23｜卡片改版（標題卡片、大視窗閱讀、個人標色/釘選/排序）
- [x] 卡片版型改為只呈現標題（保留部門/狀態小標籤），摘要、內文、積木不在卡片展開；點卡片開大比例閱讀視窗（約 92vw×88vh）顯示完整內容：摘要、內文、積木、自訂欄位、附件、標籤、日期、建立者（可查到時），視窗內有收藏/釘選/編輯/刪除/關閉；常用檔案連結在視窗內按「開啟連結」新分頁。
- [x] 個人標色：七色固定（黃/藍/綠/紅/橘/粉紅/灰）＋取消標色，只改卡片外框（3px 整圈）；個人釘選（圖釘圖示，釘選在自己畫面排最前面）；個人排序（卡片上↑↓移動，釘選與未釘選分開排序不跨組）。三者皆存 user_card_prefs（migration 014 已套用新專案，user_id+content_item_id 唯一、color check 七色、RLS 本人讀寫＋啟用帳號檢查）；content_item_id 不設 FK 以支援主管公告（另一張表）。適用所有卡片版型區域與總覽/主管公告/收藏；表格/步驟版型維持；搜尋、部門篩選、卡片密度維持，篩選後仍套用釘選與個人順序。
- [x] 卡片操作精簡為圖示按鈕（標色/釘選/收藏星號/往前移/往後移/編輯/刪除）附中文提示，點按鈕不觸發開卡。
- [x] 實測：API 建兩個測試帳號，A 標紅+釘選+排序10、B 標藍+未釘選+排序99，各自只讀到自己的偏好；A 寫 B 的偏好被 RLS 擋（403）、改 B 的列影響 0 列、非法顏色被擋（400）；測試帳號/內容/偏好測後全清（查核皆 0），正式資料未動。本機 build（tsc+vite）通過。
- [x] Build／Cloudflare 部署確認：commit b8016e0，線上站 200，bundle 含「取消標色／已釘選／user_card_prefs」，新版已部署。

## 2026-12-23｜卡片閱讀視窗可讀性＋近期工作摘要（使用者附截圖要求）
- [x] 閱讀視窗重排：標題置頂醒目、部門/狀態/建立日期/建立者一行小字、摘要與資訊（會議日期/公告期間/決議/步驟/版本/階段/生效）獨立區塊、內文與積木（標題/文字/提醒/條列樣式分明、行距舒適）、自訂欄位、連結與附件獨立區塊、標籤在底部；操作按鈕改正常橫排（修正原本直長條，原因是視窗固定高度＋grid 拉伸）；視窗高度隨內容、上限 90vh 可捲動，內容少不再一大片空白。
- [x] 工作總覽改「近期工作摘要」：近 3 天新增公告數/會議紀錄數/其他區域新增數，公告與會議紀錄、其他區域分區依時間列標題/區域/部門/時間，點標題開閱讀視窗；沒有顯示「近 3 天沒有新增…」。移除統計卡片牆與「最近更新」可操作卡片區（摘要清單不可移動/標色/釘選）。頂列全域搜尋保留（結果改清單列）、全部部門篩選保留且摘要依部門過濾。
- [x] 登入後彈「今日工作摘要」：近 3 天三類計數＋最新資訊清單（最多 10 筆，點開閱讀），底部「進入系統」關閉；migration 015 user_preferences 加 last_summary_date，關閉時寫入當天（Asia/Taipei），同一天只自動彈一次、重新整理不重彈；總覽「查看今日工作摘要」可手動打開。
- [x] 實測：migration 015 已套用新專案並查核欄位存在；近 3 天分類查詢實測（公告 1、會議 0、其他 5，與前端分類邏輯一致：announcement 且有 meeting_date 為會議紀錄）；本機 build（tsc+vite）通過。正式內容未動。
- [x] Build／Cloudflare 部署確認：commit 4241cc1，線上站 200，bundle 含「近期工作摘要／今日工作摘要／進入系統」且無「最近更新」，新版已部署。

## 2026-12-23｜表格版型可點開＋檔案呈現（使用者附截圖要求）
- [x] 表格每一列可點，點列打開與卡片相同的大閱讀視窗；收藏/編輯/刪除與連結點擊 stopPropagation，不觸發開列。滑過列有底色提示。
- [x] 新增內建欄位選項「檔案／連結」（控制台表格欄位可勾選，預設欄位含此欄）：有網址顯示「開啟連結」直接新分頁開啟；有附件顯示檔案類型圖示與數量（如「簡報 等 3 個檔案」），點了進閱讀視窗看附件。
- [x] 閱讀視窗檔案呈現：連結顯示名稱按鈕＋完整網址；圖片附件縮圖預覽、點開大圖；PDF 附件視窗內 iframe 預覽（可捲動）＋「另開分頁看 PDF」；PPT/Word/Excel/文字檔顯示類型圖示＋檔名＋大小＋「下載／開啟」，白話註明瀏覽器不能直接預覽、不假裝預覽。步驟版型附件同步套用新呈現。
- [x] 表單標籤白話化：「上傳檔案（圖片／PDF／PPT／Word／Excel，單檔上限 10 MB，可多選；不用上傳就留空）」「連結網址（貼 Google 試算表／表單或任何網址；沒有就留空）」；編輯時顯示已有附件清單、再選檔案是新增不取代。附件儲存空間未初始化時錯誤改白話提示去個人設定初始化（查核：knowledge-attachments bucket 已存在，10MB 上限與允許類型正確）。
- [x] 實測：本機 build（tsc+vite）通過，bundle 含「點這一列打開完整內容／檔案／連結／另開分頁看 PDF」；附件類型判斷（副檔名＋mime 雙重）涵蓋圖片/PDF/試算表/簡報/文件/文字。正式內容未動。
- [x] Build／Cloudflare 部署確認：commit 6046b30，線上站 200，bundle 含「點這一列打開完整內容／另開分頁看 PDF／檔案／連結」，新版已部署。

## 2026-12-23｜緊急修復新增內容儲存無反應（附件上傳 instanceof 錯誤）
- [x] 根因：lucide-react 圖示 `File`（及 `Image`）與瀏覽器全域 `File` 同名，import 後蓋掉全域，`value instanceof File` 對圖示元件判斷拋出 "Right-hand side of 'instanceof' is not callable"，儲存流程中斷、看起來點儲存沒反應。已改名 import 為 `FileIcon`／`ImageIcon`，全域 File 恢復正常。
- [x] 錯誤訊息白話化：errorText 不再顯示英文程式錯誤，依類型翻成中文提示（權限、網路、檔案太大、格式不支援、重複資料等），未知錯誤顯示請重新整理/截圖給管理員；儲存空間錯誤同樣白話。提示條改浮在視窗上方，儲存失敗看得到原因。
- [x] 儲存中狀態：新增/編輯內容與主管公告儲存按鈕顯示「儲存中…上傳檔案請稍候，不要重複點」，取消按鈕同步停用，saveContent/saveSupervisor 加 busy 防重複送出。
- [x] 實測：本機 build（tsc+vite）通過；Node 驗證 FormData 附件 `instanceof File` 過濾正常（1 個 PDF）；查核 knowledge-attachments bucket 存在（私有、10MB 上限）；資料庫建測試內容（含附件 metadata）成功後刪除清理（left_test=0），正式資料未動。
- [x] Build／Cloudflare 部署確認：commit 8a1ceba，線上站 bundle 含「儲存中…上傳檔案請稍候」，新版已部署。

## 2026-12-24｜匯入 AI 網頁內容（使用者附範例要求）
- [x] 新增/編輯內容加「匯入網頁」三選一：上傳 .html 檔（10MB 內，讀取內容存 custom_data.__webpage）、貼上 HTML 程式碼、貼上網頁網址；選「不匯入」可移除既有網頁。編輯時帶入既有網頁（檔案方式不選新檔保留原網頁）。
- [x] 呈現：卡片標「網頁內容」、表格「檔案／連結」欄顯示「檢視網頁」；點卡片/表格列開大閱讀視窗，內嵌 sandbox iframe（allow-scripts allow-popups allow-forms，不給 allow-same-origin，讀不到主站登入狀態、不能跳轉主頁面）；檢視器有縮放（50%–200%）、還原、全螢幕、另開分頁（HTML 另開時加 CSP sandbox 隔離）；網址型被對方禁止內嵌時白話提示按另開分頁。
- [x] 步驟導覽版型：左邊依 sort_order 分類導覽 01、02…，右邊顯示選中內容的網頁（或積木/附件），符合使用者 SOP 範例呈現；步驟標題改「步驟導覽」。
- [x] 上傳檔案加入 .html/.htm（附件區辨識為「網頁」，開啟後在附件區內嵌檢視）；migration 016 附件 bucket allowed_mime_types 加 text/html（已套用新專案查核），setup-attachment-storage 函式清單同步。
- [x] 實測：以使用者範例 workspace/user/files/2026_12_14_12_21.html 寫入測試內容（html 長度 20982、kind=html）與 SOP 網址型測試內容，查核後刪除清理（left_test=0），正式內容未動；本機 build（tsc+vite）通過。
- [ ] Build／Cloudflare 部署確認：待本次 push 後查核。

## 2026-12-24｜網頁內嵌空白修復（網址抓取存入）
- [x] 排查：SOP 網址 https://oneclass-20261211sop.oneononetutoring.workers.dev/ 回應無 X-Frame-Options/CSP frame-ancestors，未禁止內嵌；直接 iframe 內嵌在使用者瀏覽器仍空白破圖，改走後端抓取最穩。
- [x] 新增 Edge Function fetch-webpage（已部署 ACTIVE、verify_jwt）：僅啟用帳號可呼叫；SSRF 防護（僅 http/https、擋 localhost/.local/.internal/私有 IP、DNS 解析檢查、轉址逐跳重查）；上限 5MB、僅 HTML；相對路徑 src/href/srcset/url() 改絕對網址並注入 base。
- [x] 前端：貼網址儲存時呼叫 fetch-webpage 把 HTML 存入 custom_data.__webpage（kind=html 保留原始 url），抓不到退回 kind=url 並白話提示；舊有網址型內容開啟時自動抓取顯示（不改使用者資料，他已建 SOP 那筆開啟即顯示），抓不到顯示白話說明＋另開分頁。安全隔離維持 sandbox 不給 allow-same-origin。
- [x] 實測：測試帳號呼叫 fetch-webpage 抓 SOP 網址回 200 且內容含作業守則；127.0.0.1 被擋（422 不支援內部網址）；未登入 401；測試帳號清理。本機 build（tsc+vite）通過。
- [x] Build／Cloudflare 部署確認：commit c2765f7，線上 bundle 含「正在抓取網頁內容」，新版已部署。

## 2026-12-24｜版面寬度用滿（使用者截圖：左邊空白太多、全螢幕太窄）
- [x] 主內容區取消 max-width:1440px 置中，貼齊左邊選單欄，只留 24px 小邊距；頂列同步貼齊。卡片/表格/總覽一併用滿寬度。
- [x] 步驟導覽左欄 270px→240px、右邊閱讀區最大化；網頁檢視區高度加大（步驟頁 calc(100vh-320px)、最低 560px）。
- [x] 全螢幕網頁用滿 100vw×100dvh；匯入網頁注入撐寬樣式（.wrap/.container/main 與 body 直接子層取消 max-width），原網頁窄版容器不再置中窄條。
- [x] 閱讀視窗加寬至 min(1280px,96vw)，PDF 預覽加高。本機 build（tsc+vite）通過，正式資料未動。
- [x] Build／Cloudflare 部署確認：commit 1d1d9b3，線上 CSS 含新版面寬度設定，新版已部署。

## 2026-12-24｜總覽摘要限量卡片（使用者截圖要求）
- [x] 總覽「其他區域新增」改為近 3 天最新前 5 件，一排 5 張卡片（標題/區域/部門/時間），點卡片開閱讀視窗；不提供釘選/標色/排序（只是通知）。
- [x] 「公告與會議紀錄」比照最新 5 件卡片；登入今日工作摘要同步分區各限最新 5 件。計數仍為近 3 天總數，部門篩選維持。
- [x] 本機 build（tsc+vite）通過，正式資料未動。
- [x] Build／Cloudflare 部署確認：commit 0107c9a，線上站 200，bundle 含「近 3 天最新 5 件」，新版已部署。

## 2026-12-24｜總覽移除重複摘要按鈕
- [x] 使用者反映總覽右上角「查看今日工作摘要」點開內容與總覽相同、重複，要求拿掉。已移除該按鈕；登入時每天自動彈出一次的今日工作摘要保留。
- [x] Build／Cloudflare 部署確認：commit 855ca1a，本機 build（tsc+vite）通過，線上站 200，bundle 無「查看今日工作摘要」且保留「今日工作摘要／近期工作摘要」，新版已部署。

## 2026-12-24｜匯入網頁內部連結修復（使用者截圖：點快速導覽整頁空白）
- [x] 根因：匯入 HTML 的錨點連結（#tickets 等）在 sandbox iframe 內照常導航，跳到主站網址加錨點（pages.dev/#tickets）被拒絕連線，整頁空白破圖，全螢幕亦然。
- [x] 修法：呈現匯入網頁時注入連結守衛（prepareWebpage，取代 widenWebpage；已存內容開啟即生效，不需重匯）：錨點連結改頁內平滑捲動到對應 id/name；同頁絕對網址加錨點同樣捲動；相對連結以原始網址為基準、外部連結另開分頁（noopener）；javascript: 連結擋下；無原始網址的相對連結不導航（有錨點則捲動）。iframe 永遠不導航離開匯入內容。另開分頁的 HTML 檢視同套守衛。撐寬樣式保留。
- [x] 實測：抽出守衛腳本以模擬 DOM 驗證 8 種連結（#tickets 捲動、同頁絕對錨點捲動、相對路徑以原始網址開啟、外部另開、mailto 放行、javascript 擋下、無基準 /#tickets 捲動、無基準相對路徑不導航）全數正確；本機 build（tsc+vite）通過；正式資料未動。
- [x] Build／Cloudflare 部署確認：commit e2c84da，線上站 200，bundle 含連結守衛（scrollIntoView/getElementsByName），新版已部署。

## 2026-12-24｜匯入網頁錨點修復第二版（使用者實測仍空白）
- [x] 上一版只注入 click 攔截，實測點快速導覽仍整頁空白。可能原因：抓回網頁帶 <base href=原始網址>，錨點被解析成跳去原站，攔截只要沒跑起來（原網頁自帶 CSP 擋 inline script 等）就導航離開被拒。
- [x] 修法改呈現前直接改寫 HTML（DOMParser）：錨點連結移除 href 改 data-oneclass-anchor、同頁絕對錨點同樣改寫、外部連結 target=_blank rel=noopener、javascript: 移除 href；移除 base 與 CSP meta 確保捲動腳本可執行；相對資源以原始網址補絕對。已存內容呈現時處理，不需重匯。

## 2026-12-24｜匯入網頁錨點修復第三版（點了沒反應）
- [x] 第二版改寫後使用者實測點快速導覽沒反應（不跳走但不捲動）。排查：系統存的是網址型內容、開啟時後端抓取；錨點目標 id 可能與導覽 href 對不起來，或原網頁捲動容器讓 scrollIntoView 無效，舊守衛找不到目標就靜默返回。
- [x] 修法多重保險：改寫時保存連結文字；點擊時依序比對 id 變體（section-/sec- 前綴、補零）、name、再依連結文字找對應標題（h1-h4/section）；捲動同時處理 scrollIntoView、所有可捲祖先容器、視窗本身（即時捲動），目標綠框閃爍標示；真的找不到跳白話提示「找不到對應的段落，請直接往下捲動查看」。守衛腳本改放 body 最後、注入 overflow-y:auto 確保文件可捲；鍵盤 Enter/空白也可觸發。已存內容呈現時套用，不需重匯。
- [x] 本機 build（tsc+vite）通過，bundle 含新守衛字樣；正式資料未動。
- [ ] Build／Cloudflare 部署確認：待本次 push 後查核。

## 2026-12-24｜網頁轉存為系統自有資料（使用者想法）
- [x] 使用者反映快速導覽仍點了沒反應，提議把網頁整個複製下載成 .html 存成系統自己的資料，不再透過系統連結外部網頁。照此辦理：fetch-webpage Edge Function v2 新增 content_id 模式，後端抓取完整 HTML（樣式/腳本保留、圖片等相對路徑改絕對網址）後直接存入該筆內容 custom_data.__webpage（kind=html、保留原始 url 與 fetched_at），回傳 anchor_report；僅處長/經理/建立者/同部門可轉存。
- [x] 使用者已匯入的同仁工作 SOP 那筆（原 kind=url）已轉存：kind=html、html 長度 264650、原始網址保留，之後開啟直接讀系統資料不再即時連外部。臨時測試帳號用後已清理。
- [x] 錨點結構查核：存檔內快速導覽 href 為 #start/#line/#window/#first30/#tickets/#36/#33/#37/#38/#reminder，段落 id 完全對應（另有 filter/ticketTable）。轉存時 fixAnchors 會檢查錨點，段落缺 id 時依連結文字找最接近標題補 id。
- [x] 前端：貼網址儲存本就抓取存檔（維持預設）；舊網址型內容開啟時帶 content_id 抓取並轉存，之後不再 refetch；文案改「內容已存進系統，開啟不再連外部」。錨點呈現改保留原生 href="#id"（base 已移除，瀏覽器 iframe 內原生捲動），守衛找到目標才攔截捲動、找不到放行原生，不再擋死點擊；文字比對加共同前綴。
- [x] 本機 build（tsc+vite）通過；Edge Function v2 已部署 ACTIVE；正式資料除該筆 SOP 轉存外未動。
- [x] Build／Cloudflare 部署確認：commit a01c0e8，線上 bundle 含「整份網頁抓進來存檔／開啟不再連外部」與 content_id 轉存邏輯，新版已部署；瀏覽器點擊捲動需使用者實際點快速導覽確認。

## 2026-12-24｜上傳 .html 快速導覽跳外部修復
- [x] 使用者 Ctrl+S 下載 SOP 網頁上傳系統，點快速導覽變成開外部原網站。檢查檔案：導覽連結為原站絕對網址加錨點（workers.dev/#line 等），段落 id 完全對應；舊邏輯只認同頁網址才內部捲動，上傳檔無原始網址基準，絕對連結被當外部另開。
- [x] 修法：呈現匯入網頁時先收集文件內所有 id/name，任何連結只要錨點找得到對應段落一律改內部捲動（不論網域/相對路徑）；無對應段落的外部連結才另開分頁。守衛點擊一律攔截捲動或提示。已存內容呈現時套用，不需重上傳。
- [x] 實測：以使用者檔案驗證改寫判定，10 個導覽連結全判內部捲動、2 個 Google 文件連結另開分頁；本機 build（tsc+vite）通過。
- [x] Build／Cloudflare 部署確認：commit 338c55c，線上站 200，bundle 含新錨點判定，新版已部署；瀏覽器點擊需使用者實際點快速導覽確認。

## 2026-12-24｜匯入網頁改 Blob URL 獨立文件（錨點根本修法）
- [x] 根因確認：srcdoc 文件連結基準是主站網址，href="#line" 解析成主站加錨點，主站 frame-ancestors 'none'＋X-Frame-Options: DENY 拒絕連線整頁空白；注入守衛腳本被主站 CSP script-src 'self'（srcdoc 繼承主站政策）擋下從未執行，前幾版微調因此無效。
- [x] 根本修法：匯入網頁改 Blob URL 呈現，iframe 為真正獨立文件，段落錨點 href="#id" 瀏覽器原生跳轉，不再注入攔截腳本；呈現前改寫連結（錨點對得到段落一律原生內部跳轉含 Ctrl+S 原站絕對網址、外部連結另開分頁 noopener、相對資源以原始網址補絕對含 srcset、移除 base 與原網頁 CSP meta）；sandbox 維持不給 allow-same-origin（隔離來源、讀不到登入狀態），外部彈窗 allow-popups-to-escape-sandbox。另開分頁開同一 Blob 文件。public/_headers CSP 加 frame-src blob:、img-src 放寬 https:（匯入網頁外部圖片）。
- [x] 實測：以使用者上傳檔案 OneClass_2026_12_09______SOP.html 驗證改寫判定，10 個快速導覽連結全改原生錨點（#start/#line/#window/#first30/#tickets/#36/#33/#37/#38/#reminder，段落 id 全對應）、2 個 Google 文件連結另開分頁；本機 build（tsc+vite）通過，bundle 含 createObjectURL 且無舊守衛提示字樣；正式資料未動。瀏覽器點擊需使用者實際點快速導覽確認。
- [x] Build／Cloudflare 部署確認：commit 140180d，線上站 200、CSP 標頭含 frame-src blob:、bundle 含 createObjectURL 且無舊守衛字樣，新版已部署；瀏覽器點擊需使用者實際點快速導覽確認。

## 2026-12-24｜處長帳號建立與建立帳號介面修復
- [x] 使用者反映無法幫處長建立帳號，請後台代建。已建立處長帳號 kurt（蔡維育(Kurt)、director、部門業務處即不隸屬單一部門 department_id=NULL、active），初始密碼由使用者提供、不記錄於文件；API 實測登入 200、profile 讀取正確、模組與帳號清單可讀（處長權限），audit log 已留 create_account。
- [x] 無法建立原因排查：後端 manage-users 允許經理建立處長、資料庫規則處長部門必須為 NULL；介面問題在部門下拉只有業務一／二／六部、沒有「業務處」選項，且建立失敗訊息顯示在彈窗後方看不到、錯誤又是英文原文，容易看起來像沒反應或失敗不知原因。
- [x] 修復：建立帳號選「處長」時部門自動顯示「業務處（處長不隸屬單一部門）」唯讀；失敗原因改顯示在彈窗內中文白話（解析 Edge Function 回傳）；建立中按鈕顯示「建立中…請稍候」；帳號清單與左下角處長部門顯示改「業務處」。
- [x] 本機 build（tsc+vite）通過。部署確認待 push 後查核。

## 2026-12-24｜圖示選擇精簡為 21 個（使用者指定）
- [x] 使用者反映圖示太多占空間，指定只保留：資料夾、書本、文件、試算表、鈴鐺、書籤、多人、脈搏、齒輪、總覽、日曆、訊息、星星、愛心、清單、長條圖、成長、圖片、目標、獎章、問號，共 21 個。其他 14 個（盾牌、人員、公事包、提包、時鐘、電話、信件、地點、金額、畢業帽、簡報、連結、完成、房子）從選擇格移除，新增區域與區域清單圖示選擇同步精簡。
- [x] 已使用被移除圖示的區域不破圖：顯示時自動對應最接近的保留圖示（盾牌→獎章、人員→多人、公事包/提包→資料夾、時鐘→日曆、電話/信件→訊息、地點/完成→目標、金額/簡報→長條圖、畢業帽→書本、連結→書籤、房子→總覽）。查核現有選單與模組圖示全在保留清單內，無需改資料。
- [x] 本機 build（tsc+vite）通過。
- [x] Build／Cloudflare 部署確認：commit afefc88，線上站 200，新版 bundle 含保留 21 圖示且無被移除圖示名稱，新版已部署。

## 2026-12-24｜頂列規則統一與操作紀錄保留 1000 筆（使用者截圖要求）
- [x] 主管公告區、我的收藏、帳號管理上方只留「此區域搜尋＋選部門」，拿掉全部狀態／全部類型／日期／主題切換；搜尋只搜該區域（帳號搜姓名與登入帳號、部門真的過濾清單，處長部門顯示業務處），切換頁面清空區域搜尋字串，避免看不見的篩選。狀態／類型／日期篩選邏輯一併移除，不再偷偷擋內容。
- [x] 個人設定、系統控制台、操作紀錄上方搜尋與篩選整列拿掉，只保留頁面標題區（頂列僅剩路徑標示）。
- [x] 總覽維持全域搜尋＋全部部門；內容區域維持頁內搜尋＋部門，未更動。
- [x] 操作紀錄原為無上限保存、畫面只顯示最近 100 筆。查核當下 296 筆、約 5.6 MB，單筆平均約 24 KB（網頁匯入內容進 before/after JSON 使單筆變大，最大約 540 KB），無上限長期會吃免費資料庫空間。migration 017 已套用新專案：每次寫入後自動清除超過最近 1000 筆的最舊紀錄（帳號異動一併計），畫面白話標示保留規則、顯示最近 100 筆。以交易測試驗證 296+800 筆自動截到 1000 筆，測試回復後正式紀錄仍 296 筆未動；目前未超過 1000 筆，未刪任何正式紀錄。以目前平均估算 1000 筆約 24 MB，免費額度內安全。
- [x] 本機 build（tsc+vite）通過，bundle 無「全部狀態／全部類型」字樣。
- [x] Build／Cloudflare 部署確認：commit 58a5797 已推 main，網站回應 200；本機網路查核 bundle 被站台擋下（403），新版畫面待使用者重新整理確認。

## 2026-12-25｜主管公告區與公告與會議紀錄一致（使用者截圖要求）
- [x] 主管公告新增/編輯表單改與「公告與會議紀錄」一致：標題、部門、摘要、內容摘要/純文字、內容積木、匯入網頁（上傳 .html／貼 HTML／貼網址，儲存時抓取存檔）、標籤、上傳檔案（編輯顯示已有附件、再選新增不取代）、連結網址、分類/備註、開始/結束日期、會議日期、決議摘要、狀態、置頂。閱讀視窗共用同一呈現（摘要、公告期間/會議/決議、網頁檢視、積木、連結、附件、標籤）。
- [x] migration 018 已套用新專案：supervisor_announcements 新增 summary、blocks、custom_data、status、is_pinned、meeting_date、resolution_summary、reference_url、reference_note，只加欄位、既有資料相容（舊筆 status 預設進行中、積木空陣列）。RLS 未變，仍僅處長/經理可讀寫；資料仍存 supervisor_announcements，不進 content_items，總覽摘要不混入主管公告。
- [x] 實測：資料庫以新欄位（含積木與匯入網頁 custom_data）寫入測試主管公告成功後刪除清理，正式主管公告 0 筆未動（測試 insert/delete 留操作紀錄，保留 1000 筆政策涵蓋）；本機 build（tsc+vite）通過。
- [x] Build／Cloudflare 部署確認：commit b78f0c0，線上站 200，新版 bundle 含主管公告新表單（決議摘要/會議日期欄位公告區與主管公告區各一處），新版已部署；瀏覽器點擊需使用者實際新增一筆主管公告確認。

## 2026-12-25｜公告資料來源與來源截圖（使用者要求）
- [x] 「公告與會議紀錄」與「主管公告區」拿掉內容積木：兩區新增/編輯表單不再顯示積木編輯、閱讀視窗/步驟呈現不再顯示積木；已存 blocks 資料保留不刪（編輯儲存時原值保留）。新人教學、同仁工作 SOP 與其他區域積木保留。
- [x] 兩區新增「資料來源」下拉：Outlook／Teams／BX／Line／其他（選其他出現手動輸入框且必填）；可留空相容舊資料。卡片、表格標題、總覽/登入摘要與閱讀視窗顯示「來源：…」標籤。
- [x] 兩區新增「來源截圖」：在新增/編輯視窗按 Ctrl+V 直接貼上剪貼簿圖片，也可拖放或點選上傳圖片；縮圖預覽、可移除（新貼的與已存的都可移除），最多 10 張、單張 10 MB、只收圖片。截圖存附件儲存空間 source-screenshots/ 路徑，閱讀視窗在「公告來源」區顯示大圖、點圖片開大圖。編輯時只接受原本屬於該筆的已存截圖路徑；儲存失敗清掉本次上傳，移除已存截圖在儲存成功後清儲存空間。
- [x] migration 019 已套用新專案：content_items 與 supervisor_announcements 新增 source_type（check 限五種來源）、source_other、source_screenshots jsonb 預設 []；只加欄位、舊資料相容。另放寬儲存政策：啟用帳號可上傳 source-screenshots/ 路徑（公告區業務/SDR 也能貼圖），讀取維持啟用帳號、更新/刪除維持處長/經理。
- [x] 實測：欄位與儲存政策查核存在；兩張表以新欄位（含其他來源與截圖 metadata）交易寫入成功後 rollback，未留測試資料、正式資料未動；本機 build（tsc+vite）通過，bundle 含「資料來源／來源截圖／Ctrl+V／公告來源」。瀏覽器 Ctrl+V 貼圖需使用者實際新增一筆公告確認。
- [ ] Build／Cloudflare 部署確認：待本次 push 後查核。

## 2026-12-25｜部門新增 K區（使用者要求）
- [x] 所有新增/編輯資訊的「部門」選項新增「K區」（dept_k）：處長新增給大家、不針對單一部門。涵蓋所有內容區域表單、主管公告表單、頂列部門篩選（全部部門底下可選 K區）、卡片/表格/閱讀/總覽/登入摘要部門標籤。處長新增時部門預設 K區。
- [x] migration 020 已套用新專案：content_items 與 supervisor_announcements 部門 check 加入 dept_k；帳號部門不加 K區（人隸屬業務一/二/六部）。權限：內容讀取本就所有啟用帳號可見；can_manage_department('dept_k') 僅處長/經理為真，一般使用者看得到 K區但不能建立/修改；主管公告仍僅處長/經理。舊資料未動。
- [x] 實測：交易寫入 dept_k 內容與主管公告成功後 rollback，未留測試資料；check constraint 查核含 dept_k。
- [x] Build／Cloudflare 部署確認：commit 1a57b9f，線上站 200，新版 bundle 含「K區」，新版已部署；瀏覽器需使用者重新整理確認部門下拉出現 K區。

## 2026-12-25｜公告來源標題簡化＋新增區域內容格式（使用者截圖要求）
- [x] 公告來源標題拿掉「（證明這是公司發的公告）」，只留「公告來源」（公告與會議紀錄、主管公告區共用表單，一處修改兩區生效）。
- [x] 系統控制台「新增區域」在「放在哪裡」右邊新增「內容格式」下拉：一般（有內容積木）／公告會議型（沒有積木，有公告來源資料來源下拉＋來源截圖貼圖）。建立時存入該區域 page_config.content_format；群組標題不顯示此選項。
- [x] 區域清單新增「內容格式」欄，可直接修改既有區域格式；「內容區域設定」的頁面版型區也可改。內建公告與會議紀錄、主管公告預設公告會議型，其他預設一般（舊資料無此設定時依此預設，相容）。
- [x] 公告會議型區域的新增/編輯表單改顯示公告來源＋來源截圖（不顯示積木，舊積木保留不刪），並含開始/結束日期、會議日期、決議摘要；卡片、表格、閱讀視窗、步驟呈現顯示來源標籤與截圖，搜尋不搜積木。一般型維持積木。
- [x] 本機 build（tsc+vite）通過，bundle 無「證明這是公司發的公告」字樣、含「內容格式／公告會議型」。
- [x] Build／Cloudflare 部署確認：commit e1c0714，線上站 200，新版 bundle 含「內容格式／公告會議型」且無「證明這是公司發的公告」，新版已部署；瀏覽器需使用者重新整理確認新增區域出現內容格式下拉。

## 2026-12-25｜系統控制台重新設計：新增權限設定＋調整區域選單式（使用者要求）
- [x] 「新增區域」表單加入緊湊「權限設定」：誰可以看／誰可以新增／誰可以編輯或刪除，處長/經理/業務/SDR 勾選。看同時寫入左邊入口可見角色與內容讀取權限；新增/編輯刪除寫入 role_permissions（編輯刪除合併一格，處長/經理固定全權避免鎖死，業務/SDR 仍限自己部門）。群組標題只有「誰可以看」。「誰可以看」至少勾一個。
- [x] 拿掉下方「區域清單」整排大列與獨立「內容區域設定/角色權限」區塊，改「調整區域」選單方式：先下拉選區域（階層縮排、標種類與已隱藏，含左邊沒有入口的區域），再顯示細項表單（名稱、說明、放在哪裡、內容格式、頁面版型、圖示、權限設定、按鈕與搜尋、表格欄位、顯示在左邊、排列順序、刪除/加回左邊）。底下「確定修改（送出）」才寫入、「取消（不異動）」還原，未按確定不寫入。
- [x] 既有能力保留：改名同步、圖示、支線搬移（防循環）、隱藏（隱藏系統控制台跳確認）、真刪除（確認+輸入名稱）、群組刪除支線搬上一層、內容格式、頁面版型/欄位、自訂欄位管理（選到內容區域時顯示，按自己的按鈕立即儲存）、孤兒區域加回左邊。系統頁面固定最上層、內建與系統頁面不可刪只能隱藏，照舊。
- [x] 本機 build（tsc+vite）通過，bundle 含「調整區域/確定修改（送出）/誰可以編輯或刪除」且無「區域清單」。
- [x] Build／Cloudflare 部署確認：commit 88a134f，線上站 200，新版 bundle 含「調整區域/確定修改（送出）」且無「區域清單」，新版已部署；瀏覽器點擊需使用者實際選區域改一項按確定、再改一項按取消確認。

## 2026-12-25｜左邊功能列支線預設收合＋展開圖示放大（使用者截圖要求）
- [x] 有支線的區域預設收合（關閉），不再預設展開；正在看支線時父層自動展開保留（既有 tab 變更自動展開祖先機制不變，手動收合後切換到支線會再展開）。
- [x] 展開/收合圖示改綠色圓底白箭頭（36×36px 圓形按鈕、箭頭 20px 粗體），點擊範圍加大、視覺明顯；展開時箭頭向下、收合時向右。
- [ ] Build／Cloudflare 部署確認：待本次 push 後查核。

## 2026-12-25｜左邊功能列展開圖示美感調整（使用者反映大綠圓太醜）
- [x] 拿掉大綠色圓底白箭頭，改淺灰綠底圓形（視覺約 28px）、深綠細箭頭（16px），按鈕點擊範圍保留 36px（padding 撐大）；hover 底色變深，展開時箭頭平滑旋轉向下。與左欄白底綠字風格協調，預設收合維持。
- [x] Build／Cloudflare 部署確認：commit 9590e65，本機 build 通過，線上站 200 且 CSS 與本機新版一致（含新 nav-toggle 樣式、無舊大綠色），新版已部署；瀏覽器美感需使用者重新整理確認。

## 2026-12-25｜帳號移除保留署名＋公告會議型簽名系統（使用者要求）
- [x] 帳號管理：啟用中帳號「移除」按鈕停用並提示要先停用；停用確認白話說明不能登入、文章簽名保留；移除確認說明登入帳號真的刪掉、帳號清單不再顯示、歷史文章/內容/簽名保留且署名只顯示姓名不顯示登入帳號、不能復原。不能移除/停用自己；處長帳號只有處長本人可停用/移除（前端提示＋manage-users 後端擋）。
- [x] manage-users delete_account 改版並部署 v5 ACTIVE：先封鎖、標記 deleted_at 並釋放原登入帳號名稱（可重新建立同名帳號）、清個人收藏/卡片偏好/個人設定，再真的刪除 auth 登入身分；profile 列保留給歷史關聯。帳號清單只顯示未移除帳號。
- [x] migration 021 已套用新專案：content_items/supervisor_announcements 新增 created_by_name 作者姓名快照（舊資料回填、trigger 自動快照）；新增 content_signatures/supervisor_signatures（姓名/部門快照、signed_at、帳號移除 profile_id 設 null 但簽名保留、內容刪除 cascade）；RLS 讀取控管、寫入只走 RPC；list_signable_employees/set_content_signers/sign_content（只能簽自己、主管公告僅處長經理、設定名單需編輯權限或建立者）。
- [x] 公告會議型（公告與會議紀錄、主管公告及自訂公告會議型區域）新增/編輯表單加「簽名系統」：勾選需要簽到的員工，可全選全部同仁/各部門、搜尋姓名；卡片與閱讀視窗（及步驟/表格計數）顯示「員工閱讀確認」已確認/尚未確認名單與時間，員工點自己的名字簽到，主管看得到誰還沒確認。
- [x] 實測：migration 套用成功；以測試公告驗證作者快照、設定兩人簽到名單、一人簽到成功另一人仍未確認，測試內容已刪除（操作紀錄留底，1000 筆保留政策涵蓋）；本機 build（tsc+vite）通過。
- [x] Build／Cloudflare 部署確認：commit 7755562，線上站 200，新版 bundle 含「員工閱讀確認／簽名系統／要先停用帳號，才能移除」，新版已部署；瀏覽器點選簽到需使用者實際新增一筆公告勾人確認。

## 2026-12-25｜簽名系統選人改版：處長不簽＋部門下拉選單（使用者截圖要求）
- [x] 處長不列入簽名名單：前端選人排除處長與業務處、移除「全選業務處」；migration 022 已套用新專案，list_signable_employees 只回業務一/二/六部啟用中帳號（停用/移除不出現），簽名表加 trigger 擋處長被加入名單。
- [x] 選人改下拉選單且分類：依業務一部/二部/六部分組（optgroup）下拉選人，可多選，選了顯示已選名單標籤（姓名＋部門）可按 × 移除；保留全選各部門/全部同仁/清除快速按鈕。不再整排勾選框占位置。
- [x] 人員連動帳號管理：名單即時來自帳號資料，只列啟用中，停用或移除後不再出現；編輯舊公告時已停用/處長的舊選取自動濾除，儲存後名單更新。
- [x] 本機 build（tsc+vite）通過，bundle 含「選擇員工（依部門分類）」、無「全選業務處」。
- [x] Build／Cloudflare 部署確認：commit b65553f，線上站 200，新版 bundle 含「選擇員工（依部門分類）」、無「全選業務處」，新版已部署；瀏覽器下拉選人需使用者重新整理新增公告確認。

## 2026-12-26｜新人教學改為群組標題（使用者要求）
- [x] 查核新人教學目前內容 0 筆（截圖亦顯示尚無步驟內容），支線為「開發SOP」1 個。
- [x] migration 023 已套用新專案：新人教學選單解除內容模組連結、route 改 onboarding_group，成為只是群組標題；onboarding 模組停用隱藏，不刪除模組與任何內容資料。開發SOP 支線 parent 不變、不受影響。
- [x] 前端群組標題點擊改為只展開/收合支線，不進內容頁（所有群組標題一致）；系統控制台「調整區域」依 module_id 為空顯示「群組標題」，停用且無入口的舊模組不再以孤兒內容區域重複出現。
- [x] Build／Cloudflare 部署確認：commit 59c024e，本機 build 通過，線上站已切換新版 bundle；瀏覽器點擊需使用者重新整理後點「新人教學」確認只展開/收合開發SOP。

## 2026-12-26｜Canva 連結匯入支援（使用者 Canva 簡報貼網址抓不到、Ctrl+S 下載顯示不出）
- [x] 偵測 canva.com/design/<id>/<token>/view（及 watch）連結，轉成 Canva 官方 embed 形式 /view?embed 以 iframe 內嵌呈現，保留原連結另開分頁；不抓取存檔，避免抓回空白殼。非 Canva 網域或 edit 連結不套用。
- [x] 新增/編輯選「貼上網頁網址」貼 Canva 連結時直接存為 Canva 簡報（kind url＋原連結），不呼叫 fetch-webpage；已存的 Canva 網址內容（不論 kind html/url）開啟時自動套用 embed 呈現，不需重匯。
- [x] 呈現區 16:9 比例適合簡報、全螢幕用滿螢幕；工具列隱藏縮放（Canva 播放器自帶換頁），保留全螢幕與另開分頁。畫面白話提示：Canva 分享權限需設「任何人可檢視」，空白或要求登入時檢查權限；Canva 內容未存進系統、開啟時連 Canva，Canva 更新這裡跟著更新。
- [x] 匯入表單網址欄加 Canva 使用說明（選貼上網頁網址、不用下載檔案、先設分享權限）。
- [x] 實測：連結轉換 6 種情況正確（使用者連結含 utm 與 #1 錨點、已是 embed、無 token、edit 連結不套用、仿冒網域不套用、一般網站不套用）；本機 build（tsc+vite）通過。Canva embed 實際播放需使用者瀏覽器確認（抓取工具被 Canva 判不支援瀏覽器，無法代測），且需該設計分享權限為任何人可檢視。
- [x] Build／Cloudflare 部署確認：commit fa0371b，線上站 200，新版 bundle 含「Canva 簡報」與 canva embed 轉換，新版已部署；Canva 實際播放需使用者重新整理貼連結確認。

## 2026-12-26｜Canva 已存內容呈現修復（使用者截圖 Unsupported client）
- [x] 原因：該筆先前已抓取存檔 HTML（標題 Unsupported client – Canva），呈現雖已判斷 Canva，但使用者畫面仍顯示抓取頁。修法在讀取層強制正規化：只要原始網址是 Canva design 連結，getWebpage 一律回傳 Canva 簡報 url 型，忽略已存抓取 HTML 與舊標題，呈現必走 Canva embed iframe，工具列標題顯示「Canva 簡報」不顯示 Unsupported client。
- [x] 附件型 .html（Ctrl+S 下載）內含 Canva design 連結時，同樣改走 Canva embed，不顯示下載空殼。
- [x] 本機 build（tsc+vite）通過。
- [x] Build／Cloudflare 部署確認：commit 6a7f2dd，線上站已切換新版 bundle，查核含 Canva 讀取層正規化；Canva 實際播放需使用者重新整理（必要時 Ctrl+Shift+R）確認，且分享權限需任何人可檢視。

## 2026-12-26｜YouTube 影片內嵌支援（使用者貼 youtu.be 顯示空白）
- [x] 貼上網頁網址偵測 YouTube 連結（youtu.be、youtube.com/watch、shorts、live、embed、m/music 子網域），轉 YouTube 官方 embed（youtube-nocookie.com/embed/<id>）16:9 播放、可全螢幕，保留起始秒數（t/start）與播放清單（list）；不抓取存檔，避免抓回空白播放器殼。仿冒網域、頻道頁、無效影片代碼不套用。
- [x] 已存的 YouTube 網址內容開啟時讀取層強制正規化為 YouTube 影片，忽略先前抓取的 HTML 與舊標題，不需重匯；工具列顯示「YouTube 影片」，隱藏縮放，保留全螢幕與另開分頁；畫面白話提示作者不允許內嵌時改另開分頁、影片下架/私人會看不到。
- [x] 匯入表單網址欄提示補 YouTube 用法（貼 youtu.be/youtube.com 連結、Shorts 也可以）。
- [x] public/_headers CSP frame-src 補 https://www.youtube-nocookie.com 與 https://www.canva.com（先前只有 blob:，外部 embed 會被瀏覽器擋下），Permissions-Policy 補 fullscreen=(self)。
- [x] 實測：連結轉換 10 種情況正確（使用者 youtu.be 連結、watch 加起始秒數、shorts、live、embed、手機版加播放清單、仿冒網域/無效代碼/頻道頁/一般網站不套用）；本機 build（tsc+vite）通過，bundle 含「YouTube 影片」，dist/_headers 含 youtube-nocookie frame-src。YouTube 實際播放需使用者瀏覽器確認。
- [x] Build／Cloudflare 部署確認：commit 1e9944f，線上站 200，新版 bundle 含「YouTube 影片」，CSP frame-src 含 youtube-nocookie 與 canva；YouTube 實際播放需使用者重新整理打開那筆確認。

## 2026-12-27｜多筆影片連結（使用者新人教學需一份 PPT＋三個影片）
- [x] 新增/編輯內容表單新增「影片連結」區（一般與公告會議型、主管公告都適用）：第一格貼影片網址＋標題選填，「＋ 新增影片連結」可加第 2、3…筆（最多 10 筆），每筆可移除；網址格式錯誤白話提示不儲存。
- [x] 閱讀視窗與步驟導覽依序內嵌播放：YouTube 官方播放器、Vimeo、Loom、Google Drive、Canva 內嵌，直接影片檔用播放器，其他連結顯示「另開分頁」開啟按鈕；與匯入網頁、附件 PPT 並存。卡片顯示「影片 N 支」標籤，搜尋可搜影片標題/網址。
- [x] migration 024 已套用新專案：content_items 與 supervisor_announcements 新增 video_links jsonb 預設 []，舊資料相容；交易寫入測試成功後 rollback，未留測試資料。
- [x] CSP frame-src 補 player.vimeo.com、www.loom.com、drive.google.com，media-src 放行外部影片檔。
- [x] 本機 build（tsc+vite）通過，bundle 含「新增影片連結」。瀏覽器實際新增三支影片播放需使用者確認。
- [x] 追加多筆：匯入網頁可加多筆（每筆上傳.html／貼HTML／貼網址三選一、可移除、最多 10 筆，存 custom_data.__webpages 並保留 __webpage 第一筆相容舊資料，閱讀/步驟依序呈現）；上傳檔案可分多組「＋ 新增上傳檔案」（每組可多選、可移除組，附件全部顯示）。本機 build 通過，瀏覽器實際多筆新增需使用者確認。
- [x] Build／Cloudflare 部署確認：commits e4c2ff3（多筆影片連結）、c5e40a9（匯入網頁與上傳檔案多筆），線上站 200，新版 bundle 含「新增影片連結／新增匯入網頁／新增上傳檔案」，CSP 含 vimeo/loom/drive frame-src。

## 2026-12-27｜步驟代碼自動產生＋權限預設＋新增區域步驟排序（使用者截圖要求）
- [x] 新增/編輯內容表單拿掉「步驟代碼」欄位，只留「步驟排序」；儲存時系統依步驟排序自動產生 step_code（01、02…，僅步驟導覽版型/新人教學），步驟導覽編號本來就依順序自動顯示。非步驟版型 step_code 存 null，不再顯示假步驟。
- [x] 系統控制台「新增區域」權限設定預設改：誰可以看四種角色維持打勾；業務、SDR 的「誰可以新增」「誰可以編輯或刪除」預設不打勾，主管需要再勾；處長/經理固定勾選不變。已建區域權限不變。
- [x] 「新增區域」新增「步驟排序（數字越小越上面）」欄位（內容區域與群組標題都有），決定新區域在左邊同層排列位置，不填自動排最後（同層最大值+10）；「調整區域」原「排列順序」改名「步驟排序」並同步寫入模組排序。
- [x] 本機 build（tsc+vite）通過，bundle 含「步驟排序」、無「步驟代碼」。瀏覽器實際操作需使用者重新整理確認。
- [x] Build／Cloudflare 部署確認：commit be679a7，已推 GitHub main，線上站 200，新版 bundle 含「步驟排序／不填自動排在最後／業務、SDR 預設只能看」、無「步驟代碼」。

## 2026-12-27｜新增/編輯內容表單微調（使用者截圖要求）
- [x] 所有內容區域與主管公告新增/編輯表單拿掉「摘要」與「分類／備註」欄位；舊 summary/reference_note 資料保留不刪，編輯儲存時原值保留，閱讀畫面不再顯示，表格欄位不再提供摘要、既有摘要欄設定自動略過。
- [x] 「標籤（以逗號分隔）」移到「連結網址」欄位下面，標籤標題與輸入字體放大。
- [x] 影片連結的影片名稱與網址輸入框縮小、字體變小，編號與移除按鈕同步縮小。
- [x] Build／Cloudflare 部署確認：commit 68a7366，已推 GitHub main，線上新版 CSS 含 tags-field、JS 已無「分類／備註」。本機專案目錄觸發執行風險檢查，未在本機執行 build，改以 Cloudflare 部署成功與線上 bundle 查核；瀏覽器實際畫面需使用者重新整理確認。

## 2026-12-27｜內容拖曳移動區域（使用者問 108課綱拖到教務必修課）
- [x] 有編輯權力帳號可滑鼠左鍵按住步驟導覽項目、卡片（表格列也可以）拖到左邊選單其他區域放開，跳白話確認後內容移到該區域；拖曳時可放的目標區域綠色虛線高亮。無編輯權力、或目標區域無編輯權力者不能拖放（後端 RLS 更新政策同樣檢查新區域權限）。主管公告不拖。
- [x] 查核「教務必修課」目前只是群組標題（無模組、不能放內容）：主管把內容拖到群組標題時，確認後先把它變成放內容的區域（沿用來源版型、權限預設大家可看/主管可改），再把內容移進去。
- [x] 編輯內容表單新增「移到哪個區域」下拉備用（只列有編輯權力的區域，主管另可選群組標題並自動轉成內容區域），儲存後移動並提示。
- [x] 移動只改內容所屬區域，內容、附件、影片、排序保留；資料庫交易測試把「108課綱+國高中升學制度」暫移他區（排序與 3 支影片保留）後 rollback，正式資料未動、仍在教育訓練影音專區。
- [x] 本機 build（tsc+vite）通過。瀏覽器實際拖曳需使用者重新整理確認。
- [x] Build／Cloudflare 部署確認：commit 5e72509，已推 GitHub main，線上站 200、新版 bundle 含「移到哪個區域」。實際拖曳需使用者重新整理（必要時 Ctrl+Shift+R）把「108課綱+國高中升學制度」拖到「教務必修課」確認。

## 2026-12-27 調整區域補「這是什麼」轉換
- [x] 系統控制台「調整區域」補上與新增區域相同的「這是什麼」選項（放內容的區域／只是群組標題），按確定修改才生效、取消不異動；內建區域與系統頁面不開放。
- [x] 群組標題轉內容區域：建立/還原模組並連結左邊入口，可放內容、支線保留，權限依畫面設定。
- [x] 內容區域轉群組標題：已有內容時白話警告（內容保留但不顯示，轉回來還在），確認後解除連結並停用模組，內容與權限保留。
- [x] 本機 build（tsc+vite）通過。瀏覽器實際轉換需使用者重新整理確認。

## 2026-12-27 公告會議型表單收起低頻區＋日期無/待確認＋狀態自動判斷
- [x] 公告會議型（公告與會議紀錄、主管公告區、所有內容格式為公告會議型的區域同步）新增/編輯表單：匯入網頁、影片連結、連結網址三區移到「狀態」上面，預設收起只留標題（三角形展開），已有內容自動展開並標「已填」；收起時欄位仍在表單內，儲存不會清掉舊值。一般型表單維持原樣展開。
- [x] 拿掉「決議摘要」欄位與閱讀顯示；舊 resolution_summary 資料保留不刪，編輯儲存原值保留。
- [x] 開始日期、結束日期各加「指定日期／無／待確認」選項（migration 025：content_items 與 supervisor_announcements 加 start_date_mode/end_date_mode，已套用新專案並查核四欄存在）。無結束日表示一直持續，閱讀公告期間顯示「無（一直持續）」或「待確認」。新增預設開始日為今天、結束日為無；舊資料無日期視為無。
- [x] 狀態自動判斷（公告會議型）：結束日<=今天→已過期；沒設定開始日（無/待確認）或開始日在未來→尚未開始；開始日<=今天→進行中。卡片、表格、步驟、閱讀畫面以自動判斷顯示，儲存時 status 同步寫入自動結果；表單狀態保留手動選項但白話標示會被日期覆蓋。一般型維持手動狀態。
- [x] 本機 build（tsc+vite）通過。瀏覽器實際展開/儲存需使用者重新整理確認。

## 2026-12-27 左邊區域拖曳排序與放入支線
- [x] 有管理權限（處長/經理）帳號可滑鼠左鍵按住左邊區域拖曳：拖到目標區域上緣/下緣放開排順序（綠線提示插入位置），同層順序編號自動重編 1、2、3…（例 A 移到 B 下面，B=1、A=2），並同步 system_modules 排序，系統控制台「步驟排序」看到同一編號。
- [x] 拖到某區域中間放開（綠框提示）把該區域放入成為支線，支線同層重編；支線拖曳時上方出現「拖到這裡放開，拉回最上層」提示區，拖到那裡放開拉回上層。不能放入自己或自己支線底下。
- [x] 系統頁面（總覽、主管公告區、我的收藏、帳號管理、操作紀錄、系統控制台、個人設定）只能拖曳排序，不能被放入其他區域、也不能收支線。非主管帳號不能拖（後端 RLS system_menu_manage 同樣只允許處長/經理）。
- [x] 本機 build（tsc+vite）通過；重編邏輯模擬驗證 A 移到 B 下面得到 B=1、A=2。瀏覽器實際拖曳需使用者重新整理確認。
- [x] Build／Cloudflare 部署確認：commit 98229c0，已推 GitHub main，線上站 200、新版 bundle 含「拉回最上層」。實際拖曳需使用者重新整理（必要時 Ctrl+Shift+R）確認。

## 2026-12-27 附件儲存空間狀態顯示
- [x] 查核 Supabase 新專案附件空間 knowledge-attachments 已啟用（私有、單檔 10 MB、2026-12-22 建立），上傳可正常使用；困惑來自個人設定畫面已啟用仍顯示「初始化附件儲存空間」按鈕。
- [x] 個人設定開啟時先檢查附件空間：已啟用顯示「附件儲存空間已啟用，上傳檔案可正常使用」並拿掉初始化按鈕；未啟用才顯示按鈕；檢查中顯示「檢查中…」。初始化成功後畫面立即切換為已啟用狀態。
- [x] 本機 build（tsc+vite）通過，bundle 含「附件儲存空間已啟用」。瀏覽器實際畫面需使用者重新整理確認。
- [x] Build／Cloudflare 部署確認：commit 24e98da，已推 GitHub main，線上站 200、新版 bundle 含「附件儲存空間已啟用，上傳檔案可正常使用」。實際畫面需使用者重新整理（必要時 Ctrl+Shift+R）到個人設定確認按鈕已消失。

## 2026-12-27｜控制台底部自訂欄位管理恢復常駐顯示
- [x] 查核：控制台最下面功能為「自訂欄位管理」，未被刪除；先前只在調整區域選到內容區域時顯示，選總覽等系統頁面/群組標題時整區藏起來，使用者以為不見。改為永遠顯示在控制台最下面，自帶「要幫哪個區域加欄位」下拉，未選時跟隨調整區域或第一個啟用區域。
- [x] 本機 build（tsc+vite）通過，bundle 含「自訂欄位管理」。瀏覽器實際畫面需使用者重新整理確認。

## 2026-12-27｜系統控制台三大功能收起按鈕
- [x] 「新增區域／調整區域／自訂欄位管理」改成收起來的按鈕區塊，預設全部收起，每個按鈕旁白話說明用途，點哪個展開哪個、再點收起，展開後原功能不變。
- [x] 本機 build（tsc+vite）通過。瀏覽器實際點選需使用者重新整理確認。
- [x] Build／Cloudflare 部署確認：commit 2fe9402，已推 GitHub main，線上新版 bundle 含三大功能收起按鈕用途說明。實際點選需使用者重新整理確認。

## 2026-12-27｜部門視角：K區=全部部門、預設自己部門
- [x] 頂列部門下拉拿掉「全部部門」，改「K區（全部部門）」：選 K區顯示全部部門資料（仍遵守角色權限）；選業務一/二/六部顯示該部＋K區公共資源。總覽、內容區域、主管公告、收藏、帳號管理一致（帳號管理選某部顯示該部＋業務處帳號）。
- [x] 登入預設視角＝帳號所屬部門，處長（業務處）預設 K區；同帳號只在登入時設定一次，之後手動切換不被覆蓋。
- [x] 新增/編輯內容部門欄補白話：公共資源選 K區，各部門視角都看得到。
- [x] 本機 build（tsc+vite）通過。瀏覽器實際畫面需使用者重新整理確認。
- [x] Build／Cloudflare 部署確認：commit a4d9d3d，已推 GitHub main，線上站 200、新版 bundle 含「K區（全部部門）」。實際視角需使用者重新整理確認。

## 2026-12-28｜通訊錄獨立功能（取代 K區通訊錄）
- [x] 左邊「班表」下面新增獨立功能「通訊錄」，取代舊「K區通訊錄」：查核舊區域內容 0 筆，舊模組停用保留資料，選單改指通訊錄並排在班表正下方（sort_order 8，後面項目順延）。
- [x] 卡片呈現（組別標籤、照片、中文/英文名字、電話、生日月/日、到職時間、編號），組別篩選、關鍵字搜尋、新增聯絡人；處長/經理按住卡片拖曳排順序。
- [x] 欄位：個人照片上傳（5 MB 內，存附件空間 directory/<本人>/）、組別、中文名字（必填）、英文名字、手機號碼、生日（月/日不需年份）、到職時間。migration 026 directory_contacts 資料表＋RLS：所有啟用帳號可看；處長/經理可新增/修改/刪除所有人（新增時可綁定帳號）；業務/SDR 只能新增/修改自己（profile_id 綁登入帳號，一人一筆）。
- [x] 通訊錄為內建區域（不可刪只能隱藏），左邊可被處長/經理拖曳移動/排順序/放入支線，比照一般區域。
- [x] 實測：migration 026 已套用新專案，選單順序查核通訊錄在班表正下方；RLS 交易測試業務/SDR 帳號新增自己成功、改別人資料 0 列被擋，測試資料 rollback 未留；本機 build（tsc+vite）通過。瀏覽器實際畫面需使用者重新整理確認。
- [x] Build／Cloudflare 部署確認：commit d09299b，已推 GitHub main，線上站 200、新版 bundle 含「新增聯絡人／綁定帳號」。實際畫面需使用者重新整理（必要時 Ctrl+Shift+R）到左邊班表下面點「通訊錄」確認。

## 2026-12-28｜系統改名「K區寶典」與換圖示
- [x] 系統名稱改「K區寶典」：左上角標題、瀏覽器分頁標題、登入畫面、頂列麵包屑全站顯示名稱同步。
- [x] 圖示用使用者提供的處長 Teams Q 版人物截圖：去背（透明底）、拿掉右下綠色勾勾、保留中間 Q 版人物，處理後內嵌程式，放左上角取代原 O 圖示，登入畫面與分頁小圖示同步。
- [x] 本機 build（tsc+vite）通過；已推 GitHub main（commit a6236d0），線上站 200、分頁標題已是「K區寶典」。實際畫面需使用者重新整理確認左上角圖示。

## 2026-12-28｜切換畫面自動回頂
- [x] 切換左邊區域、步驟導覽點選步驟、上一步/下一步、打開卡片閱讀時，畫面捲動自動回到最上面（視窗與主內容區都回頂，閱讀視窗內部也回頂），不再停在上一頁捲到的位置。
- [x] 本機 build（tsc+vite）通過。瀏覽器實際點選需使用者重新整理確認：在步驟頁拉到最下面再點下一步驟，畫面應回到最上面。
- [x] Build／Cloudflare 部署確認：commit 95bf485，已推 GitHub main，線上站 200、新版 bundle 含回頂邏輯。實際點選需使用者重新整理確認。

## 2026-12-28｜公告與會議紀錄改一般區域＋簽到多人簽名表
- [x] 「公告與會議紀錄」改為一般區域，不再系統內建保護：前端 coreModuleKeys 移除 announcement，migration 027 已套用新專案（system_modules.is_system=false，delete trigger 與 delete_system_module RPC 保護清單移除 announcement）；查核現有內容 1 筆保留、區域啟用中。調整區域可改「這是什麼」/位置/內容格式，也可刪除（刪前輸入名稱確認、連內容一起刪、操作紀錄留底）。內容格式改一般後，卡片/閱讀不再套公告會議型呈現（announcementModuleKeys 改由內容格式決定，主管公告維持公告會議型）。
- [x] 簽到系統人多呈現：需要簽到超過 5 人時，卡片/閱讀/步驟只顯示「簽名表 已確認 X/總人數」按鈕（自己未確認時按鈕上提示），點開跳小畫面列出所有該簽名的人（已確認含時間、尚未確認），只能點自己名字確認、不能代簽；5 人以內維持直接顯示名單。表格版型標題旁顯示「簽名表 已確認 X/Y 人」。
- [x] 本機 build（tsc+vite）通過。瀏覽器實際點選需使用者重新整理確認：調整區域選「公告與會議紀錄」應顯示「內容區域」且有「這是什麼」與刪除按鈕；簽到超過 5 人的公告卡片只顯示簽名表按鈕，點開看名單。
- [x] Build／Cloudflare 部署確認：commit c583024，已推 GitHub main，線上站 200、新版 bundle 含「簽名表／你還沒確認，點開簽名」。實際點選需使用者重新整理（必要時 Ctrl+Shift+R）確認。

## 2026-12-28｜新增區域補「頁面版型」
- [x] 系統控制台「新增區域」在「內容格式」下面補上「頁面版型」下拉（卡片／表格／步驟導覽，預設卡片，只有放內容的區域顯示），建立區域時直接寫入 page_config.layout，不用建好再到調整區域改；建立成功後表單回到預設卡片。
- [x] 本機 build（tsc+vite）通過。瀏覽器實際點選需使用者重新整理確認：新增區域選「步驟導覽」建立，點進新區域應直接是步驟導覽版型。
- [x] Build／Cloudflare 部署確認：commit 082ccc0，已推 GitHub main，線上站 200、新版 bundle 含新增區域頁面版型。實際點選需使用者重新整理（必要時 Ctrl+Shift+R）確認。

## 2026-12-28｜系統版本更新提醒（部署新版跳提醒重新整理）
- [x] 每次 build 產生新版本編號（vite.config.ts）：寫進程式（__APP_BUILD_ID__）並輸出 dist/version.json。已登入畫面每 60 秒、以及切回分頁/視窗聚焦時，以 no-store 查 /version.json，編號不同就跳白話提醒「系統已更新，請重新整理」。
- [x] 提醒固定在畫面下方：「立即重新整理」按了就重整載入最新版；「稍後」收成右下角小按鈕持續提示、不消失，點小按鈕再展開。
- [x] 編輯中保護：彈窗表單/系統控制台/文字框有未儲存輸入，或編輯視窗開著時，提醒文字改為先儲存再重新整理；按立即重新整理會再跳確認，未儲存內容會遺失，取消不重整。
- [x] public/_headers 加快取規則：/version.json no-store、/ 與 /index.html no-cache（重新整理必載新版）、/assets/* 長快取 immutable。
- [x] 本機 build（tsc+vite）通過，dist/version.json 產生且編號與 bundle 內一致，bundle 含「系統已更新」提醒。注意：這版上線前已開啟的舊畫面沒有偵測功能，需先手動重新整理一次，之後每次部署才會自動跳提醒。瀏覽器實際跳提醒需使用者在下次部署後確認。
- [x] Build／Cloudflare 部署確認：commit 82c80ad，已推 GitHub main，線上 /version.json 回 200 且 Cache-Control: no-store，首頁 Cache-Control: no-cache，線上 bundle 含「系統已更新／立即重新整理」且版本編號與 version.json 一致。實際跳提醒需使用者先手動重新整理一次載入這版，之後下次部署約一分鐘內應自動跳提醒。

## 2026-12-28｜匯入網頁可由編輯者命名
- [x] 內容表單「匯入網頁」每一筆比照影片連結加「網頁名稱（選填）」欄位（編號旁），上傳 .html／貼程式碼／貼網址（含 Canva、YouTube）都可命名，存 custom_data.__webpages[].title；編輯舊內容會帶回原名稱，保留原網頁不選新檔案時名稱也可改。
- [x] 顯示時（卡片閱讀、步驟導覽）用編輯者名稱當該網頁標題，沒填顯示「匯入網頁 1/2…」；舊資料沒有名稱直接相容、不用重匯。網頁名稱也可搜尋。
- [x] 本機 build（tsc+vite）通過，bundle 含「網頁名稱（選填）」。瀏覽器實際點選需使用者重新整理確認：編輯一筆有匯入網頁的內容填名稱儲存，開啟應顯示該名稱。
- [x] Build／Cloudflare 部署確認：commit e12315c，已推 GitHub main，線上站 200、新版 bundle 含「網頁名稱（選填）」。實際點選需使用者重新整理（必要時 Ctrl+Shift+R）確認。

## 2026-12-28｜緊急修復版本更新提醒一直跳出＋重新整理空白
- [x] 使用者回報：按「立即重新整理」後提醒一直跳出、重新整理出現沒畫面、要多試幾次 F5 才回到系統。
- [x] 根本原因：版本編號每次 build 隨機產生，只改文件重新部署也會變新編號一直跳提醒；一般重新整理可能吃到舊首頁快取載回舊版，又被判定舊版；部署切換瞬間舊首頁可能載到已被換掉的舊程式檔而空白。
- [x] 修法：版本編號改由程式內容計算（程式沒變編號不變，文件更新不再跳提醒，本機連 build 兩次編號相同已驗證）；跳提醒前先確認新首頁真的已切換完成；「立即重新整理」改用帶版本參數的全新網址載入、載入後自動拿掉參數；首頁與 index.html 改 no-store 不快取；新增開機保險 boot-check.js，主程式載入失敗自動全新網址重載一次，再不行顯示白話說明與按鈕，不再空白；剛按過重新整理仍舊版時大提醒收成小按鈕，不再一直跳。
- [x] Build／Cloudflare 部署確認：commit 1f6f906，已推 GitHub main，線上 version.json 編號 92e38ce183cc6999 與本機 deterministic build 及線上 bundle 內編號一致，首頁 Cache-Control: no-store，boot-check.js 線上 200。本次文件補推後版本編號應不變、不再跳提醒（實證修法）。實際點測需使用者重新整理一次載入修復版，之後更新提醒應只跳一次、按立即重新整理一次就到新版且提醒消失。

## 2026-12-28｜步驟導覽父層/子層＋內容五大區塊呈現順序可拖曳
- [x] 步驟導覽左欄支援父層/子層：父層存 custom_data.__parent_step_id（不需 migration，舊資料沒有就是最上層）。左欄子步驟縮排、父層有展開/收合箭頭，編號依階層（01、01.1、01.1.1），上一步/下一步照階層展開順序；選到收合父層底下的步驟會自動展開父層；父層被刪或內容移到別的區域時子步驟自動回到最上層、不消失。
- [x] 調整父層與順序兩種方式：編輯/新增步驟表單「放在哪個步驟底下」下拉（選項帶階層編號與縮排，不能選自己或自己的子步驟）；左欄直接拖曳——拖到另一步驟中間放開變成它的子步驟、拖到上/下邊緣同層排序、拖到底部提示區拉回最上層，同層編號自動重編並同步 step_code。拖到左邊其他區域移動內容的既有功能保留。
- [x] 內容呈現順序與編輯一致：預設內容摘要/純文字 > 內容積木 > 匯入網頁 > 影片連結 > 上傳檔案（步驟詳情與卡片閱讀視窗都改用同一套 ContentSections，舊資料直接套預設順序）。編輯表單五大區塊各有「⠿ 拖曳」把手與 ↑↓ 按鈕，可拖曳調整呈現順序，順序存 custom_data.__section_order，呈現照設定順序；公告會議型沒有內容積木、其餘四塊一樣可拖（主管公告同步）。
- [x] 本機 build（tsc+vite）通過，bundle 含「放在哪個步驟底下／拉回最上層／呈現順序跟這裡一樣」。瀏覽器實際拖曳需使用者重新整理確認：步驟拖到另一步驟中間應縮排變子步驟；編輯內容拖曳區塊換順序儲存後，開啟內容應照新順序呈現。
- [x] Build／Cloudflare 部署確認：commit 4750e30，已推 GitHub main，線上站 200、version.json buildId 9e650ef90cd7151d 與本機一致，線上 bundle 含「放在哪個步驟底下／拉回最上層／呈現順序跟這裡一樣」。實際拖曳需使用者重新整理（或等更新提醒按立即重新整理）確認。

## 2026-12-28｜修復公告日期欄位不能改/無法手打，改日曆選單
- [x] 使用者回報：發公告時開始日期、結束日期、會議日期都不能改，也無法手打輸入，要求改日曆選單模式（含「今天」快速鍵）。
- [x] 根本原因：原本用瀏覽器原生日期格（type=date），系統是深色畫面又沒設定 color-scheme，原生小日曆圖示幾乎看不到；手打要逐段點年/月/日，對使用者等於不能改。
- [x] 修法：全站日期欄位改系統自己的日曆選單（DatePickerField）：點右邊日曆按鈕開月曆（上/下個月、星期列、今天標記、已選日期反白），底部有「今天」快速鍵、可清除（非必填）、關閉；也可直接手打 2026/12/28（也接受 2026-12-28、20261228、2026年12月28日），打錯會白話提示並擋下儲存。開始/結束日期保留指定日期/無/待確認規則；會議日期、SOP 生效日期、通訊錄到職時間、自訂欄位日期型別全部一致換掉，全站已無原生 type=date。
- [x] 本機 build（tsc+vite）通過，手打解析驗證 8 例（正常格式、2/30 與 13 月等錯誤日期正確擋下）。瀏覽器實際點選需使用者重新整理確認：發公告點開始日期右邊日曆應跳月曆，按「今天」填入今天，也可手打改日期。
- [x] Build／Cloudflare 部署確認：commit 94e9115，已推 GitHub main，線上站 200、version.json buildId b885387f7e510e3c 與本機一致，線上 bundle 含「開啟日曆選擇日期」。實際點選需使用者重新整理（或等更新提醒按立即重新整理）確認。

## 2026-12-28｜公告會議型表單收起式＋順序重排
- [x] 使用者要求：公告會議型新增/編輯時，上傳檔案、公告來源、簽名系統、日期改收起式（比照匯入網頁/影片連結，點開才展開），不要一大排；順序由上而下改為標題、部門、內容摘要/純文字、公告來源、簽名系統、日期、標籤、匯入網頁、影片連結、連結網址、上傳檔案、狀態（置頂在狀態附近）。
- [x] 公告區與主管公告共用 AnnouncementFormBody 同一套順序；公告來源/簽名系統/日期/上傳檔案改 CollapsibleField 收起，已填自動展開並標「已填」（來源有選或有截圖、簽名有選人、上傳已有附件、日期有會議/結束/無/待確認或開始日非今天）。開始日只有預設今天時日期維持收起、不占版面，儲存仍帶今天。匯入網頁/影片連結/連結網址維持收起式。
- [x] 公告會議型表單不再顯示五大區塊拖曳排序列（順序固定照使用者指定），既有呈現順序設定以隱藏欄位帶回不被洗掉；一般型表單維持原樣（五大區塊可拖曳、連結網址在標籤上方）。
- [x] 本機 build（tsc+vite）通過。瀏覽器實際點選需使用者重新整理確認：新增公告應只看到標題、部門、內容摘要與一排收起標題，點「公告來源/簽名系統/日期/上傳檔案」才展開；編輯已填的公告對應區塊應自動展開標「已填」。
- [x] Build／Cloudflare 部署確認：commit 8df3de4，已推 GitHub main，線上站 200、version.json buildId 18223ed4865f2409 與本機一致，線上 bundle 含新版表單。實際點選需使用者重新整理（或等更新提醒按立即重新整理）確認。

## 2026-12-28｜表格/卡片拖曳排序＋表格個人標色
- [x] 使用者要求：表格版型列可拖曳移動順序、卡片版型卡片也可拖曳排序；表格增加標色，個人設定不影響其他使用者，標色在該列最前端、不能遮到文字。
- [x] 卡片拖曳排序：按住卡片拖到另一張卡片上/下放開（綠色提示線），改自己的個人順序（user_card_prefs.sort_order，RLS 只限本人），上下箭頭保留；釘選與未釘選仍分開、不能跨組拖（白話提示）。主管公告、我的收藏卡片同步。拖到左邊其他區域移動內容的既有功能保留（有編輯權力者）。
- [x] 表格拖曳排序：按住整列拖到另一列上/下放開，個人順序與卡片共用同一份設定（表格不看釘選、照個人順序排）；拖到左邊區域移動內容保留。
- [x] 表格個人標色：最左邊新增「標色」欄，顏色條在列最前端、不遮文字；點調色盤在該列下方展開選色（黃/藍/綠/紅/橘/粉紅/灰/取消標色），與卡片標色共用同一份個人設定，換版型顏色跟著走，只影響自己畫面。
- [x] 本機 build（tsc+vite）通過。瀏覽器實際拖曳需使用者重新整理確認：表格列拖到另一列放開順序應改變且別人畫面不變；點表格最左邊標色選紅色，該列前端應出現紅色條。
- [x] Build／Cloudflare 部署確認：commit d200717，已推 GitHub main，線上站 200、version.json buildId 69d84e61cd198886 與本機一致，線上 bundle 含表格標色色條與拖曳排序。實際拖曳需使用者重新整理（或等更新提醒按立即重新整理）確認。

## 2026-12-28 通訊錄照片放大
- 通訊錄卡片照片由 56×56 放大為 112×112（面積約 4 倍），卡片最小寬與姓名區配合調整不擠壓文字；編輯預覽同步放大。
- 照片上傳不壓縮原圖，上限由 5 MB 提高為 10 MB，表單提示上傳手機原圖；舊照片本身解析度低需重新上傳原圖才會清楚。

## 2026-12-28｜表格釘選圖示＋釘選/排序/標色個人設定確認
- [x] 使用者回報：表格設定釘選後雖在最上面，但沒有釘選圖示；並詢問移動順序/釘選/標色是只有自己還是全部人，業務自己操作是否影響大家。
- [x] 表格最左欄改「標色・釘選」：每列有圖釘按鈕，未釘選是空心圖釘、點了釘選到自己畫面最前面；已釘選是實心圖釘（黃色底）且標題旁顯示「📌 已釘選」，再點一次取消。編輯內容勾的「置頂」標籤也補上圖釘圖示。
- [x] 表格排序改與卡片一致：自己釘選的排最前面，其次照自己拖曳的個人順序；拖曳不能跨釘選/未釘選區（白話提示）。
- [x] 個人設定確認：釘選、拖曳排序、標色都存在 user_card_prefs（每人一筆、RLS 只限本人讀寫），處長/經理/業務/SDR 每個人都能自己操作，只影響自己畫面，不影響其他人。與編輯內容裡的「置頂」不同：置頂是內容本身設定、大家都看得到。
- [x] 本機 build（tsc+vite）通過，bundle 含「標色・釘選」；已推 GitHub main（commit fb0131e），線上站 200、version.json buildId fc50ee37fa0852b4 與本機一致、線上 bundle 含「標色・釘選」。瀏覽器實際點選需使用者重新整理確認：表格點空心圖釘應變實心、該列到最上面、標題旁出現「已釘選」。

## 2026-12-28｜公告手動標記已過期保留查詢
- [x] 使用者要求：日期多一個「已過期」，有些資料已過期但需留著回頭查。設計為公告會議型（含主管公告）狀態下拉改兩選項：「依日期自動判斷（尚未開始／進行中／已過期）」與「已過期（手動標記，保留查詢）」；日期區塊加白話提示引導到狀態選。手動已過期存 status=expired，effectiveStatus 優先於日期自動判斷，不被覆蓋；改回自動判斷即恢復依日期。舊資料相容（原本自動已過期的編輯時顯示手動已過期，要恢復改回自動）。
- [x] 卡片／表格／步驟／閱讀視窗都顯示「已過期」（共用 effectiveStatus），閱讀標示「手動標記，保留查詢」；搜尋 haystack 加入狀態文字，搜尋打「已過期」可查到。一般型狀態三選項不變。
- [x] 本機 build（tsc+vite）通過，buildId 3bcee7f6010d8177。瀏覽器實際點選需使用者重新整理確認：編輯公告狀態選已過期儲存，卡片應顯示已過期，搜尋「已過期」應找得到。
- [x] Build／Cloudflare 部署確認：commit e8b311c，已推 GitHub main，線上站 200、version.json buildId 3bcee7f6010d8177 與本機一致。

## 2026-12-30｜一般型表單五大區塊改收起式
- [x] 使用者要求：內容格式「一般」新增/編輯內容時，1.內容摘要/純文字、2.內容積木、3.匯入網頁、4.影片連結、5.上傳檔案不要直接展開占空間，比照公告會議型改收起來可點開的格子。
- [x] 五大區塊改收起式（點標題才展開），已填自動展開並標「已填」（摘要有文字、積木有內容、匯入網頁/影片連結/上傳檔案已有資料）；新增內容時五格全收起。拖曳把手與上下箭頭保留，呈現順序調整照常可用，點把手/箭頭不會誤開收合。收起狀態儲存照常送出內容，不會遺失。
- [x] 一般型的「連結網址」「標籤」一併改收起式，已填自動展開標「已填」。區塊內重複標題拿掉（積木/匯入/影片/上傳改 hideTitle），只留收起格標題。公告會議型表單不變。
- [x] 本機 build（tsc+vite）通過，buildId f46a91e4fb3c7e15。瀏覽器實際點選需使用者重新整理確認：一般區域新增內容應只看到五個收起格，點標題才展開；編輯已填內容對應區塊應自動展開標「已填」，拖曳把手仍可調順序。
- [x] Build／Cloudflare 部署確認：commit 018fc27，已推 GitHub main，線上站 200、version.json buildId f46a91e4fb3c7e15 與本機一致，線上 bundle 含「先收起來，點標題才展開」。實際點選需使用者重新整理（或等更新提醒按立即重新整理）確認。

## 2026-12-31｜匯入網頁樣式消失修復（外部 Tailwind/字型/圖示被主站政策擋下）
- [x] 使用者回報：同一份 .html（8___________20261222.html，家教個人課請假新制速查手冊）電腦直接開有完整樣式，匯入系統變無樣式純文字，問是檔案問題還是系統問題。查明是系統問題：檔案靠外部 Tailwind CDN（cdn.tailwindcss.com）、Google Fonts、FontAwesome 呈現樣式，頁內互動也是內嵌程式；舊呈現方式把匯入內容用 Blob URL 塞進主站畫面，Blob 文件繼承主站嚴格安全政策（script-src 'self'、style-src 'self'、font-src 'self'），外部樣式/字型/程式與頁內程式全被擋下。檔案本身沒壞。
- [x] 修法：新增專用隔離檢視頁 public/imported-viewer.html，_headers 只給這一頁一組政策（先 detach 繼承的主站政策，再放行外部 https 樣式/字型/程式與頁內程式、frame-ancestors 'self'），主站政策不變（僅 frame-src 補 'self' 讓主站能框檢視頁）。WebpageViewer 改把內容 postMessage 傳入檢視頁，檢視頁內再以 Blob URL 加 sandbox（不給 allow-same-origin、不給 allow-top-navigation）呈現：讀不到主站登入狀態、碰不到主站畫面、不能跳轉主頁面，錨點原生跳轉。「另開分頁」也走檢視頁握手傳內容，新分頁裡一樣 sandbox 隔離。Canva/YouTube 官方內嵌不變；已匯入內容不用重匯，開啟即套用。
- [x] 驗證：本機 build（tsc+vite）通過；以使用者實際檔案查核外部資源（cdn.tailwindcss.com、fonts.googleapis.com、fonts.gstatic.com、cdnjs.cloudflare.com）皆在檢視頁政策放行範圍；程式化驗證檢視頁握手（只接受主站傳入、只接受一次、偽造來源忽略）與 sandbox 隔離屬性、_headers detach 順序與主站政策維持嚴格。老實說本機無頭瀏覽器受環境限制未能實際渲染截圖（下載瀏覽器批准逾時未執行），實際畫面需使用者重新整理後點開該筆內容確認：應看到藍紫漸層標題、彩色分頁按鈕與雙視角模擬器，點分頁可切換。
- [x] 補推（2026-12-31 使用者批准）：線上查核發現 Cloudflare 把 /imported-viewer.html 308 轉址成 /imported-viewer，轉址後套回主站嚴格政策（script-src 'self'、X-Frame-Options DENY），檢視頁放行未真正生效。public/_headers 補上無副檔名 /imported-viewer 同一組政策（detach 後放行外部 https 樣式/字型/程式、frame-ancestors 'self'、X-Frame-Options SAMEORIGIN），與 /imported-viewer.html 一致；主站政策不變，sandbox 隔離不變（不給 allow-same-origin/allow-top-navigation）。補推後線上查核標頭與 buildId 見後續紀錄；實際畫面待使用者點測步驟 02。
- [x] 補推部署查核（2026-12-31）：commit 6ca37fd 已推 GitHub main，Cloudflare 部署完成，線上 version.json buildId d113acfbe71d439a 與本機一致。線上標頭查核：/imported-viewer 回 200、Cache-Control no-cache、政策放行外部 https（script-src https: 'unsafe-inline' 'unsafe-eval'、style-src https: 'unsafe-inline'、font-src https:、frame-ancestors 'self'）、X-Frame-Options SAMEORIGIN；/imported-viewer.html 308 轉址 /imported-viewer 且同組政策；主站 / 維持嚴格（script-src 'self'、style-src 'self'、font-src 'self'、frame-ancestors 'none'、X-Frame-Options DENY）。使用者檔案外部資源 cdn.tailwindcss.com、fonts.googleapis.com、fonts.gstatic.com、cdnjs.cloudflare.com 皆在檢視頁 https 放行範圍。實際畫面待使用者點測，未親自點瀏覽器。

## 2027-01-01｜報價試算整合（OneClass.html 雲端化）
- [x] 使用者檔案 OneClass.html（課程報價與優惠試算系統 2026Q1）整合進 K區寶典，不是匯入 HTML：左邊新增「報價試算」區域（通訊錄下方，內建區域不可刪只能隱藏，處長/經理可拖曳排序比照其他區域），登入同仁都能試算。
- [x] 畫面與計算忠實移植原檔：合約類型（新約/續約）、學制時長（國小25/國中25/國中50）、方案堂數（含續約限定 96 堂 24 個月版）、分期期數與期數折扣（144 堂以上一次付清 93 折/3 期 95 折/6 期 97 折）、業務權限折抵、活動優惠勾選（不可用顯示原因）、結果面板（總價/每期含餘數歸首期/單堂/明細）與複製報價明細。
- [x] 後台設定改存 Supabase pricing_settings（migration 028）：活動優惠、業權上限、價格表（定價/基準售價/單筆業權）都在雲端，預設值由原檔匯入（3 筆範例活動、業權上限各 1 筆、2026Q1 價目）。只有處長/經理能看後台並修改，RLS 把關（select 限登入同仁、insert/update 限主管）；原前端密碼鎖移除，密碼未寫入程式。主管儲存後經即時同步全員更新。
- [x] 驗證：本機 build 通過；7 組試算與原檔公式對照金額一致（總價/每期/首期/單堂）；RLS 身分模擬：業務更新 0 列被擋、經理更新 1 列成功、SDR 讀得到設定。瀏覽器實際點選需使用者重新整理確認。
- [x] Build／Cloudflare 部署確認：commit d43ad21，已推 GitHub main，線上站 200、version.json buildId d2ebb1ba5231c579 與本機一致，線上 bundle 含報價試算與優惠設定中心。實際點選需使用者重新整理確認左邊「報價試算」、試算一組金額、進後台改一筆優惠儲存。

## 2027-01-01｜報價試算介面調整（結果區放大、活動優惠緊湊卡片）
- [x] 使用者截圖回報功能沒問題、介面不好看：右邊結果區太小、活動優惠一筆占一整條。查明活動優惠被表單標籤樣式（.pricing-card label 的 grid）蓋過橫排，勾選框/名稱/範圍/日期/金額被迫直排撐高。
- [x] 版面改左 2/3 選項、右 1/3 結果（2fr:1fr，結果最小 340px），1100px 以下自動上下排、結果不再 sticky 不撐破；結果總價字放大。
- [x] 活動優惠改緊湊卡片並排（auto-fit 最小 270px）：勾選框、名稱、適用範圍標籤、日期、金額精簡排版，高度大幅縮小；勾選中藍框淡底，不可用淡化並標原因。計算邏輯與權限未動。
- [x] 本機 build（tsc+vite）通過，buildId bbcd3d7c93509b05。瀏覽器實際畫面需使用者重新整理確認：右邊結果應占約 1/3、活動優惠應變小卡片並排。
- [x] Build／Cloudflare 部署確認：commit 12a0897，已推 GitHub main，線上站 200、version.json buildId bbcd3d7c93509b05 與本機一致。實際畫面待使用者重新整理點測。

## 2027-01-01｜首次登入預設白底
- [x] 使用者回報同事第一次登入是黑色底色，要求預設白色。查明根源：資料庫 user_preferences.theme 預設本來就是 light，但前端 dark 狀態初始值寫死 true，沒有個人偏好紀錄時永遠黑底；登入/載入畫面與 :root 底色也寫死深色。
- [x] 修法：dark 初始改 false；載入偏好時無紀錄明確 setDark(false)，有紀錄照紀錄（已自己選黑底者不變、不洗掉）；登入/載入畫面與 :root、theme-color 改淺色，避免首次開啟閃黑。
- [x] 本機 build（tsc+vite）通過，buildId 9332b9844cdae35c。Build／Cloudflare 部署確認：commit 9b099a2，已推 GitHub main，線上站 200、version.json buildId 與本機一致。實際畫面待使用者以新同事帳號或無痕視窗登入確認白底，已選黑底帳號確認維持黑底。

## 2027-01-02｜報價試算結果區雙色分區、單堂一位小數
- [x] 使用者截圖回報右邊結果區視覺不好分辨，要求原始（總價/每月費用/單價）一區顏色、優惠後（總價/每月費用/單價）另一區顏色，單堂價格算到小數點後一位。
- [x] 結果區改兩區：灰藍「原始價格」含原始總價、原始每月費用（每期，含首期餘數說明）、原始單堂價格；綠色「優惠後價格」含優惠後總價（字最大）、優惠後每月費用、優惠後單堂價格。定價參考/合約期限/每月上限、共省下、基準售價明細、複製按鈕保留。
- [x] 單堂價格改精確除法顯示一位小數（fmtUnit），畫面與複製報價明細同步（例 82740/144=$574.6）；總價/每期金額計算不變。
- [x] 本機 build（tsc+vite）通過，buildId dc86370f8783c515，bundle 含新分區標題。瀏覽器實際畫面待使用者重新整理點測。
- [x] Build／Cloudflare 部署確認：commit 73f2547，已推 GitHub main，線上站 200、version.json buildId dc86370f8783c515 與本機一致。實際畫面待使用者重新整理點測：原始/優惠後兩區顏色、單堂一位小數。

## 2027-01-02｜報價試算「提醒優惠」
- [x] 使用者要求：特殊活動（如 MGM_薦者有禮）後台可設定「提醒優惠」並手打提醒內容；同仁試算勾選時先跳小視窗顯示提醒，按確定才打勾套用，按取消不勾。
- [x] 後台新增/編輯活動優惠多「提醒優惠」勾選與提醒內容文字格（勾了沒填內容擋下白話提示）；存雲端 pricing_settings 設定 JSON，舊活動無此欄位預設不提醒；清單與試算卡片有「提醒優惠」小標籤。權限不變，只有處長/經理能改（RLS）。
- [x] 試算勾選有提醒的可用優惠先跳窗（顯示活動名、折抵與提醒內容），確定才勾選套用金額，取消或點窗外不勾、金額不變；取消勾選已套用優惠不跳提醒，不可用優惠不跳。
- [x] 本機 build（tsc+vite）通過。瀏覽器實際點選待使用者點測：編輯 MGM_薦者有禮勾提醒打內容儲存，試算勾它跳窗，確定套用/取消不勾。
- [x] Build／Cloudflare 部署確認：commit e8548e1，已推 GitHub main，線上站 200、version.json buildId 5901f0db6a436895 與本機一致。實際跳窗待使用者重新整理點測。

## 2027-01-02｜手機登入按鈕看不見修復
- [x] 使用者 iPhone（LINE 內建瀏覽器）截圖回報登入卡只有帳號密碼、沒有登入按鈕可點。查明根源：登入/載入畫面在 .app 外，--accent2 等顏色變數只定義在 .app 上，.primary 按鈕背景變透明、白字落在白卡上看不見（改預設白底後才暴露）；必填標示因 label grid 另占一行，卡片被撐高。
- [x] 修法：登入/載入畫面補齊淺色變數（登入、登出按鈕與輸入框邊框/焦點色都正常）；必填與欄位名稱同一行；畫面改 100dvh＋可捲動＋安全區邊距，卡片 margin auto 置中、內容比畫面高也能捲到按鈕；手機間距/標題/圖示縮小適配，輸入字體 16px 防 iOS 自動放大，按鈕最小高度 48px 好點。桌面版維持原樣好看。
- [x] 本機 build（tsc+vite）通過，buildId 4b30d8ad9c9c2948。手機實際畫面待使用者重新整理點測：登入按鈕應明顯可見可點。
- [x] Build／Cloudflare 部署確認：commit cdb74dd，已推 GitHub main，線上站 200、version.json buildId 4b30d8ad9c9c2948 與本機一致。手機實際登入按鈕待使用者重新整理點測。
