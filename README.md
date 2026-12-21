# OneClass Sales Hub Engine

設定驅動的內部知識、SOP、公告與會議紀錄平台。此專案使用 React + Vite、Supabase（Tokyo）及 Cloudflare Pages。

## AI 接手必讀順序（強制）
1. `docs/AI_PROGRESS_LOG.md` — 唯一即時進度與下一步入口。
2. `README.md`
3. `docs/SPEC.md`
4. `docs/HANDOFF_RULES.md`
5. `docs/CHANGELOG_LOG.md`
6. 本次工作相關的 migration、Edge Functions 與前端程式碼。

任何 AI 每完成一個可辨識工作段落，都必須立即回寫 `docs/AI_PROGRESS_LOG.md`，並同步更新 CHANGELOG。不可將未執行或未測試的工作標成完成。

## 技術架構
- Frontend: React 19 + TypeScript + Vite
- Backend: Supabase PostgreSQL 17、Auth、RLS、Edge Functions
- Hosting: Cloudflare Pages（Free plan 優先）
- Branch: `main`
- Supabase project: `oneclass-sales-hub-engine2`（Tokyo / `ap-northeast-1`）
- 不上傳 MP3／MP4；錄音使用外部參考連結。

## 本機開發
```bash
npm install
cp .env.example .env.local
npm run dev
```

在 `.env.local` 設定：
- `VITE_SUPABASE_URL`：Supabase Project URL
- `VITE_SUPABASE_ANON_KEY`：Supabase Publishable Key（或相容的 anon key）

**前端只可使用 publishable／anon key。禁止將 Supabase secret 或 service_role key 放進前端、GitHub 或任何公開檔案。**

## Cloudflare Pages 部署設定
- `public/_headers` 提供 CSP 與瀏覽器安全標頭。
- `public/_redirects` 提供 SPA fallback。
- Connect Git repository: `flighte001-stack/oneclass-sales-hub-engine`
- Production branch: `main`
- Framework preset: Vite
- Node.js version: 22（Repository 已提供 `.nvmrc`）
- Build command: `npm run build`
- Build output directory: `dist`
- Environment variables（Production / Preview 視需要分別設定）：
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`

## Supabase
資料庫 Migration 位於 `supabase/migrations/`，Edge Functions 位於 `supabase/functions/`。
目前已部署：
- `manage-users`：JWT 驗證；僅 active director／manager 可建立帳號、修改帳號、停用／恢復及重設密碼；使用 username 對應內部合成 Auth email。
- `bootstrap-first-manager`：JWT 驗證；只允許已驗證的 `flighte001@gmail.com` 在完全沒有 user profile 時建立首位公司帳號 `eason`（業務一部經理），建立時由使用者輸入密碼。舊 `bootstrap-first-director` 已改為 HTTP 410 retired，不再建立 director profile。
- `setup-attachment-storage`：JWT 驗證；僅 active director／manager 可建立或重新套用 private bucket `knowledge-attachments`（圖片、PDF、Office、文字檔，10 MB／檔；不允許 MP3／MP4）。

首位公司帳號啟用流程：使用已驗證的專案 owner 身分 `flighte001@gmail.com` 登入前端，在一次性初始化頁面設定 `eason` 密碼並建立公司帳號；owner 不建立公司 profile。完成後登出 owner，以 `eason`＋密碼登入，再由帳號管理新增其他同仁。首位主管登入後，前往個人設定按「初始化附件儲存空間」建立私有 bucket。

## 權限原則
- director 與 manager 完全同權。
- director 的 `department_id` 必須為 NULL。
- manager、business、sdr 必須屬於 `dept_1`、`dept_2`、`dept_6` 之一。
- business 與 sdr 可讀取三大內容模組，不可修改內容或存取主管區／帳號管理。
- 所有資料表啟用 RLS；停用帳號的資料存取由 RLS 阻擋。

## 驗證
```bash
npm run build
```
目前以 GitHub Actions 執行 TypeScript 與 Vite production build。真實帳號 JWT 權限測試須在建立首位 director 及測試帳號後執行。
