import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  let createdUserId: string | null = null;
  let stage = "request_validation";
  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: authData, error: authError } = await admin.auth.getUser(authorization.slice(7));
    const owner = authData.user;
    if (authError || !owner || owner.email?.toLowerCase() !== "flighte001@gmail.com" || !owner.email_confirmed_at) return json({ error: "Only the verified project-owner identity can initialize the first company account." }, 403);
    const body = await req.json();
    const password = String(body?.password ?? "");
    if (password.length < 6) return json({ error: "請設定至少 6 個字元的 eason 登入密碼。" }, 400);
    stage = "check_existing_profiles";
    const { count, error: countError } = await admin.from("user_profiles").select("id", { count: "exact", head: true });
    if (countError) {
      console.error("bootstrap profile count query failed", JSON.stringify({
        code: countError.code ?? null,
        details: countError.details ?? null,
        hint: countError.hint ?? null,
        message: countError.message ?? null,
      }));
      return json({ error: countError.message || "無法查詢公司帳號資料表", stage, code: countError.code ?? null, details: countError.details ?? null, hint: countError.hint ?? null }, 500);
    }
    if ((count ?? 0) !== 0) return json({ error: "初始化已關閉：系統已有公司帳號。" }, 409);
    stage = "create_auth_user";
    const syntheticEmail = "eason@accounts.oneclass.invalid";
    const { data: created, error: createError } = await admin.auth.admin.createUser({ email: syntheticEmail, password, email_confirm: true });
    if (createError || !created.user) return json({ error: createError?.message ?? "建立登入帳號失敗", stage, code: createError?.code ?? null }, 400);
    createdUserId = created.user.id;
    stage = "insert_user_profile";
    const { data: profile, error: profileError } = await admin.from("user_profiles").insert({
      auth_user_id: created.user.id, username: "eason", email: null,
      chinese_name: "待補中文姓名", english_name: "Eason",
      department_id: "dept_1", role: "manager", status: "active",
    }).select("id, username, chinese_name, english_name, department_id, role, status").single();
    if (profileError || !profile) throw profileError ?? new Error("建立公司個人資料失敗");
    stage = "write_audit_log";
    const { error: auditError } = await admin.from("audit_logs").insert({ target_table: "user_profiles", target_id: profile.id, action: "bootstrap_first_manager", after_json: profile, changed_by: profile.id });
    if (auditError) console.error("bootstrap audit log write failed", JSON.stringify(auditError));
    return json({ ok: true, profile });
  } catch (error) {
    // Do not let a cleanup failure mask the original bootstrap error.
    const detail = error && typeof error === "object" && "message" in error ? String((error as { message: unknown }).message) : String(error ?? "Unknown error");
    const code = error && typeof error === "object" && "code" in error ? String((error as { code: unknown }).code) : undefined;
    console.error("bootstrap-first-manager failed", JSON.stringify({ stage, name: error instanceof Error ? error.name : typeof error, message: detail, code }));
    return json({ error: detail, stage, ...(code ? { code } : {}) }, 400);
  }
});