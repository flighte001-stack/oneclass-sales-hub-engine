import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const bucketName = "knowledge-attachments";
const allowedMimeTypes = [
  "image/png", "image/jpeg", "image/webp", "image/gif",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/plain", "text/csv", "text/html",
];

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) throw new Error("Server configuration missing");

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: authData, error: authError } = await admin.auth.getUser(authorization.slice(7));
    if (authError || !authData.user) return json({ error: "Unauthorized" }, 401);

    const { data: actor, error: actorError } = await admin
      .from("user_profiles")
      .select("id, role, status")
      .eq("auth_user_id", authData.user.id)
      .maybeSingle();

    if (actorError || !actor || actor.status !== "active" || !["director", "manager"].includes(actor.role)) {
      return json({ error: "Forbidden" }, 403);
    }

    const { data: existing, error: listError } = await admin.storage.listBuckets();
    if (listError) throw listError;
    if (existing?.some((bucket) => bucket.name === bucketName)) {
      const { error: updateError } = await admin.storage.updateBucket(bucketName, {
        public: false,
        fileSizeLimit: 10 * 1024 * 1024,
        allowedMimeTypes,
      });
      if (updateError) throw updateError;
      return json({ ok: true, bucket: bucketName, already_exists: true, secured: true });
    }

    const { error: createError } = await admin.storage.createBucket(bucketName, {
      public: false,
      fileSizeLimit: 10 * 1024 * 1024,
      allowedMimeTypes,
    });
    if (createError) throw createError;

    await admin.from("audit_logs").insert({
      target_table: "storage.buckets",
      target_id: bucketName,
      action: "create_private_attachment_bucket",
      after_json: { public: false, file_size_limit: 10485760, allowed_mime_types: allowedMimeTypes },
      changed_by: actor.id,
    });

    return json({ ok: true, bucket: bucketName, public: false, max_file_size_mb: 10 });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unexpected error" }, 400);
  }
});
