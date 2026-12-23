import { createClient } from "npm:@supabase/supabase-js@2";
const cors = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(b:unknown,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{...cors,"Content-Type":"application/json"}});
const MAX=5*1024*1024;
function privateIp(ip:string):boolean{
  if(ip.includes(":")){const v=ip.toLowerCase();return v==="::1"||v.startsWith("fe8")||v.startsWith("fe9")||v.startsWith("fea")||v.startsWith("feb")||v.startsWith("fc")||v.startsWith("fd")||v.startsWith("::ffff:127.")||v.startsWith("::ffff:10.")||v.startsWith("::ffff:192.168.");}
  const p=ip.split(".").map(Number);if(p.length!==4||p.some(isNaN))return true;
  return p[0]===0||p[0]===10||p[0]===127||(p[0]===169&&p[1]===254)||(p[0]===172&&p[1]>=16&&p[1]<=31)||(p[0]===192&&p[1]===168)||(p[0]===100&&p[1]>=64&&p[1]<=127)||p[0]>=224;
}
async function checkUrl(raw:string):Promise<URL>{
  const u=new URL(raw);
  if(!["http:","https:"].includes(u.protocol))throw new Error("只支援 http/https 網址");
  const host=u.hostname.toLowerCase();
  if(host==="localhost"||host.endsWith(".local")||host.endsWith(".internal"))throw new Error("不支援內部網址");
  if(/^[\d.]+$/.test(host)||host.includes(":")){if(privateIp(host))throw new Error("不支援內部網址");}
  else{try{const [a,aaaa]=await Promise.allSettled([Deno.resolveDns(host,"A"),Deno.resolveDns(host,"AAAA")]);
    const ips=[...(a.status==="fulfilled"?a.value:[]),...(aaaa.status==="fulfilled"?aaaa.value:[])];
    if(ips.some(privateIp))throw new Error("不支援內部網址");}catch(e){if(e instanceof Error&&e.message.includes("內部"))throw e;}}
  return u;
}
function absolutize(html:string,base:string):string{
  const abs=(v:string)=>{try{return new URL(v,base).href;}catch{return v;}};
  html=html.replace(/\b(src|href|action|poster)\s*=\s*(["'])(.*?)\2/gi,(m,a,q,v)=>/^(data:|blob:|javascript:|mailto:|tel:|#)/i.test(v.trim())?m:`${a}=${q}${abs(v.trim())}${q}`);
  html=html.replace(/\bsrcset\s*=\s*(["'])(.*?)\1/gi,(m,q,v)=>`srcset=${q}${v.split(",").map(part=>{const t=part.trim().split(/\s+/);if(t[0]&&!/^data:/i.test(t[0]))t[0]=abs(t[0]);return t.join(" ");}).join(", ")}${q}`);
  html=html.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi,(m,q,v)=>/^(data:|blob:|#)/i.test(v.trim())?m:`url(${q}${abs(v.trim())}${q})`);
  if(!/<base\s/i.test(html))html=html.replace(/<head([^>]*)>/i,`<head$1><base href="${base}">`);
  return html;
}
Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  if(req.method!=="POST")return json({error:"不支援的方法"},405);
  try{
    const auth=req.headers.get("Authorization");
    if(!auth?.startsWith("Bearer "))return json({error:"請先登入"},401);
    const admin=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false}});
    const {data:u,error:ae}=await admin.auth.getUser(auth.slice(7));
    if(ae||!u.user)return json({error:"請先登入"},401);
    const {data:actor}=await admin.from("user_profiles").select("status").eq("auth_user_id",u.user.id).maybeSingle();
    if(!actor||actor.status!=="active")return json({error:"帳號未啟用"},403);
    const {url}=await req.json().catch(()=>({}));
    if(typeof url!=="string"||!url.trim())return json({error:"請貼上網頁網址"},400);
    let target=await checkUrl(url.trim());
    let res:Response|null=null;
    for(let i=0;i<4;i++){
      res=await fetch(target.href,{redirect:"manual",headers:{"User-Agent":"Mozilla/5.0 OneClassSalesHub/1.0","Accept":"text/html,application/xhtml+xml"},signal:AbortSignal.timeout(20000)});
      if([301,302,303,307,308].includes(res.status)){const loc=res.headers.get("location");if(!loc)break;target=await checkUrl(new URL(loc,target.href).href);continue;}
      break;
    }
    if(!res||!res.ok)return json({error:`抓不到這個網頁（對方回應 ${res?.status??"無"}），請確認網址能公開開啟，或改上傳 .html 檔`},422);
    const ct=res.headers.get("content-type")??"";
    if(!/text\/html|application\/xhtml/i.test(ct))return json({error:"這個網址不是網頁內容，請改用上傳檔案或連結網址欄位"},422);
    const len=Number(res.headers.get("content-length")??0);
    if(len>MAX)return json({error:"網頁太大（超過 5 MB），請改上傳 .html 檔"},422);
    const buf=await res.arrayBuffer();
    if(buf.byteLength>MAX)return json({error:"網頁太大（超過 5 MB），請改上傳 .html 檔"},422);
    let html=new TextDecoder("utf-8").decode(buf);
    if(!/<html|<!doctype/i.test(html.slice(0,2000)))return json({error:"抓到的內容不是完整網頁，請改上傳 .html 檔"},422);
    html=absolutize(html,target.href);
    const title=(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]??"").trim();
    return json({html,final_url:target.href,title,size:buf.byteLength});
  }catch(e){return json({error:e instanceof Error?e.message:"抓取失敗，請稍後再試或改上傳 .html 檔"},422);}
});
