import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", {headers:cors});
  if (req.method !== "POST") return Response.json({error:"Method not allowed"},{status:405,headers:cors});
  try {
    const url=Deno.env.get("SUPABASE_URL")!, anon=Deno.env.get("SUPABASE_ANON_KEY")!, serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const auth=req.headers.get("Authorization")||"";
    if(!auth.startsWith("Bearer ")) return Response.json({error:"Trebuie să te conectezi."},{status:401,headers:cors});
    const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}}});
    const {data:{user},error:authError}=await userClient.auth.getUser();
    if(authError||!user) return Response.json({error:"Sesiune invalidă."},{status:401,headers:cors});
    const {data:profile,error:profileError}=await userClient.from("profiles").select("active").eq("id",user.id).maybeSingle();
    if(profileError||!profile?.active) return Response.json({error:"Contul nu este încă aprobat de fondator."},{status:403,headers:cors});
    const {token,platform="android",app_id="com.dmdsmpro.app"}=await req.json();
    if(typeof token!=="string"||token.length<40||token.length>4096) return Response.json({error:"Token de dispozitiv invalid."},{status:400,headers:cors});
    const admin=createClient(url,serviceKey);
    const {error}=await admin.from("device_tokens").upsert({token,user_id:user.id,platform:String(platform).slice(0,20),app_id:String(app_id).slice(0,100),updated_at:new Date().toISOString()},{onConflict:"token"});
    if(error) throw error;
    return Response.json({ok:true},{headers:cors});
  } catch(e) { return Response.json({error:e?.message??"Înregistrarea dispozitivului a eșuat."},{status:500,headers:cors}); }
});