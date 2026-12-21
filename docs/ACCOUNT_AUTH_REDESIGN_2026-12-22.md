# 帳號與身份架構改版設計（2026-12-22）

## 已確認決策
- 公司系統登入只使用帳號＋密碼，不要求公司 Email。
- 帳號由處長／經理在系統帳號管理新增，建立時直接設定密碼；不提供預設密碼。
- 帳號只允許 ASCII 英文字母與數字；長度不另設業務限制；canonical form 為小寫，登入不區分大小寫。
- 不在應用資料表儲存密碼或雜湊；密碼只交由 Supabase Auth 管理。
- 角色只有 director、manager、business、sdr；不設 system_admin。
- 組織編制為 1 位處長、3 位經理；不以人數限制阻擋未來新增。
- director 的 department_id 必須 NULL，可管理三部門；manager、business、sdr 必須屬於 dept_1、dept_2、dept_6。
- 使用者本人帳號 eason：manager、dept_1。不是處長，沒有額外系統管理員標記。
- flighte001@gmail.com 是專案管理用 Supabase owner 身分，只允許一次性 bootstrap，不建立成公司使用者。

## Supabase Auth 實作方式
Supabase password sign-in 需要 email 或 phone 識別值；本系統使用伺服器端合成識別值，不使用真實公司 Email。
- username eason 對應內部 Auth email eason@accounts.oneclass.invalid；.invalid 為保留不可路由網域。
- 前端將 username trim、lowercase 並映射為合成識別值後呼叫 signInWithPassword。
- UI、user_profiles 與帳號清單不顯示合成 email。
- 權限只由 user_profiles 與 RLS 決定，不使用 user_metadata 作授權。
- create/update/reset password 僅由受驗證 Edge Function 使用 Admin API 執行；service_role 不進前端。

## 資料模型遷移
新增 migration 007，不修改已套用的 001–006。
- user_profiles 新增 username text、NOT NULL、唯一索引及英數字 CHECK。
- email 改為 nullable 相容欄位，前端不顯示、不要求。
- auth_user_id 保持 unique FK auth.users。
- 保留現有 role、department 約束與 RLS；逐項盤點 email 參照、policy、索引及顯示。
- 不刪除現有 Auth user 或 profile；建立前重新確認 profile count 為 0。

## Edge Functions
### bootstrap-first-manager
- verify_jwt=true；只接受已驗證的專案 owner flighte001@gmail.com，且 user_profiles 必須為空。
- 透過 Admin API 建立合成 Auth user 與 eason profile：username=eason、role=manager、department_id=dept_1。
- 使用者提供的初始密碼只在請求期間傳入，不寫入 log、audit、文件或回應。
- english_name 可先設 Eason；中文姓名尚未提供，暫填「待補中文姓名」並允許登入後補齊。
- 建立失敗時回滾 Auth user；成功後 owner identity 不成為公司 profile；bootstrap 僅能成功一次。
### manage-users
- 所有動作驗證 Bearer JWT，查找 active user_profiles；只有 active director/manager 可管理帳號。
- create_user 接收 username、password、chinese_name、english_name、role、department_id；帳號 lowercase 並驗證 /^[A-Za-z0-9]+$/。
- 建立 Auth user 使用合成 email 並 email_confirm=true；profile 儲存 username，不儲存密碼。
- update_user 可更新 username、姓名、role、department；username 更新須同步 Auth 合成 email並檢查重複。
- reset_password 使用 Admin API；密碼不得寫入 audit log 或回應。
- set_status 沿用 Auth ban 與 profile status；RLS 必須阻擋 disabled 使用者。
- audit log 僅記錄帳號識別及變更摘要，不含密碼、token 或合成 email。
- 防止停用／降權最後一位有效主管；需交易式保護。

## 前端改版
- 登入欄位改為帳號、密碼；移除 Email 格式提示。
- loadProfile 只依 auth_user_id 讀取 profile；沒有 profile 的 owner session 不得進入公司系統。
- 帳號管理顯示 username，不顯示 email；新增欄位為帳號、密碼、姓名、職務、部門。
- 處長部門固定 NULL；其他角色必須選擇有效部門。
- 不設預設密碼或首次登入強制改密碼。
- eason 建立後使用 username/password 登入；技術 owner 身分與公司身分分離。

## RLS 與驗收
- 保持所有應用資料表 RLS enabled；每張表檢查 active profile 條件。
- director 可管理跨三部門；manager 的權限依既有 SPEC 部門規則，不擅自擴權。
- 測試未登入、無 profile、disabled、business、sdr、manager、director 讀寫矩陣。
- 測試帳號大小寫正規化、重複帳號競態、密碼重設、停用／恢復。
- 不降低 Supabase Auth 密碼安全設定，不在 log/audit/response 存密碼或 token。

## 實施順序
1. 盤點全部 email 參照、RLS、Edge Functions、前端帳號表單。
2. 新增 migration 007，先在目前空 profile 狀態套用。
3. 部署 bootstrap-first-manager 與新版 manage-users。
4. 更新前端登入與帳號管理。
5. 執行 CI、SQL 與 Edge Function 測試。
6. 以 owner session 一次性建立 eason manager；驗證後停用舊 bootstrap-first-director。
7. Cloudflare Pages 由 main 自動部署，再執行瀏覽器端驗收。
8. 驗收前不刪除 owner Auth user、不清空資料；回復採向前修正 migration 與 Git commit。

## 目前狀態
- Supabase public.user_profiles 目前回報 0 rows；Auth owner user 不應建立 profile。
- migration 007、Edge Functions、前端尚未實作；eason 應用帳號尚未建立。
- 中文姓名未提供，bootstrap 暫用「待補中文姓名」，登入後可補齊。