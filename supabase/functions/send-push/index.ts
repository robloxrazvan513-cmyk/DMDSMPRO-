import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { importPKCS8, SignJWT } from "npm:jose@5.9.6";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
async function googleAccessToken(serviceAccount: any) {
  const key = await importPKCS8(serviceAccount.private_key, "RS256");
  const now = Math.floor(Date.now()/1000);
  const assertion = await new SignJWT({ scope: "https://www.googleapis.com/auth/firebase.messaging" })
    .setProtectedHeader({ alg: "RS256", typ: "JWT" }).setIssuer(serviceAccount.client_email)
    .setSubject(serviceAccount.client_email).setAudience("https://oauth2.googleapis.com/token")
    .setIssuedAt(now).setExpirationTime(now+3600).sign(key);
  const response = await fetch("https://oauth2.googleapis.com/token", { method:"POST", headers:{"content-type":"application/x-www-form-urlencoded"}, body:new URLSearchParams({ grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error_description || data.error || "Google OAuth failed");
  return data.access_token as string;
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });
  try {
    const auth = req.headers.get("Authorization") || "";
    if (!auth.startsWith("Bearer ")) return Response.json({ error:"Autentificare necesară." }, { status:401, headers:cors });
    const url = Deno.env.get("SUPABASE_URL")!, anon = Deno.env.get("SUPABASE_ANON_KEY")!, serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const userClient = createClient(url, anon, { global:{ headers:{ Authorization:auth } } });
    const { data:{ user }, error:userError } = await userClient.auth.getUser();
    if (userError || !user) return Response.json({ error:"Sesiune invalidă. Conectează-te din nou." }, { status:401, headers:cors });
    const admin = createClient(url, serviceKey);
    const { data:profile, error:profileError } = await admin.from("profiles").select("active,role").eq("id",user.id).maybeSingle();
    const allowedRoles = ["founder", "cofounder", "manager", "administrator"];
    if (profileError || !profile?.active || !allowedRoles.includes(String(profile?.role ?? "").toLowerCase())) return Response.json({ error:"Doar fondatorul, cofondatorul, managerul sau administratorul poate trimite notificări." }, { status:403, headers:cors });
    const { title, body } = await req.json();
    if (typeof title !== "string" || typeof body !== "string" || !title.trim() || !body.trim() || title.length>100 || body.length>500) return Response.json({ error:"Titlu sau mesaj invalid." }, { status:400, headers:cors });
    const raw = Deno.env.get("FIREBASE_SERVICE_ACCOUNT");
    if (!raw) throw new Error("Lipsește secretul FIREBASE_SERVICE_ACCOUNT în Supabase.");
    const serviceAccount = JSON.parse(raw), projectId = serviceAccount.project_id;
    if (projectId !== "dmdsmpro-3e0ad") throw new Error("Contul de serviciu Firebase trebuie să aparțină proiectului dmdsmpro-3e0ad (DMD SMPRO), folosit de aplicația Android.");
    const accessToken = await googleAccessToken(serviceAccount);
    const { data:devices, error:devicesError } = await admin.from("device_tokens").select("token").eq("app_id", "com.dmdsmpro.app").eq("platform", "android");
    if (devicesError) throw devicesError;
    let sent=0, failed=0;
    for (const device of (devices || [])) {
      const response = await fetch(`https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`, { method:"POST", headers:{ Authorization:`Bearer ${accessToken}`, "content-type":"application/json" }, body:JSON.stringify({ message:{ token:device.token, notification:{ title:title.trim(), body:body.trim() }, data:{ title:title.trim(), body:body.trim() } } }) });
      if (response.ok) sent++; else {
        failed++;
        const errorData = await response.json().catch(()=>({}));
        if (errorData?.error?.details?.some((d:any)=>d.errorCode==="UNREGISTERED")) await admin.from("device_tokens").delete().eq("token",device.token);
      }
    }
    return Response.json({ ok:true, sent, failed, total:(devices||[]).length }, { headers:cors });
  } catch (e) { return Response.json({ error:e?.message ?? "Push failed" }, { status:500, headers:cors }); }
});
