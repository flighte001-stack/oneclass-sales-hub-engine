import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const departments = new Set(["dept_1", "dept_2", "dept_6"]);
const roles = new Set(["director", "manager", "business", "sdr"]);
const syntheticEmail = (username: string) => username + "@accounts.oneclass.invalid";
function canonicalUsername(value: unknown) {
  const username = String(value ?? "").trim().toLowerCase();
  if (!/^[a-z0-9]+$/.test(username)) throw new Error("帳號只能使用英文字母與數字。");
  return username;
}
function validateRoleDepartment(role: string, departmentId: string | null) {
  if (!roles.has(role)) throw new Error("職務設定不合法");
  if (role === "director" && departmentId !== null) throw new Error("處長不隸屬單一部門，department_id 必須為 NULL");
  if (role !== "director" && (!departmentId || !departments.has(departmentId))) throw new Error("經理、業務及 SDR 必須指定有效部門");
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) throw new Error("Server configuration missing");
    const admin = createClient(supabaseUrl, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: authData, error: authError } = await admin.auth.getUser(authorization.slice(7));
    if (authError || !authData.user) return json({ error: "Unauthorized" }, 401);
    const { data: actor, error: actorError } = await admin.from("user_profiles").select("id, role, status").eq("auth_user_id", authData.user.id).maybeSingle();
    if (actorError || !actor || actor.status !== "active" || !["director", "manager"].includes(actor.role)) return json({ error: "Forbidden" }, 403);
    const body = await req.json();
    const action = body?.action;
    if (action === "create_user") {
      const username = canonicalUsername(body.username);
      const password = String(body.password ?? "");
      const chineseName = String(body.chinese_name ?? "").trim();
      const englishName = String(body.english_name ?? "").trim();
      const role = String(body.role ?? "");
      const departmentId = body.department_id === null || body.department_id === "" ? null : String(body.department_id);
      if (password.length < 6 || !chineseName || !englishName) return json({ error: "請填寫至少 6 個字元密碼及完整姓名" }, 400);
      validateRoleDepartment(role, departmentId);
      const { data: created, error: createError } = await admin.auth.admin.createUser({ email: syntheticEmail(username), password, email_confirm: true });
      if (createError || !created.user) return json({ error: createError?.message ?? "建立登入帳號失敗" }, 400);
      const { data: profile, error: profileError } = await admin.from("user_profiles").insert({
        auth_user_id: created.user.id, username, email: null, chinese_name: chineseName, english_name: englishName,
        department_id: departmentId, role, status: "active", created_by: actor.id,
      }).select("id, username, chinese_name, english_name, department_id, role, status").single();
      if (profileError || !profile) {
        await admin.auth.admin.deleteUser(created.user.id);
        return json({ error: profileError?.message ?? "建立個人資料失敗，已回復登入帳號" }, 400);
      }
      await admin.from("audit_logs").insert({ target_table: "user_profiles", target_id: profile.id, action: "create_account", after_json: profile, changed_by: actor.id });
      return json({ data: profile }, 201);
    }
    if (action === "update_user") {
      const profileId = String(body.profile_id ?? "");
      if (!profileId) return json({ error: "缺少 profile_id" }, 400);
      const { data: target, error: targetError } = await admin.from("user_profiles").select("id, auth_user_id, username, chinese_name, english_name, department_id, role, status").eq("id", profileId).single();
      if (targetError || !target) return json({ error: "找不到帳號" }, 404);
      const nextRole = body.role === undefined ? target.role : String(body.role);
      const nextDepartment = body.department_id === undefined ? target.department_id : (body.department_id === null || body.department_id === "" ? null : String(body.department_id));
      validateRoleDepartment(nextRole, nextDepartment);
      if (target.status === "active" && ["director", "manager"].includes(target.role) && !["director", "manager"].includes(nextRole)) {
        const { count, error: countError } = await admin.from("user_profiles").select("id", { count: "exact", head: true }).eq("status", "active").in("role", ["director", "manager"]);
        if (countError) throw countError;
        if ((count ?? 0) <= 1) return json({ error: "至少必須保留一位啟用中的處長或經理。" }, 409);
      }
      const patch: Record<string, unknown> = { role: nextRole, department_id: nextDepartment };
      for (const field of ["chinese_name", "english_name"] as const) if (body[field] !== undefined) patch[field] = String(body[field]).trim();
      if (body.username !== undefined) {
        const username = canonicalUsername(body.username);
        if (username !== target.username) {
          const { error } = await admin.auth.admin.updateUserById(target.auth_user_id, { email: syntheticEmail(username), email_confirm: true });
          if (error) return json({ error: error.message }, 400);
          patch.username = username;
        }
      }
      const { data: updated, error: updateError } = await admin.from("user_profiles").update(patch).eq("id", profileId).select("id, username, chinese_name, english_name, department_id, role, status").single();
      if (updateError) return json({ error: updateError.message }, 400);
      await admin.from("audit_logs").insert({ target_table: "user_profiles", target_id: profileId, action: "update_account", before_json: target, after_json: updated, changed_by: actor.id });
      return json({ data: updated });
    }
    if (action === "set_status") {
      const profileId = String(body.profile_id ?? "");
      const status = String(body.status ?? "");
      if (!profileId || !["active", "disabled"].includes(status)) return json({ error: "參數不正確" }, 400);
      const { data: target, error } = await admin.from("user_profiles").select("id, auth_user_id, username, role, status, deleted_at").eq("id", profileId).single();
      if (error || !target || target.deleted_at) return json({ error: "找不到帳號（可能已移除）" }, 404);
      if (target.id === actor.id && status === "disabled") return json({ error: "不能停用自己的帳號。" }, 409);
      if (target.role === "director" && actor.role !== "director") return json({ error: "處長帳號只有處長本人可以停用或恢復。" }, 403);
      if (target.status !== status && ["director", "manager"].includes(target.role)) {
        const { count, error: countError } = await admin.from("user_profiles").select("id", { count: "exact", head: true }).eq("status", "active").in("role", ["director", "manager"]);
        if (countError) throw countError;
        if (status === "disabled" && (count ?? 0) <= 1) return json({ error: "至少必須保留一位啟用中的處長或經理。" }, 409);
      }
      if (target.auth_user_id) {
        const { error: authUpdateError } = await admin.auth.admin.updateUserById(target.auth_user_id, { ban_duration: status === "disabled" ? "876000h" : "none" });
        if (authUpdateError) return json({ error: authUpdateError.message }, 400);
      }
      const { data: updated, error: statusError } = await admin.from("user_profiles").update({ status }).eq("id", profileId).select("id, username, status").single();
      if (statusError) return json({ error: statusError.message }, 400);
      await admin.from("audit_logs").insert({ target_table: "user_profiles", target_id: profileId, action: status === "disabled" ? "disable_account" : "restore_account", before_json: target, after_json: updated, changed_by: actor.id });
      return json({ data: updated });
    }
    if (action === "reset_password") {
      const profileId = String(body.profile_id ?? "");
      const password = String(body.password ?? "");
      if (!profileId || password.length < 6) return json({ error: "請提供帳號及至少 6 個字元的新密碼" }, 400);
      const { data: target, error } = await admin.from("user_profiles").select("id, auth_user_id").eq("id", profileId).single();
      if (error || !target?.auth_user_id) return json({ error: "找不到有效的登入帳號" }, 404);
      const { error: resetError } = await admin.auth.admin.updateUserById(target.auth_user_id, { password });
      if (resetError) return json({ error: resetError.message }, 400);
      await admin.from("audit_logs").insert({ target_table: "user_profiles", target_id: profileId, action: "reset_password", after_json: { password_reset: true }, changed_by: actor.id });
      return json({ ok: true });
    }
    if (action === "delete_account") {
      const profileId = String(body.profile_id ?? "");
      if (!profileId) return json({ error: "缺少 profile_id" }, 400);
      const { data: target, error } = await admin.from("user_profiles").select("id, auth_user_id, username, chinese_name, english_name, role, status, deleted_at").eq("id", profileId).single();
      if (error || !target) return json({ error: "找不到帳號" }, 404);
      if (target.id === actor.id) return json({ error: "不能移除自己的帳號。" }, 409);
      if (target.role === "director" && actor.role !== "director") return json({ error: "處長帳號只有處長本人可以移除。" }, 403);
      if (!target.deleted_at && target.status !== "disabled") return json({ error: "要先停用帳號，才能移除。請先按「停用」，確認他不能登入後再移除。" }, 409);
      // 先封鎖登入，再標記移除並釋放登入帳號名稱（歷史文章/簽名靠姓名快照保留，不顯示登入資訊）
      if (target.auth_user_id) {
        const { error: banError } = await admin.auth.admin.updateUserById(target.auth_user_id, { ban_duration: "876000h" });
        if (banError && !target.deleted_at) return json({ error: banError.message }, 400);
      }
      if (!target.deleted_at) {
        const archivedUsername = "removed-" + target.id.replace(/-/g, "").slice(0, 16);
        const { error: deleteError } = await admin.from("user_profiles")
          .update({ deleted_at: new Date().toISOString(), username: archivedUsername, email: null })
          .eq("id", profileId);
        if (deleteError) return json({ error: deleteError.message }, 400);
        // 個人偏好/收藏/卡片設定一併清掉；文章、簽名、操作紀錄保留
        await admin.from("user_bookmarks").delete().eq("user_id", profileId);
        await admin.from("user_card_prefs").delete().eq("user_id", profileId);
        await admin.from("user_preferences").delete().eq("user_id", profileId);
      }
      // 真的刪除登入身分（auth 使用者）；profile 列保留給歷史署名關聯，auth_user_id 會被設為 null
      if (target.auth_user_id) {
        const { error: authDeleteError } = await admin.auth.admin.deleteUser(target.auth_user_id);
        if (authDeleteError) return json({ error: "帳號已停用並標記移除，但登入身分刪除失敗，請再按一次移除重試：" + authDeleteError.message }, 400);
      }
      await admin.from("audit_logs").insert({ target_table: "user_profiles", target_id: profileId, action: "delete_account", before_json: target, after_json: { removed: true, display_name: target.chinese_name + "(" + target.english_name + ")" }, changed_by: actor.id });
      return json({ ok: true });
    }
    return json({ error: "Unsupported action" }, 400);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unexpected error" }, 400);
  }
});