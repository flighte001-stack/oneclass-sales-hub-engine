# 專案討論與異動紀錄

| 日期 | 執行者 | 類型 | 摘要 | 回溯點 / 狀態 |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-21 | Gemini + Easonli | 規格定案 | 完成帳號管理、核心控制台（黑白底/字級/2x2~5x5/回溯）、權限矩陣、新人教學、工作 SOP、公告與會議紀錄（含主管區隔離、全域搜尋、移除 MP3/MP4 上傳改外部連結） | `baseline-2026-12-21`（待建 Repo 與實作） |
| 2026-12-21 | GPT + Easonli | 規格更新 | 確認 director/manager 完全同權、可修改包含自己的職務、不設 system_admin、不提供永久刪除帳號、停用可恢復、Auth 管理密碼且不顯示最後登入時間；Supabase 工作帳號新 Organization 與 Tokyo Project 已建立。 | 已更新 SPEC；初始 Schema 待驗收 |
| 2026-12-21 | GPT + Easonli | 資料模型決策 | 使用者確認 director 的 `user_profiles.department_id` 允許 NULL；manager/business/sdr 必須指定三個有效部門之一。 | 決策已確認；Migration 尚未修改／套用 |
| 2026-12-21 | GPT + Easonli | AI 交接制度 | 新增 `docs/AI_PROGRESS_LOG.md` 作為唯一即時進度與交接入口；更新 HANDOFF_RULES，要求所有 AI 每完成一個步驟／段落立即回寫，開始工作前必讀，交接前更新下一步。 | Commit `d182b1c0c358fbcde223f4c34dddccd639997735` 建立進度檔；其餘文件同步更新中 |

| 2026-12-21 | GPT | 資料庫實作 | 修正並套用 001_init（7 表、角色／部門約束、RLS 啟用、索引與更新時間 triggers）；套用 002_policies（20 條 RLS policies、private role helpers、audit triggers）；套用 003_foreign_key_indexes（補齊外鍵索引）。 | Commits: 8c08862 / 014d3ec / 2d988e4；DB migrations 001/002/003 成功；真實 JWT 角色測試待完成 |

| 2026-12-21 | GPT | Auth 後端 | 新增並部署 `manage-users` 與 `bootstrap-first-director` Edge Functions；JWT 驗證開啟；帳號管理僅允許 active director/manager，首位 director bootstrap 僅允許已驗證工作 Email 且僅在空資料庫使用一次。 | GitHub commits 554f77b / 40c90f8；Functions ACTIVE；真實登入呼叫待首位帳號建立後測試 |

| 2026-12-21 | GPT | 前端第一版 | 建立 React 19 + TypeScript + Vite 骨架、登入／首次初始化、總覽、三大模組、主管公告、帳號管理、操作紀錄、個人偏好與搜尋；補充 README 與 CI workflow。 | commits fa7c990–d808df8；build 尚未驗收；CI 首次在 setup-node 因 npm cache/lockfile 失敗，已修正 workflow 但尚未取得重跑結果 |
| 2026-12-21 | GPT | 資料庫修正 | 新增 004 migration 移除 user_profiles audit trigger，避免 service-role Edge Function 寫入帳號操作時產生重複且 actor_id 為 NULL 的稽核資料；帳號管理函式自行寫入具 actor ID 的 audit log。 | Commit c6999c7；Migration 004 成功 |

| 2026-12-21 | GPT | 前端修正 | 修復 App.tsx 字面換行及設定頁 JSX；修正主管公告列表資料形狀；加入新人教學步驟排序及 SOP 版本／生效日／適用階段欄位；build script 改用 tsc --noEmit；CI 加入手動執行。 | Commits 22b6202、99b1ac7、27871f0、822b25e、6c98b77；GitHub 寫入成功，Build 尚未驗收 |

| 2026-12-21 | GPT | 前端收藏與篩選 | 串接 user_bookmarks 新增／取消收藏及我的收藏頁；加入部門、狀態、類型、日期篩選，擴充全域搜尋欄位；新增響應式樣式。 | Commits 56bb1c2、bc88c4b、3cb68ab、9c643b4、da81156、58dcc39、91945e2；Build 尚未驗收 |

| 2026-12-21 | GPT | 附件儲存 | 套用 Migration 005 Storage RLS；部署 manager-only setup-attachment-storage；前端支援多附件上傳、signed URL 下載、刪除時清理附件；限制 10 MB 與圖片／文件格式，不允許音訊／影片。 | Migration 005 成功；Function ACTIVE；Security Advisor 無 security issue；bucket 尚待首位主管登入後初始化，未做實際上傳測試 |

| 2026-12-21 | GPT | 附件空間安全修正 | setup-attachment-storage v2：若 bucket 已存在，先以 updateBucket 強制設為 private，並重新套用 10 MB 與允許 MIME 類型，避免誤用既有 public bucket。 | GitHub commit 2ba1b20；Supabase Function ACTIVE v2；尚未實際呼叫 |

| 2026-12-21 | GPT | 操作紀錄回溯 | Migration 006 將 user_preferences target_id 改為 user_id、role_permissions 改為 role:module；前端新增 content_items／主管公告回溯及本人偏好回溯，回復操作會留下新的 audit log。 | Commit 58b1f0b、586a210；Migration 006 成功；尚未端到端測試 |

| 2026-12-21 | GPT | 結構化內容與顯示設定 | 新增標題／文字／提醒／條列內容積木編輯器，支援新增、移除及排序；卡片密度 2x2–5x5 實際套用；全域字級 CSS 變數縮放。 | Commits 2742e3d、33f1316、93ec54c、5770ba2、7a190c7、0a1d9bb；Build 尚未驗收 |

| 2026-12-21 | GPT | 新人教學與公告閱讀體驗 | 新人教學改為左側步驟導覽／右側內容閱讀，步驟依排序自動編號並支援前後步驟；公告與會議卡片顯示日期、決議摘要及外部參考連結。 | Commits fdba32c、b9b9284、6e9eb13、48755da；Build 尚未驗收 |

| 2026-12-21 | GPT | 登入與帳號狀態修正 | 首次登入時保留已驗證 flighte001@gmail.com session 以完成首位 director bootstrap；其他無 profile 帳號登出；自我停用登出、自我職務變更重新載入 profile。 | Commits 2dc6f59、cd62c6c、cdbf265、12d662b；尚未端到端測試 |
| 2026-12-21 | GPT | 新人教學導覽／公告內容 | 新人教學左側步驟導覽與右側內容閱讀；公告卡片顯示會議日期、期間、決議摘要及外部連結。 | Commits fdba32c、b9b9284、6e9eb13、48755da；尚未 build 驗收 |
| 2026-12-21 | GPT | 前端互動功能 | 新增內容積木編輯器、收藏、篩選、附件上傳／簽名下載、卡片密度、全域字級與稽核回溯。 | Commits 2742e3d、56bb1c2、58dcc39、d677ac0、586a210、93ec54c、7a190c7；尚未 build 驗收 |

| 2026-12-21 | GPT | Build 驗收 | 修正 ContentList TypeScript props 型別並新增 src/vite-env.d.ts；GitHub Actions 執行 npm install、tsc --noEmit、vite build 全數成功。 | Commit 48348f6；Actions run 50812917825 SUCCESS |

| 2026-12-21 | GPT | 進度紀錄校正 | 重寫 AI_PROGRESS_LOG，統一反映 migrations 001–006、3 個 Edge Functions、前端功能、Build 成功結果及未完成上線關卡。 | Commit b867a46；GitHub 回寫成功 |

| 2026-12-21 | GPT | 圖片預覽與部署安全設定 | 圖片附件新增私有縮圖預覽；Cloudflare Pages 加入 CSP、安全標頭及 SPA fallback；最新 CI build 通過。 | Commits 7e5a652、e669c3b、e0848e7、6026e24；Actions run 50813354177 SUCCESS |

| 2026-12-21 | GPT | Cloudflare Pages 建置準備 | 加入 .nvmrc 固定 Node 22；README 記錄 Pages build 設定；最新 CI run 50813640222 成功。 | Commits 102ae92、c8eab45；Actions SUCCESS |


| 2026-12-21 | GPT | 首次部署與 Auth 帳號建立 | Cloudflare Pages 已成功部署 `oneclass-sales-hub-engine`（main；`npm run build`；`dist`；網址 https://oneclass-sales-hub-engine.pages.dev）。Supabase Auth 已建立並確認 `flighte001@gmail.com`，Auth user ID `8d4724b2-1dbc-4189-a1c8-22cb8e35f959`；`last_sign_in_at` 尚為 NULL，故首次登入及 director bootstrap 尚待驗收。 | Cloudflare 首次部署成功；Auth email confirmed；待首次登入、bootstrap、Storage 初始化及 E2E 測試 |


| 2026-12-22 | GPT-6 | 帳號與身份架構改版設計啟動 | 決議公司使用帳號＋密碼、無公司 Email、主管建立時直接設定密碼；eason=業務一部經理；不設 system_admin；處長跨三部門且 department_id=NULL。新增帳號改版設計文件並更新 SPEC。 | 僅完成設計與現況盤點；migration、functions、前端與端到端測試尚未開始 |

| 2026-12-22 | GPT-6 | Migration 007 username identity | 新增並套用 supabase/migrations/007_username_identity.sql：user_profiles.username、lowercase alphanumeric CHECK、unique index；email 改 nullable。保留 auth_user_id 與現有 RLS，未修改 001–006。 | Supabase migration 回傳 success；前端／Edge Function／登入流程尚未改版 |


| 2026-12-22 | GPT-6 | 帳號改版第二階段 | 部署 bootstrap-first-manager v1 與 manage-users v2；前端改為 username/password 登入、eason 首位經理初始化、帳號新增／顯示／修改 username；保留舊 bootstrap-first-director 供回復。 | Commits 86366f9、413cbc7、a7cd83c、e294f37；Edge Functions ACTIVE；Build 與瀏覽器端驗收待完成 |

| 2026-12-22 | GPT-6 | 身份欄位與主管保護補強 | 套用 Migration 008，username/auth_user_id 設為 NOT NULL；manage-users v3 防止降權最後一位有效主管；舊 bootstrap-first-director v2 改為 410 retired；Security Advisor 發現 leaked password protection disabled 警告，未擅自修改專案 Auth 設定。 | Commits 61023d9、82d1965、9fe98ce；Migration 成功；CI 008 SUCCESS，最新 Edge Function commits CI 待完成；E2E 待 owner 初始化 |

| 2026-12-22 | GPT-6 | 修正首位經理初始化按鈕無反應 | Supabase logs 確認前端未送出 bootstrap Function 請求；推定原生 prompt 在內嵌瀏覽器未正常呈現。改用頁面內嵌密碼欄位與表單提交，加入錯誤提示及 loading 狀態。 | Commit 7924abb；GitHub Actions 50846994313 queued，部署待驗收 |

| 2026-12-22 | GPT-6 | 初始化 API 400 診斷 | 確認初始化 POST 已抵達 Edge Function 並回 HTTP 400；owner JWT 有效、資料庫無半套帳號。前端改為顯示 Edge Function JSON 錯誤細節，以精確定位 400 根因。 | Commit e0371cd；CI 50849725210 queued；eason 尚未建立 |

| 2026-12-22 | GPT-6 | 修正初始化 FK 並部署診斷版 | 將 user_profiles.auth_user_id 外鍵從 ON DELETE SET NULL 改為 ON DELETE CASCADE，避免必要欄位與刪除規則衝突；bootstrap-first-manager 診斷版部署 ACTIVE v2，回傳具體失敗階段與錯誤代碼。 | Migration fix_user_profile_auth_fk_delete_behavior 成功；Function v2 ACTIVE；eason 尚未建立 |

| 2026-12-22 | GPT-6 | 修復首位經理初始化 403/400 根因 | Supabase logs 確認 service_role 缺少 public.user_profiles SELECT 權限（Postgres 42501）；已授予 user_profiles SELECT/INSERT/UPDATE/DELETE 與 audit_logs SELECT/INSERT，並驗證權限為 true。 | Supabase migration grant_service_role_user_profile_access 成功；GitHub migration commit d621577；eason 尚待使用者重新提交初始化 |

| 2026-12-22 | GPT-6 | 定位並修復初始化根因 | service_role 缺少 user_profiles 表權限導致 403/42501，已補齊資料表 grants；登入頁增加僅限 project owner email 的一次性重新登入支援，其他公司帳號仍維持 username 登入。 | Migration commit d621577；前端 commit d67a712；待 Pages 部署及帳號建立驗收 |

| 2026-12-22 | GPT-6 | 新增免登入唯讀展示入口 | 新增 `?preview=1` 展示模式，免登入即可瀏覽主要模組、範例資料、帳號管理版面與個人設定；明確唯讀，不連接正式資料寫入。 | GitHub commit fa014ef；Actions run 50857866055 queued，待 build 與 Pages 上線驗收 |

| 2026-12-22 | GPT-6 | 重整為設定驅動工作平台（第一階段） | 新增 system_modules、system_menu_items、system_custom_fields、content_items.custom_data；移除內容模組固定限制；前端移除假資料展示入口，改為正式登入後系統控制台及動態模組選單。 | Supabase migrations 009/010 已套用；GitHub commits da705b9、39eab69、93c1729、6a50c96；build 與端到端驗收待完成 |

| 2026-12-22 | GPT-6 | 重整續作：CI 與動態權限修正 | 移除正式 App 殘留的 DemoWorkspace／preview 分流引用，修正 TS2304；新增 migration 允許 active director／manager 管理 role_permissions，支援建立動態模組權限列。 | App commit 822793a；Supabase migration manager_manage_dynamic_role_permissions 成功；migration GitHub commit c2bfd6c；CI run 50859765953 queued，尚未驗收。 |

| 2026-12-22 | GPT-6 | 部門資料權限修正與 CI 驗證 | GitHub Actions run 50859839646 SUCCESS；修正 content_items RLS，允許啟用帳號新增、主管跨部門修改刪除、業務／SDR 僅修改刪除本部門資料；更新既有三模組員工權限列。 | Supabase migration department_scoped_content_permissions 已成功套用並確認 policies；前端操作按鈕與 migration source 文件待補；Cloudflare 部署未確認。 |

| 2026-12-22 | GPT-6 | 前端部門內容權限第一階段 | 新增內容入口開放給所有已登入同仁；一般內容卡片與新人教學步驟改為依角色及資料部門逐筆判斷編輯／刪除顯示，主管公告維持主管限定。 | Commits 74670f3、26281be；CI 與瀏覽器端／RLS E2E 驗收待完成 |

| 2026-12-22 | GPT-6 | 前端權限 Build 驗收與登入盤點 | 修正部門權限元件 props；run 50956295080 Build SUCCESS。查核 custom_data／system_custom_fields schema，並確認 user_profiles 目前空表；bootstrap-first-manager v2 仍依賴 Owner JWT，尚未符合免 Owner 密碼的安全初始化要求。 | Commit 26281be；CI SUCCESS；登入與自訂欄位仍未完成 |

| 2026-12-22 | GPT-6 | 自訂欄位管理第一階段 | 前端新增 module-scoped 自訂欄位 CRUD 基礎介面；支援文字、多行文字、數字、日期、下拉選項、勾選及 URL；內容表單動態讀取欄位、儲存／載入 custom_data，內容卡片顯示自訂值。 | Commits 6110440、22d28aa、6d1034a、59a362e；Actions run 50957549075 queued，Build、RLS 與瀏覽器端驗收未完成 |

| 2026-12-22 | GPT-6 | 自訂欄位 Build 與表單細節修正 | run 50957549075（commit 59a362e）Build SUCCESS；後續修正下拉選項換行解析與勾選欄位必填驗證，commit 79de458。 | 59a362e 對應 Build SUCCESS；最新 79de458 尚待 Actions 結果；瀏覽器端驗收未完成 |

| 2026-12-22 | GPT-6 | 自訂欄位編輯與登入方式盤點 | 自訂欄位加入編輯欄位名稱／代碼／類型／選項／必填，內容顯示改用欄位 label；重新檢查 Supabase Auth users/identities schema 與 trigger。 | Commit b67521f；Actions run 50958569448 queued；登入帳號尚未建立，待首次密碼與 Auth 建立流程驗證 |


| 2026-12-22 | GPT-6 | 自訂欄位 CI 錯誤修正 | 修正 App.tsx 第 85 行錯誤字元造成的 TS1127／TS1434，並補齊 ContentList／OnboardingView 的 fieldLabels props 型別。 | Commit 61d7d65；新 Actions Build 尚待確認；eason Auth 帳號尚未建立。 |


| 2026-12-22 | GPT-6 | 自訂欄位 Build 通過 | 補齊 ContentList 的 fieldLabels props 型別；GitHub Actions run #177 成功。 | Commit 8deb601；選單管理及 eason 帳號初始化仍未完成。 |

| 2026-12-22 | Muse | 帳號登入修復 | 直接建立預設管理員 eason 帳號；移除 Owner/bootstrap 初始化與 window.prompt；帳號管理新增移除已停用帳號（軟刪除）；刪除 bootstrap Edge Functions；API 實測登入、新增、重設、停用、恢復、移除全通過。 | manage-users v4 ACTIVE；Build／部署待 push 後查核 |

| 2026-12-22 | Muse | 常用檔案/連結區 | 新增 links 模組種子與選單入口，連結 CRUD 與新分頁開啟，附件沿用既有機制。 | Migration 011 已套用；Build 待 push 後查核 |
| 2026-12-22 | Muse | 可配置工作平台第二階段 | 左側選單改由 system_menu_items 驅動（分層/排序/啟用/可見角色/圖示）並新增選單管理 UI；通用模組渲染器支援 page_config cards/table/steps、欄位勾選與按鈕開關；控制台新增頁面版型設計器與角色權限矩陣；自訂欄位型別儲存與必填驗證補齊；字級改 html 根字級 rem；audit 回溯擴充至模組/選單/欄位/權限；migration 012 種子內建選單、RLS 改 role_permissions+部門強制、補 grants 與 audit trigger。API 實測 27 項（測試帳號，測後清理）全數曾通過。 | Migration 012 已套用；commit d2db063，Actions run 51102821820 SUCCESS，Pages 已部署且 bundle 含「選單管理」 |

## 2026-12-23
- 總覽頁簡化：移除日期/主題/部門/狀態/類型篩選（只留全部區域搜尋）、系統運作中徽章、我的職務卡片、快速進入區塊與 OVERVIEW 英文字；操作提示改為 6 秒自動消失。
- 上方篩選列規則：總覽恢復「全部部門」下拉（搜尋保留，無狀態/類型/日期/主題）；新人教學、同仁工作 SOP、公告與會議紀錄、常用檔案/連結區及日後新增的自訂模組上方只留搜尋+部門，狀態/類型/日期篩選在這些頁面不生效；部門篩選真的過濾內容與總覽統計；規則寫入 SPEC。其他頁面本次不動。
- 總覽頁版面：搜尋框置中、全部部門下拉內移、頂列字體放大約 4px、最近更新只顯示 3 個。
- 區域頁搜尋框去重：功能區域頁拿掉頂列搜尋、只留頁內搜尋（部門下拉保留頂列）；總覽保留頂列全部區域搜尋；頂列搜尋字串在區域頁不生效。
- 模組代碼自動生成：新增功能模組只填中文名稱，系統自動翻英文代碼（重複加 _001、_002），表單不再顯示代碼輸入格；代碼於模組清單唯讀小字顯示。
- 圖示選擇改為圖案格子點選（附中文名稱、選中綠框），圖示擴充至 35 個，控制台三處同步套用。
- 全站表單必填欄位加紅色「*（必填）」標示，非必填不標，標示與驗證一致。
| 2026-12-23 | Muse | 介面白話化 | 系統控制台選單管理標籤全面白話化（左邊顯示的名稱／點下去打開哪個區域／放在哪個群組下面／排列順序／哪些人看得到／顯示在左邊選單），連結代碼改系統代碼自動產生不用填（群組依名稱翻英文、重複加 _001），選單管理與新增功能模組加差別說明 | 本機 build 通過，待 push 後查核部署 |
| 2026-12-23 | Muse | 支線建立 | 新增功能模組可選放在最上層或某區域底下成為支線；選單管理父層選項階層縮排；左邊選單支線高亮、父層自動展開 | 資料庫階層實測通過並清理，本機 build 通過，待 push 後查核部署 |
| 2026-12-23 | Muse | 真的刪除模組 | 功能模組清單加刪除（確認視窗寫明連帶筆數、輸入名稱確認）；migration 013 is_system 內建保護+delete_system_module RPC（僅處長/經理、audit 彙總紀錄）；選單刪除確認白話化 | 實測刪除全清、業務與內建刪除被擋，本機 build 通過，待 push 後查核部署 |

## 2026-12-23 緊急修復黑屏
- 修復登入後整頁黑屏（useEffect 位置造成 hook 數量不一致）；加選單循環防呆與錯誤畫面（白話提示＋重新整理）。
| 2026-12-23 | Muse | 控制台合併 | 取消獨立選單管理：新增區域可選內容區域/群組標題，區域清單統一改名/圖示/排序/隱藏/可見角色/搬父層/刪除，內建與系統頁面保護 | 資料庫階層實測通過並清理，本機 build 通過，待 push 後查核部署 |
| 2026-12-23 | Muse | 卡片改版 | 卡片只呈現標題、點開大視窗閱讀完整內容；個人標色七色（外框變色）、個人釘選排最前、個人排序↑↓，皆存 user_card_prefs（migration 014，RLS 本人）互不影響；操作圖示化 | 雙帳號 API 實測隔離與 RLS 通過並清理，本機 build 通過，待 push 後查核部署 |
| 2026-12-23 | Muse | 近期工作摘要 | 閱讀視窗重排好讀（高度隨內容、按鈕橫排）；總覽改近 3 天摘要清單（移除統計牆與最近更新卡片）；登入彈今日工作摘要一天一次（migration 015 last_summary_date），總覽可手動打開 | 近3天分類查詢實測、本機 build 通過，待 push 後查核部署 |

## 2026-12-23 表格版型與檔案呈現
- 表格列可點開大閱讀視窗；新增「檔案／連結」欄位（開啟連結／附件圖示數量）。
- 附件依類型呈現：圖片縮圖、PDF 內嵌預覽、PPT/Word/Excel 圖示＋下載開啟；連結顯示完整網址。
- 上傳與連結欄位標籤白話化；儲存空間未初始化改白話提示。

## 2026-12-23 緊急修復儲存無反應
- 修復上傳附件後點儲存沒反應（圖示 File 與瀏覽器 File 同名衝突，改名 FileIcon/ImageIcon）。
- 錯誤訊息全面白話中文，不再顯示英文程式錯誤；提示浮在視窗上方。
- 儲存中按鈕顯示處理中並防重複點。

## 2026-12-24 匯入 AI 網頁
- 新增/編輯內容可匯入網頁：上傳 .html、貼 HTML 程式碼、貼網頁網址三選一；閱讀視窗與步驟導覽右側以 sandbox iframe 安全內嵌（互動可用、讀不到登入狀態），支援縮放、全螢幕、另開分頁；網址被禁止內嵌時白話提示。
- 上傳檔案支援 .html/.htm，附件區辨識為網頁並內嵌檢視；附件 bucket 允許 text/html（migration 016）。

## 2026-12-24
- 網頁匯入貼網址改為後端抓取內容存入系統顯示（fetch-webpage Edge Function，含 SSRF 防護），舊網址型內容開啟時自動抓取，不再內嵌空白。

## 2026-12-24 版面寬度
- 內容區貼齊左邊選單、用滿寬度；網頁檢視與全螢幕用滿螢幕，匯入網頁窄版容器自動撐寬；步驟導覽右邊閱讀區最大化。

## 2026-12-24 總覽摘要限量
- 其他區域新增與公告/會議紀錄各只顯示近 3 天最新 5 件，一排 5 張通知卡片，點開閱讀；無釘選/標色/排序。登入今日摘要同步各限 5 件。

## 2026-12-24 總覽按鈕
- 移除總覽右上角「查看今日工作摘要」按鈕（與總覽內容重複）；登入自動彈出摘要保留。

## 2026-12-24 匯入網頁連結修復
- 匯入網頁左邊分類等錨點連結改為頁內捲動，不再跳走整頁空白；外部連結另開分頁。已匯入的內容直接生效，不用重匯。

## 2026-12-24
- 匯入網頁錨點第二版修復：呈現前改寫連結（錨點移除 href 改 data 屬性頁內捲動、外部另開分頁、移除 base/CSP meta），點快速導覽不再整頁空白。

## 2026-12-24 匯入網頁錨點第三版
- 快速導覽點了沒反應修復：錨點找不到目標時依連結文字找標題、多重捲動保險、目標閃爍標示、找不到跳白話提示。

## 2026-12-24 網頁轉存系統資料
- 貼網址匯入改為整份網頁抓進系統存檔（同上傳 .html），開啟直接讀系統資料、不再連外部、無延遲；原始網址保留供重新編輯更新。已匯入的 SOP 那筆已轉存完成。
- 快速導覽錨點保留原生連結捲動，轉存時自動檢查並補齊段落 id 對應。

## 2026-12-24 上傳 .html 導覽內部捲動
- Ctrl+S 下載上傳的網頁，快速導覽連結雖是原站絕對網址，只要錨點對得到文件內段落就改為系統內捲動，不再跳外部網站；真的連到其他頁面才另開分頁。

## 2026-12-24 匯入網頁改獨立文件呈現
- 匯入網頁改以獨立文件（Blob URL）呈現，左邊快速導覽等段落連結由瀏覽器原生跳轉，不再整頁拒絕連線或點了沒反應；外部連結另開分頁，安全隔離維持。已匯入內容直接生效，不用重匯。

## 2026-12-24
- 建立處長帳號 kurt（蔡維育(Kurt)）並驗證登入與處長權限。
- 建立帳號介面修復：選處長時部門顯示業務處、失敗原因彈窗內中文顯示、建立中狀態。
- 2026-12-24 圖示選擇精簡為使用者指定 21 個，已用被移除圖示自動對應接近圖示不破圖。

## 2026-12-24 頂列規則與操作紀錄保留
- 主管公告區、我的收藏、帳號管理上方只留此區域搜尋＋選部門；個人設定、系統控制台、操作紀錄上方搜尋篩選整列移除。
- 操作紀錄改保留最近 1000 筆，超過自動清除最舊（帳號異動一併計），畫面標示保留規則。

## 2026-12-25 主管公告區欄位一致
- 主管公告新增/編輯改與「公告與會議紀錄」一樣：摘要、內容、內容積木、匯入網頁、標籤、附件、連結網址、分類/備註、開始/結束日期、會議日期、決議摘要、狀態、置頂；閱讀呈現一致。仍僅處長與經理可存取，已存資料相容。

## 2026-12-25 公告資料來源與來源截圖
- 「公告與會議紀錄」與「主管公告區」拿掉內容積木（表單與閱讀不顯示，舊積木資料保留不刪；新人教學/SOP 等其他區域保留）。
- 兩區新增「資料來源」下拉（Outlook／Teams／BX／Line／其他手動輸入），卡片與閱讀視窗顯示來源標籤。
- 兩區新增「來源截圖」：Ctrl+V 貼上、拖放或點選上傳圖片，縮圖預覽可移除，閱讀視窗顯示大圖可點開，證明公告是公司發的。

## 2026-12-25 部門新增 K區
- 新增/編輯資訊部門選項加「K區」（處長給大家、不針對單一部門），頂列篩選、卡片與閱讀標籤同步；K區內容所有部門可見，僅處長/經理可建立修改。

## 2026-12-25 內容格式
- 公告來源標題簡化為「公告來源」。
- 新增區域可選內容格式：一般（有內容積木）／公告會議型（無積木，有公告來源與來源截圖）；區域清單與內容區域設定可修改既有區域格式。內建公告與會議紀錄、主管公告預設公告會議型。

## 2026-12-25 系統控制台重新設計
- 新增區域時可直接設定權限（誰可以看/新增/編輯或刪除，依處長/經理/業務/SDR 勾選）。
- 下方區域清單整排拿掉，改「調整區域」：先選區域，再改細項，按「確定修改」才送出、「取消」不異動；自訂欄位管理整合在選到的內容區域下方。

## 2026-12-25 左邊功能列
- 有支線的區域預設收合，正在看支線時父層自動展開。
- 展開/收合圖示改綠色圓底白箭頭並放大，點擊範圍加大。

## 2026-12-25 左邊功能列展開圖示美感
- 展開/收合圖示改低調淺灰綠底圓形加深綠細箭頭，尺寸適中、點擊範圍保留，hover 變深、展開旋轉向下；預設收合維持。

## 2026-12-25 帳號移除與簽名系統
- 帳號先停用（不能登入）後可移除：真的刪掉登入帳號、帳號清單不再顯示，歷史文章與簽名保留署名；不能移除自己，處長帳號只有處長可移除。
- 公告會議型新增簽名系統：新增/編輯時勾選需要簽到的員工（可全選部門），卡片與閱讀顯示員工閱讀確認名單，員工點自己名字確認，主管看得到誰還沒確認。

## 2026-12-25 簽名系統選人改版
- 處長不需要簽名，不再出現在簽名選人名單；後端也擋處長被加入。
- 選人改依業務一部/二部/六部分類的下拉選單，可多選，已選名單顯示標籤可移除。
- 名單連動帳號管理，只列啟用中帳號，停用或移除的不出現。

## 2026-12-26 新人教學改群組標題
- 新人教學改為只是群組標題（自己沒有內容），左邊點它只展開/收合支線（如開發SOP），不進內容頁；系統控制台調整區域顯示為群組標題。原新人教學內容查核 0 筆，模組停用隱藏、資料不刪，開發SOP 不受影響。

## 2026-12-26 Canva 連結匯入
- 貼上網頁網址支援 Canva 簡報連結：自動轉 Canva 官方 embed 形式在系統裡 16:9 播放、可全螢幕，原連結可另開分頁；不用 Ctrl+S 下載。已存的 Canva 網址開啟自動套用。Canva 分享權限需設「任何人可檢視」；Canva 內容未存進系統，開啟時連 Canva 顯示。

## 2026-12-26 Canva 已存內容修復
- 先前抓取存檔的 Canva 內容（顯示 Unsupported client）改為一律用 Canva 官方 embed 播放，忽略已存抓取 HTML，標題顯示「Canva 簡報」；附件型 Canva 下載檔同樣處理。已存內容不用重匯，重新整理即可。

## 2026-12-26 YouTube 影片內嵌
- 貼上網頁網址支援 YouTube 連結（youtu.be、watch、shorts、live、embed）：自動用 YouTube 官方播放器在系統裡 16:9 播放、可全螢幕，不抓取存檔；已存的 YouTube 網址開啟自動套用、忽略舊抓取畫面，不用重匯。影片未存進系統，開啟時連 YouTube 播放；作者不允許內嵌或影片下架/私人時，改按「另開分頁」到 YouTube 看。

## 2026-12-27 多筆影片連結
- 新增/編輯內容可加多筆影片連結（標題選填、最多 10 筆、可移除），開啟內容依序在系統裡播放（YouTube 等官方播放器），與匯入網頁和附件並存；例如一份 PPT 加三支影片放同一筆。
- 匯入網頁與上傳檔案也支援多筆：匯入網頁按「＋ 新增匯入網頁」加第二、第三份；上傳檔案按「＋ 新增上傳檔案」分組加入，開啟內容依序呈現、附件全部顯示。

## 2026-12-27 步驟代碼自動產生、權限預設、新增區域步驟排序
- 新增/編輯內容不再填「步驟代碼」，只填步驟排序，編號 01、02…系統自動產生。
- 新增區域時業務、SDR 預設只能看，「誰可以新增／編輯或刪除」預設不打勾，需要時主管再勾；處長/經理固定可新增編輯。
- 新增區域可設定「步驟排序」（數字越小越上面，不填自動排最後）；調整區域也可改步驟排序。

## 2026-12-27 新增/編輯內容表單微調
- 新增/編輯內容與主管公告拿掉「摘要」「分類／備註」欄位（舊資料保留不刪、閱讀不再顯示）。
- 「標籤」移到「連結網址」下面並放大字體；影片連結名稱與網址欄位縮小。

## 2026-12-27 內容拖曳移動區域
- 步驟/卡片/表格列可拖到左邊其他區域放開移動（有編輯權力才可拖，目標高亮、放開確認）；拖到群組標題會先把它變成放內容的區域。
- 編輯內容表單新增「移到哪個區域」下拉備用。

## 2026-12-27 調整區域補「這是什麼」
- 調整區域可把群組標題改成放內容的區域，或把內容區域改回群組標題（有內容會先警告，內容保留不顯示）；內建/系統頁面不開放。

## 2026-12-27 公告會議型表單調整
- 公告會議型表單的匯入網頁、影片連結、連結網址移到狀態上面並預設收起，點三角形展開；已有內容自動展開標已填。
- 拿掉決議摘要（舊資料保留不顯示）。
- 開始/結束日期可選指定日期、無、待確認；無結束日表示一直持續。
- 狀態依日期自動判斷：開始日到今天（含）進行中、結束日到今天（含）已過期、沒設定開始日尚未開始。

## 2026-12-27 左邊區域拖曳
- 主管可按住左邊區域拖曳排順序，編號自動重編 1、2、3…並與控制台步驟排序同步。
- 拖到某區域中間放開放入成為支線；支線可拖到上方提示區拉回最上層。
- 系統頁面只能排序，不能被放入其他區域或收支線；非主管不能拖。

## 2026-12-27 附件儲存空間狀態
- 個人設定已啟用時顯示「附件儲存空間已啟用，上傳檔案可正常使用」，不再顯示初始化按鈕；未啟用才顯示按鈕。

- 2026-12-27 系統控制台最下面「自訂欄位管理」恢復常駐顯示，自帶區域選擇下拉。

## 2026-12-27 系統控制台三大功能收起
- 新增區域／調整區域／自訂欄位管理改成收起來的按鈕，預設全部收起，按鈕旁說明用途，點哪個展開哪個。

## 2026-12-27 部門視角
- 「全部部門」拿掉，K區代表全部部門；選某部門顯示該部＋K區公共資源；登入預設自己部門視角，處長預設 K區。

## 2026-12-28 通訊錄
- 左邊班表下面新增「通訊錄」取代舊 K區通訊錄（舊內容 0 筆、停用保留）。
- 卡片顯示組別、照片、中英文名字、電話、生日、到職時間；可組別篩選、搜尋，主管拖曳排序。
- 處長/經理可改所有人；業務/SDR 只能新增或修改自己的資料（綁登入帳號）。
- 通訊錄區域可被主管拖曳移動。

## 2026-12-28
- 系統改名「K區寶典」，圖示換成去背 Q 版人物（去綠色勾勾），左上角、登入畫面、分頁標題與小圖示同步。
- 切換區域、步驟、上一步/下一步與打開閱讀時，畫面自動回到最上面。

## 2026-12-28 公告區改一般區域＋簽名表
- 「公告與會議紀錄」不再是系統內建區域，比照一般區域可改這是什麼、位置、內容格式，也可刪除；現有內容保留。
- 簽到超過 5 人時卡片只顯示「簽名表 已確認 X/總人數」按鈕，點開小畫面看全部名單，只能簽自己；5 人以內直接顯示名單。

## 2026-12-28 新增區域頁面版型
- 新增區域補「頁面版型」（卡片／表格／步驟導覽）在內容格式下面，建區域時就選好。

## 2026-12-28 系統版本更新提醒
- 後台部署新版後，已登入畫面約一分鐘內跳「系統已更新，請重新整理」提醒，按「立即重新整理」載入最新版；按「稍後」收成右下角小按鈕持續提示。
- 正在編輯未儲存時會先警告，確認後才重新整理，避免內容遺失。

## 2026-12-28 匯入網頁命名
- 「匯入網頁」每一筆可自己命名（選填，比照影片標題），顯示時用該名稱，沒填顯示「匯入網頁 1/2…」；舊資料相容不用重匯。

## 2026-12-28 緊急修復更新提醒
- 修「系統已更新」提醒按重新整理後一直跳出、重新整理空白：版本編號改依程式內容產生，只改文件不再跳提醒；重新整理改用全新網址載入新版；首頁不快取；載入失敗自動重載一次並顯示白話按鈕，不再空白。

## 2026-12-28 步驟父層/子層＋區塊呈現順序
- 步驟導覽左欄可分父層/子層：子步驟縮排、可展開收合、編號依階層（01、01.1…）；編輯步驟可選「放在哪個步驟底下」，也可直接拖曳步驟到另一步驟中間變子步驟、拖邊緣排序、拖到底部拉回最上層。
- 內容呈現順序改與編輯一致（內容摘要/純文字 > 內容積木 > 匯入網頁 > 影片連結 > 上傳檔案）；編輯表單可按住區塊把手拖曳（或 ↑↓）調整五大區塊呈現順序，儲存後照設定呈現，舊資料用預設順序。

## 2026-12-28 日期欄位改日曆選單
- 修公告開始/結束/會議日期不能改、無法手打：全站日期欄位改點日曆開月曆選日期（含「今天」快速鍵、可清除），也可手打 2026/12/28，打錯白話提示。開始/結束日期的無/待確認照舊；生效日期、到職時間、自訂欄位日期同步。
