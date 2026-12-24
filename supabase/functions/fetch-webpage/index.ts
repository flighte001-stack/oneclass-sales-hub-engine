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

function stripTags(t:string):string{return t.replace(/<[^>]*>/g," ").replace(/&nbsp;/gi," ").replace(/\s+/g," ").trim();}
function normText(t:string):string{return stripTags(t).replace(/^\d+\s*[|｜]?\s*/,"").replace(/[\s|｜:：、，,。.·・\-—_]/g,"").toLowerCase();}
// 轉存時修正錨點對應：導覽連結 href="#id" 但段落沒有該 id 時，依連結文字找最接近的標題/段落並補上 id，
// 之後在系統內點導覽就能捲到對應段落。回傳檢查報告（不含 HTML 本身）。
function fixAnchors(html:string):{html:string,report:{anchors:{href:string,text:string,found:boolean,fixed:boolean}[],ids:string[]}}{
  const ids=new Set<string>();
  for(const m of html.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi))ids.add(m[1]);
  const report:{href:string,text:string,found:boolean,fixed:boolean}[]=[];
  const anchorRe=/<a\b[^>]*href\s*=\s*["']#([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  const missing:{id:string,text:string}[]=[];
  for(const m of html.matchAll(anchorRe)){
    let id=m[1];try{id=decodeURIComponent(id);}catch{/* keep */}
    const text=stripTags(m[2]).slice(0,80);
    const found=!!id&&ids.has(id);
    report.push({href:"#"+m[1],text,found,fixed:false});
    if(id&&!found)missing.push({id,text});
  }
  for(const miss of missing){
    const want=normText(miss.text);
    if(want.length<2)continue;
    // 找標題/段落開頭標籤，文字與連結文字最接近者補 id（已有 id 者跳過）
    const tagRe=/<(h1|h2|h3|h4|section|article)(\b[^>]*)>([\s\S]{0,600}?)(?=<\/(?:h1|h2|h3|h4)>|<h[1-4]\b|<section\b|<article\b|$)/gi;
    let best:{index:number,full:string,tag:string,attrs:string,score:number}|null=null;
    for(const m of html.matchAll(tagRe)){
      if(/\bid\s*=/i.test(m[2]))continue;
      const ht=normText(m[3]);
      if(!ht)continue;
      let score=0;
      if(ht===want)score=100;else if(ht.startsWith(want))score=80;else if(ht.includes(want))score=60;
      else{
        // 前綴共同字數（例如連結「成交30天內分工」vs 標題「成交30天內先判斷…」）
        let common=0;while(common<Math.min(ht.length,want.length)&&ht[common]===want[common])common++;
        if(common>=4)score=30+common;
      }
      if(score>0&&(!best||score>best.score))best={index:m.index??0,full:m[0],tag:m[1],attrs:m[2],score};
    }
    if(best&&best.score>=34){
      const openLen=best.tag.length+best.attrs.length+2;
      const replacement=best.full.slice(0,openLen-1)+` id="${miss.id.replace(/"/g,"")}">`+best.full.slice(openLen);
      html=html.slice(0,best.index)+replacement+html.slice(best.index+best.full.length);
      ids.add(miss.id);
      const row=report.find(r=>r.href==="#"+miss.id&&!r.found);
      if(row){row.found=true;row.fixed=true;}
    }
  }
  return {html,report:{anchors:report,ids:[...ids].slice(0,100)}};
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
    const {data:actor}=await admin.from("user_profiles").select("id,status,role,department_id").eq("auth_user_id",u.user.id).maybeSingle();
    if(!actor||actor.status!=="active")return json({error:"帳號未啟用"},403);
    const {url,content_id}=await req.json().catch(()=>({}));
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
    const fixed=fixAnchors(html);html=fixed.html;
    const title=(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]??"").trim();
    // 帶 content_id 時直接存入該筆內容，成為系統自有資料，之後開啟不再連外部抓取。
    let persisted=false;
    if(typeof content_id==="string"&&content_id){
      const {data:item}=await admin.from("content_items").select("id,department_id,created_by,custom_data").eq("id",content_id).maybeSingle();
      if(item){
        const canEdit=["director","manager"].includes(actor.role)||item.created_by===actor.id||(actor.department_id&&item.department_id===actor.department_id);
        if(canEdit){
          const customData={...((item.custom_data as Record<string,unknown>)??{}),__webpage:{kind:"html",html,url:target.href,name:title||undefined,fetched_at:new Date().toISOString()}};
          const {error:upErr}=await admin.from("content_items").update({custom_data:customData,updated_by:actor.id}).eq("id",content_id);
          persisted=!upErr;
        }
      }
    }
    return json({html,final_url:target.href,title,size:buf.byteLength,persisted,anchor_report:fixed.report});
  }catch(e){return json({error:e instanceof Error?e.message:"抓取失敗，請稍後再試或改上傳 .html 檔"},422);}
});
