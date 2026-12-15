import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });
  try {
    const expectedKey = Deno.env.get("APP_SUPABASE_PUBLISHABLE_KEY") ?? "";
    if (!expectedKey || req.headers.get("apikey") !== expectedKey) return Response.json({ error: "Unauthorized" }, { status: 401, headers: cors });
    const { token, platform = "android", app_id = "com.dmdsmpro.app" } = await req.json();
    if (typeof token !== "string" || token.length < 40 || token.length > 4096) return Response.json({ error: "Invalid device token" }, { status: 400, headers: cors });
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { error } = await admin.from("device_tokens").upsert({ token, platform: String(platform).slice(0,20), app_id: String(app_id).slice(0,100), updated_at: new Date().toISOString() }, { onConflict: "token" });
    if (error) throw error;
    return Response.json({ ok: true }, { headers: cors });
  } catch (e) { return Response.json({ error: e?.message ?? "Registration failed" }, { status: 500, headers: cors }); }
});
