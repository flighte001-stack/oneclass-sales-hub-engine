import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return Response.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) throw new Error("Server configuration missing");

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const token = authHeader.slice("Bearer ".length);
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    const authUser = authData.user;
    if (authError || !authUser || authUser.email?.toLowerCase() !== "flighte001@gmail.com" || !authUser.email_confirmed_at) {
      return Response.json({ error: "Only the verified project-owner account can bootstrap the first director" }, { status: 403, headers: corsHeaders });
    }

    const { count, error: countError } = await admin.from("user_profiles")
      .select("id", { count: "exact", head: true });
    if (countError) throw countError;
    if ((count ?? 0) !== 0) {
      return Response.json({ error: "Bootstrap is closed because a profile already exists" }, { status: 409, headers: corsHeaders });
    }

    const { data: profile, error: insertError } = await admin.from("user_profiles").insert({
      auth_user_id: authUser.id,
      email: authUser.email,
      chinese_name: "請修改中文姓名",
      english_name: "Owner",
      department_id: null,
      role: "director",
      status: "active",
    }).select("id, email, role, department_id, status").single();
    if (insertError) throw insertError;

    await admin.from("audit_logs").insert({
      target_table: "user_profiles",
      target_id: profile.id,
      action: "bootstrap_first_director",
      after_json: profile,
      changed_by: profile.id,
    });

    return Response.json({ ok: true, profile }, { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unexpected error" }, { status: 400, headers: corsHeaders });
  }
});