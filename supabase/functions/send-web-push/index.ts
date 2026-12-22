import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
const cors={ "Access-Control-Allow-Origin":"https://robloxrazvan513-cmyk.github.io", "Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods":"POST, OPTIONS" };
Deno.serve(async req=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  if(req.method!=="POST")return Response.json({error:"Method not allowed"},{status:405,headers:cors});
  try{
    const url=Deno.env.get("SUPABASE_URL")!,anon=Deno.env.get("SUPABASE_ANON_KEY")!,service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const auth=req.headers.get("Authorization")||"";
    const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}}});
    const {data:{user},error:userError}=await userClient.auth.getUser();
    if(userError||!user)return Response.json({error:"Authentication required"},{status:401,headers:cors});
    const admin=createClient(url,service);
    const {data:profile}=await admin.from("profiles").select("role,active").eq("id",user.id).maybeSingle();
    if(!profile?.active||!["founder","cofounder","manager","administrator"].includes(String(profile.role||"").toLowerCase()))return Response.json({error:"Admin access required"},{status:403,headers:cors});
    const publicKey=Deno.env.get("VAPID_PUBLIC_KEY")!,privateKey=Deno.env.get("VAPID_PRIVATE_KEY")!,subject=Deno.env.get("VAPID_SUBJECT")||"mailto:admin@example.com";
    webpush.setVapidDetails(subject,publicKey,privateKey);
    const body=await req.json(),title=String(body.title||"Notificare DMDSMPRO").slice(0,100),message=String(body.body||"Ai un anunț nou pe DMDSMPRO.").slice(0,500);
    const {data:subs,error}=await admin.from("web_push_subscriptions").select("id,endpoint,p256dh,auth");
    if(error)throw error;
    let sent=0,failed=0;
    for(const sub of subs||[]){try{await webpush.sendNotification({endpoint:sub.endpoint,keys:{p256dh:sub.p256dh,auth:sub.auth}},JSON.stringify({title,body:message,url:"/DMDSMPRO-/"}));sent++;}catch(e){failed++;if(e?.statusCode===404||e?.statusCode===410)await admin.from("web_push_subscriptions").delete().eq("id",sub.id);}}
    return Response.json({sent,failed,total:(subs||[]).length},{headers:cors});
  }catch(e){return Response.json({error:String(e?.message||e)},{status:500,headers:cors});}
});
