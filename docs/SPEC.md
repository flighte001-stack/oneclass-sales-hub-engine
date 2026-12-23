# 系統規格書（v1 定案）

## 1. 架構與免費原則
- 前端：React + Vite，部署於 Cloudflare Pages 免費版。
- 後端／資料庫／Auth：Supabase 免費版（使用全新工作帳號 Organization 與東京區域 Project；不碰舊專案 `sadyvjihqxtzcqmsnegs`，不修改既有 checkpoint `v1-final-2026-10-14`）。
- 媒體與大檔策略：**系統不上傳 MP3 / MP4**。音檔需求改以「錄音檔資訊／外部連結（`reference_url`／`reference_note`）」引導同仁至公司系統自行下載或查看。

## 2. 組織與角色
- 部門：`dept_1`（業務一部）、`dept_2`（業務二部）、`dept_6`（業務六部）。
- 職位：`director`（處長）、`manager`（經理）、`business`（業務）、`sdr`（SDR）。
- 部門歸屬：`director` 不隸屬單一部門，`user_profiles.department_id` 必須允許 `NULL`；`manager`、`business`、`sdr` 必須指定有效部門（`dept_1`、`dept_2`、`dept_6` 之一）。
- 人員顯示規則：全站統一顯示 `中文名字(英文名字)`（例：`李浤泧(Eason)`）。

## 3. 帳號管理與登入
- 登入識別：帳號＋密碼，不要求公司 Email；帳號只允許英文字母與數字，登入不區分大小寫。
- 預設管理員帳號 `eason`（dept_1 manager）已預先建立於 Supabase Auth 與 user_profiles，開箱即用，不經 Owner/bootstrap 初始化；首次登入後應立即重設密碼。後續帳號由處長／經理在系統內新增，新增時直接設定密碼。
- Supabase Auth 使用伺服器端合成識別值映射 username，UI 不顯示、不要求真實 Email；密碼僅由 Supabase Auth 管理。
- 角色僅 director、manager、business、sdr，不設 system_admin。
- 使用者本人 eason 為 dept_1 manager；專案 owner 不是公司使用者，系統不提供 Owner 登入或初始化畫面。
- 密碼：至少 6 個字元，可使用純數字或數字＋英文；由 Supabase Auth 管理，不在 `user_profiles` 儲存明文密碼或密碼雜湊。
- 記憶登入：同設備登入一次即自動記憶；每次驗證仍需檢查帳號 `status = 'active'`，停用帳號不得登入或讀寫系統資料。
- 帳號欄位：`username`、`auth_user_id`、`chinese_name`、`english_name`、`department_id`、`role`、`status`（`active` / `disabled`）、`created_by`、`created_at`、`updated_at`；`email` 僅保留 nullable 舊欄位相容，不作登入或顯示用途。
- 密碼重設由 Supabase Auth 處理；不在個人資料表儲存 `password_hash`。
- 帳號生命週期：處長／經理可建立帳號、重設密碼、停用及恢復帳號；已停用帳號可移除（軟刪除 deleted_at，保留歷史內容署名與操作紀錄，Auth 身分永久封鎖）；啟用中帳號不可直接移除。
- 不顯示最後登入時間。
- 權限：`director` 與 `manager` 具有完全相同的管理權限；兩者皆可管理所有帳號、修改帳號職務／部門（包含修改自己的職務）、建立處長帳號，以及管理三大模組、系統設定與操作紀錄。不設獨立 `system_admin` 角色。
- `business` 與 `sdr` 可讀取內容模組，並依 role_permissions 新增／修改／刪除自己部門的內容（跨部門由 RLS 阻擋）；不可管理帳號或系統設定；可管理自己的個人偏好與收藏。（2026-12-22 部門權限決議，取代原唯讀設定）
- 主管公告區僅 `director` 與 `manager` 可讀寫，非主管不得存取。

## 4. 核心控制台（設定驅動，不寫死於元件）
- **個人顯示偏好**（每位同仁各自儲存，不影響他人）：
  - 主題模式：`白底主題` / `黑底主題`（移除自訂品牌主色與背景色票）。
  - 全局字體大小：調整 `html` 根字級（`rem` 體系），確保全站真實有感縮放。
  - 資訊卡片密度：`2x2`、`3x3`、`4x4`、`5x5`（小螢幕自動響應收合）。
- **權限矩陣**（系統控制台可逐模組調整業務／SDR，RLS 強制執行）：
  - 處長、經理：所有模組皆為 `看 / 新增 / 改 / 刪`，不受權限矩陣限制。
  - 業務、SDR：預設所有模組 `看 / 新增 / 改 / 刪`，但新增／修改／刪除僅限自己部門；主管可於控制台逐模組關閉。
- **系統變更紀錄與回溯**：
  - 每次設定／權限／內容異動寫入 `audit_logs`（含 `before_json`、`after_json`）。
  - 每筆紀錄提供 `回到此狀態` 按鈕（二次確認後寫入新版本並留存回溯紀錄）。

## 5. 三大內容模組
1. **新人教學**：左側固定步驟導覽（依啟用步驟自動編號 `01`、`02`…，支援增刪改排）＋右側積木式內容（參考 OneClass 2026/12/09 作業守則 SOP 版型），由處長／經理維護。
2. **同仁工作 SOP**：沿用「左側導覽＋右側積木版型」或「分類卡片＋內文展開」，額外包含 `version`（版本號）、`effective_date`（生效日）、`stage`（適用階段，如成交 30 天內／網訊工單）。
3. **公告與會議紀錄**：
   - 支援狀態（`進行中` / `尚未開始` / `已過期`）、日期區間、置頂、收藏、圖片與多附件。
   - 會議紀錄另含 `meeting_date`（會議日期）與 `resolution_summary`（決議摘要）。
   - 維持部門歸屬（`dept_1` / `dept_2` / `dept_6`）與**主管區獨立隔離**（不得併入一般公告表，RLS 嚴格阻擋非主管存取）。

## 6. 全域搜尋與篩選
- 單一搜尋框同時查詢三大類：標題、內文、標籤、表格內容、附件檔名。
- 支援依「類型、部門、日期區間、狀態」篩選，並依登入者角色／部門 RLS 過濾結果。

## 7. AI 工作紀錄與跨 AI 交接（強制）
- `docs/AI_PROGRESS_LOG.md` 是本專案唯一的即時工作進度與交接入口；任何 AI／模型／接手者都必須遵守。
- 每次開始工作前先讀取該檔案及 `README.md`、本規格、`docs/HANDOFF_RULES.md`、`docs/CHANGELOG_LOG.md`，並核對最新 `main`。
- 每完成一個可辨識的工作步驟或段落，立即回寫進度檔：記錄決策、實際操作、受影響檔案／系統、Commit／Migration／部署識別、驗收結果、未完成項目、阻塞與下一步。
- 未執行的提案不得標成完成；未測試不得標成通過；不得記錄任何密碼或 Secret。
- 每次交接／對話結束前更新目前狀態與下一步，並同步更新 CHANGELOG；規格變更同步更新本文件。
- 若 GitHub 回寫失敗，必須明確告知使用者尚未持久保存，不得宣稱已完成紀錄。

## 8. 初始資料模型決議
- `user_profiles.department_id` 對 `director` 允許 `NULL`；`manager`、`business`、`sdr` 必須指定 `dept_1`、`dept_2`、`dept_6` 之一。
- 此規則已由使用者於 2026-12-21 明確確認，並已納入 Migration `001_init` 的 `user_profiles_department_role_check` constraint，Migration 已套用。


## 9. 核心架構補充：可配置工作平台（2026-12-22）
- 系統不得以固定 React 選單／固定功能頁作為擴充方式。左側功能列、模組啟用狀態、名稱、排序、圖示、可見角色均由資料庫設定驅動。
- 處長／經理可在「系統控制台」新增模組，設定模組名稱、唯一代碼與說明；新增後自動建立左側入口及 role_permissions 基礎權限。新增一般模組不得要求修改 React 程式碼或重新部署。
- 模組資料頁須使用通用頁面渲染器；模組頁面配置存於 system_modules.page_config，包含版型與區塊設定。
- 自訂欄位定義存於 system_custom_fields；每筆內容的欄位值存於 content_items.custom_data。支援文字、多行文字、數字、日期、選項、勾選、URL。
- 左側選單階層、名稱、排序、啟用狀態與角色可見範圍由 system_menu_items 管理。
- 本規格明確區分「新增模組入口」與「模組完整業務功能」：報價模組建立後，仍需由控制台配置頁面欄位／版型及報價資料模型，不能將只建立空白選單宣稱成完整報價系統。
- 權限安全由 RLS 與 role_permissions 驗證；隱藏選單不是安全邊界。

### 第 9 節實作狀態（2026-12-22 第二階段完成）
- 左側選單完全由 `system_menu_items` 驅動（分層、排序、啟用、可見角色、圖示），內建頁與模組皆為選單資料（migration 012 種子）；系統控制台「選單管理」可新增／編輯／刪除／上下移／分層／改名／改圖示／啟用開關／可見角色。
- 通用模組渲染器依 `system_modules.page_config` 渲染：`{layout: cards|table|steps, columns: [內建欄位或 field_key], showSearch, allowCreate, allowEdit, allowDelete}`；控制台「頁面版型」可設定版型、表格欄位勾選與按鈕開關，「角色權限」可調整業務／SDR 的 CRUD。
- 新增模組自動建立 menu_item、role_permissions 與預設 page_config，立刻可 CRUD `content_items`（module=module_key），不需改程式或重新部署。
- 自訂欄位 7 種型別完整串接：表單動態產生、必填驗證、`custom_data` 型別正確儲存、卡片／表格／步驟頁以欄位 label 顯示值。
- audit 回溯範圍：content_items、supervisor_announcements、system_modules、system_menu_items、system_custom_fields、role_permissions、本人 user_preferences；帳號異動僅記錄不回溯。
- RLS：選單／模組／欄位寫入僅 director／manager，讀取需 active 帳號；內容 CRUD 由 role_permissions + 部門範圍強制。

### 上方篩選列規則（2026-12-23 使用者逐頁檢視訂定）
- 總覽頁上方保留「全部區域搜尋框」與「部門下拉（全部部門／單一部門）」。
- 功能區域頁（新人教學、同仁工作 SOP、公告與會議紀錄、常用檔案/連結區，及日後在左側新增的任何自訂模組）不顯示頂列搜尋框，只留頁內「搜尋此區域」搜尋框，部門下拉保留在頂列；避免上下兩個搜尋框混淆。頂列搜尋字串在區域頁不生效，不得成為看不見的篩選。
- 上述頁面不顯示全部狀態、全部類型、日期篩選與主題切換（主題切換在個人設定）；狀態／類型／日期篩選值在這些頁面不生效，避免看不見的篩選擋住內容。
- 部門篩選必須真的有效：選單一部門後，該頁內容（總覽統計數字與清單）只顯示該部門。
- 主管公告區、我的收藏、帳號管理、操作紀錄、系統控制台、個人設定等其他頁面暫維持原篩選列，待使用者逐頁檢視再調整。

### 模組代碼自動生成規則（2026-12-23 使用者要求）
- 新增功能模組時使用者只填功能名稱（中文），表單不顯示模組代碼輸入格；系統以內建工作詞彙中英對照逐詞翻譯組裝代碼（小寫英文+底線，如「報價管理」→ quotation_management），認不得的字略過，全部認不得時用 module。
- 代碼與既有模組、選單項目、內建頁面重複時，自動在後面加 _001、_002、_003 依此類推，確保不重複。
- 代碼建立後不可改，在控制台「功能模組清單」以唯讀小字顯示供對照。選單連結代碼與自訂欄位代碼暫維持手填，待使用者後續決定。
- 圖示選擇一律用圖案格子點選（圖案＋中文名稱、選中明顯框線），不使用英文單字下拉選單。
