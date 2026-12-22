// Retired 2026-12-22: Owner/bootstrap initialization removed.
// The default manager account is provisioned directly in Supabase Auth + user_profiles.
// This function is deleted from Supabase; do not redeploy.
Deno.serve(() => new Response(JSON.stringify({ error: "Retired" }), { status: 410, headers: { "Content-Type": "application/json" } }));
