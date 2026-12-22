import { useCallback, useEffect, useMemo, useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import { Activity, BookOpen, Bookmark, Bell, BriefcaseBusiness, ChevronRight, CircleHelp, FileText, Folder, LayoutDashboard, LogOut, Menu, Moon, Plus, Search, Settings, Shield, Sun, Users, X } from "lucide-react";
import type { Session, User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "./lib/supabase";

type ContentBlock = { id:string; type:"heading"|"text"|"callout"|"list"; title:string; content:string };
type Attachment = { name:string; path:string; mime_type:string; size:number; uploaded_at:string; uploaded_by:string };
type Profile = { id:string; auth_user_id:string; username:string; chinese_name:string; english_name:string; department_id:string|null; role:"director"|"manager"|"business"|"sdr"; status:"active"|"disabled"; deleted_at?:string|null };
type CustomField = {id:string;module_id:string;field_key:string;label:string;field_type:"text"|"textarea"|"number"|"date"|"select"|"checkbox"|"url";options:string[];is_required:boolean;sort_order:number;is_enabled:boolean};
type Content = { id:string; custom_data?:Record<string,unknown>; module:string; department_id:string; title:string; summary:string|null; content:string; tags:string[]; status:string; is_pinned:boolean; created_at:string; updated_at:string; start_date?:string|null; end_date?:string|null; meeting_date?:string|null; resolution_summary?:string|null; reference_url?:string|null; reference_note?:string|null; step_code?:string|null; sort_order?:number; version?:string|null; effective_date?:string|null; stage?:string|null; blocks?:ContentBlock[]; attachments?:Attachment[] };
type Tab = string;
type SystemModule = {id:string;module_key:string;title:string;description:string;icon:string;is_enabled:boolean;sort_order:number;page_config:any};

const moduleLabels:Record<string,string>={onboarding:"新人教學",sop:"同仁工作 SOP",announcement:"公告與會議紀錄",links:"常用檔案/連結區"};
const deptLabels:Record<string,string>={dept_1:"業務一部",dept_2:"業務二部",dept_6:"業務六部"};
const roleLabels:Record<string,string>={director:"處長",manager:"經理",business:"業務",sdr:"SDR"};
const errorText=(e:unknown)=>e instanceof Error?e.message:"發生未預期錯誤";

export default function App(){
  const [session,setSession]=useState<Session|null>(null);
  const [user,setUser]=useState<User|null>(null);
  const [profile,setProfile]=useState<Profile|null>(null);
  const [loading,setLoading]=useState(true);
  const [tab,setTab]=useState<Tab>("dashboard");
  const [dark,setDark]=useState(true);
  const [fontScale,setFontScale]=useState(1);
  const [grid,setGrid]=useState("3x3");
  const [rows,setRows]=useState<Content[]>([]);
  const [accounts,setAccounts]=useState<Profile[]>([]);
  const [systemModules,setSystemModules]=useState<SystemModule[]>([]);
  const [customFields,setCustomFields]=useState<CustomField[]>([]);
  const [selectedConfigModuleId,setSelectedConfigModuleId]=useState("");
  const [fieldLabel,setFieldLabel]=useState("");
  const [fieldKey,setFieldKey]=useState("");
  const [fieldType,setFieldType]=useState<CustomField["field_type"]>("text");
  const [fieldOptions,setFieldOptions]=useState("");
  const [fieldRequired,setFieldRequired]=useState(false);
  const [editingFieldId,setEditingFieldId]=useState<string|null>(null);
  const [moduleTitle,setModuleTitle]=useState("");
  const [moduleKey,setModuleKey]=useState("");
  const [moduleDescription,setModuleDescription]=useState("");
  const [auditLogs,setAuditLogs]=useState<any[]>([]);
  const [bookmarkedIds,setBookmarkedIds]=useState<string[]>([]);
  const [query,setQuery]=useState("");
  const [filterDepartment,setFilterDepartment]=useState("all");
  const [filterStatus,setFilterStatus]=useState("all");
  const [filterType,setFilterType]=useState("all");
  const [filterFrom,setFilterFrom]=useState("");
  const [filterTo,setFilterTo]=useState("");
  const [busy,setBusy]=useState(false);
  const [editingAccount,setEditingAccount]=useState<Profile|null>(null);
  const [resetAccount,setResetAccount]=useState<Profile|null>(null);
  const [storageSetupBusy,setStorageSetupBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [showForm,setShowForm]=useState(false);
  const [editing,setEditing]=useState<Content|null>(null);
  const [accountForm,setAccountForm]=useState(false);
  const [showSupervisorForm,setShowSupervisorForm]=useState(false);
  const [mobileNav,setMobileNav]=useState(false);

  const isManager=profile?.role==="director"||profile?.role==="manager";
  const activeModule=systemModules.some(m=>m.module_key===tab&&m.is_enabled)?tab:null;
  const moduleTitleByKey=(key:string)=>systemModules.find(m=>m.module_key===key)?.title??moduleLabels[key]??key;

  const loadProfile=useCallback(async(currentUser:User|null)=>{
    if(!currentUser){setProfile(null);return;}
    const {data,error}=await supabase.from("user_profiles").select("*").eq("auth_user_id",currentUser.id).maybeSingle();
    if(error) throw error;
    if(!data||data.deleted_at){setProfile(null);setNotice("此帳號尚未建立公司資料，請聯絡主管。");await supabase.auth.signOut();return;}if(data.status!=="active"){setProfile(null);setNotice("此帳號已停用，請聯絡主管。");await supabase.auth.signOut();return;}
    setProfile(data as Profile);
    const {data:prefs}=await supabase.from("user_preferences").select("*").eq("user_id",data.id).maybeSingle();
    if(prefs){setDark(prefs.theme==="dark");setFontScale(Number(prefs.font_scale));setGrid(prefs.card_grid);}
  },[]);

  useEffect(()=>{
    if(!isSupabaseConfigured){setLoading(false);return;}
    supabase.auth.getSession().then(async({data})=>{setSession(data.session);setUser(data.session?.user??null);try{await loadProfile(data.session?.user??null);}catch(e){setNotice(errorText(e));}finally{setLoading(false);}});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{setSession(next);setUser(next?.user??null);if(!next)setProfile(null);else queueMicrotask(()=>loadProfile(next.user).catch(e=>setNotice(errorText(e))));});
    return()=>subscription.unsubscribe();
  },[loadProfile]);

  const loadSystemModules=useCallback(async()=>{if(!profile)return;const {data,error}=await supabase.from("system_modules").select("*").order("sort_order").order("title");if(error)throw error;setSystemModules((data??[]) as SystemModule[]);},[profile]);
  useEffect(()=>{if(profile)loadSystemModules().catch(e=>setNotice(errorText(e)));},[profile,loadSystemModules]);
  const createSystemModule=async(e:FormEvent)=>{e.preventDefault();if(!isManager)return;const key=moduleKey.trim().toLowerCase().replace(/[^a-z0-9_]/g,"_");if(!/^[a-z][a-z0-9_]{1,47}$/.test(key)){setNotice("模組代碼需以小寫英文字母開頭，只能包含英數字與底線，至少 2 碼。");return;}setBusy(true);try{const {data,error}=await supabase.from("system_modules").insert({module_key:key,title:moduleTitle.trim(),description:moduleDescription.trim(),icon:"Folder",sort_order:systemModules.length*10+40,created_by:profile?.id,updated_by:profile?.id}).select("*").single();if(error)throw error;const {error:menuError}=await supabase.from("system_menu_items").insert({label:data.title,route_key:key,module_id:data.id,sort_order:data.sort_order,visibility_roles:["director","manager","business","sdr"]});if(menuError)throw menuError;const perms=["director","manager","business","sdr"].map(role=>({role,module:key,can_read:true,can_create:role==="director"||role==="manager",can_update:role==="director"||role==="manager",can_delete:role==="director"||role==="manager"}));const {error:permError}=await supabase.from("role_permissions").insert(perms);if(permError)throw permError;setModuleTitle("");setModuleKey("");setModuleDescription("");await loadSystemModules();setNotice("模組已建立，已加入左側功能列。");}catch(err){setNotice(errorText(err));}finally{setBusy(false);}};
  const activeModuleId=systemModules.find(m=>m.module_key===activeModule)?.id??(selectedConfigModuleId||systemModules[0]?.id||null);
  const customFieldLabels=Object.fromEntries(customFields.map(field=>[field.field_key,field.label]));
  const loadCustomFields=useCallback(async()=>{
    if(!activeModuleId){setCustomFields([]);return;}
    const {data,error}=await supabase.from("system_custom_fields").select("*").eq("module_id",activeModuleId).order("sort_order").order("label");
    if(error)throw error;setCustomFields((data??[]) as CustomField[]);
  },[activeModuleId]);
  useEffect(()=>{loadCustomFields().catch(e=>setNotice(errorText(e)));},[loadCustomFields]);
  async function saveCustomField(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!isManager||!activeModuleId)return;
    const key=fieldKey.trim().toLowerCase().replace(/[^a-z0-9_]+/g,"_").replace(/^_+|_+$/g,"");
    if(!/^[a-z][a-z0-9_]{0,47}$/.test(key)){setNotice("欄位代碼需以英文字母開頭，只能使用英數字與底線。");return;}
    if(customFields.some(f=>f.field_key===key&&f.id!==editingFieldId)){setNotice("此模組已存在相同欄位代碼。");return;}
    const options=fieldType==="select"?fieldOptions.split("\n").map(x=>x.trim()).filter(Boolean):[];
    if(fieldType==="select"&&!options.length){setNotice("選項欄位至少需要一個選項。");return;}
    setBusy(true);
    const payload={module_id:activeModuleId,field_key:key,label:fieldLabel.trim(),field_type:fieldType,options,is_required:fieldRequired,sort_order:editingFieldId?(customFields.find(f=>f.id===editingFieldId)?.sort_order??100):(customFields.length+1)*10,is_enabled:true};
    const result=editingFieldId?await supabase.from("system_custom_fields").update(payload).eq("id",editingFieldId):await supabase.from("system_custom_fields").insert(payload);
    if(result.error)setNotice(result.error.message);else{setNotice(editingFieldId?"自訂欄位已更新。":"自訂欄位已建立。");setEditingFieldId(null);setFieldLabel("");setFieldKey("");setFieldOptions("");setFieldRequired(false);setFieldType("text");await loadCustomFields();}
    setBusy(false);
  }
  async function updateCustomField(id:string,patch:Partial<CustomField>){
    const {error}=await supabase.from("system_custom_fields").update(patch).eq("id",id);
    if(error)setNotice(error.message);else await loadCustomFields();
  }
  async function deleteCustomField(field:CustomField){
    if(!confirm("確定刪除此欄位設定？既有內容資料中的欄位值會保留，但不再顯示。"))return;
    const {error}=await supabase.from("system_custom_fields").delete().eq("id",field.id);
    if(error)setNotice(error.message);else{setNotice("欄位設定已刪除，既有資料值保留。");await loadCustomFields();}
  }
  const updateModule=async(id:string,patch:Partial<SystemModule>)=>{const {error}=await supabase.from("system_modules").update({...patch,updated_by:profile?.id,updated_at:new Date().toISOString()}).eq("id",id);if(error){setNotice(errorText(error));return;}await loadSystemModules();};
  const loadContent=useCallback(async()=>{
    if(!profile)return;
    if(tab==="favorites"){if(!bookmarkedIds.length){setRows([]);return;}const {data,error}=await supabase.from("content_items").select("*").in("id",bookmarkedIds).order("updated_at",{ascending:false});if(error)throw error;setRows((data??[]) as Content[]);return;}
    if(tab==="supervisor"){
      const {data,error}=await supabase.from("supervisor_announcements").select("*").is("deleted_at",null).order("created_at",{ascending:false});
      if(error)throw error;setRows((data??[]).map((x:any)=>({...x,module:"supervisor",status:"ongoing",is_pinned:false})) as Content[]);return;
    }
    let req=supabase.from("content_items").select("*").order("is_pinned",{ascending:false}).order("sort_order",{ascending:true}).order("updated_at",{ascending:false});
    if(activeModule&&!query)req=req.eq("module",activeModule);
    const {data,error}=await req;
    if(error)throw error;setRows((data??[]) as Content[]);
  },[profile,tab,activeModule,query,bookmarkedIds]);

  const loadBookmarks=useCallback(async()=>{
    if(!profile)return;const {data,error}=await supabase.from("user_bookmarks").select("content_id").eq("user_id",profile.id);if(error)throw error;setBookmarkedIds((data??[]).map(x=>x.content_id));
  },[profile]);

  const loadAuditLogs=useCallback(async()=>{
    if(!isManager)return;const {data,error}=await supabase.from("audit_logs").select("*").order("changed_at",{ascending:false}).limit(100);if(error)throw error;setAuditLogs(data??[]);
  },[isManager]);

  const loadAccounts=useCallback(async()=>{
    if(!isManager)return;
    const {data,error}=await supabase.from("user_profiles").select("*").order("created_at",{ascending:false});
    if(error)throw error;setAccounts((data??[]) as Profile[]);
  },[isManager]);

  useEffect(()=>{if(profile&&(activeModule||tab==="dashboard"||tab==="supervisor"||tab==="favorites"))loadContent().catch(e=>setNotice(errorText(e)));},[profile,tab,activeModule,loadContent]);
  useEffect(()=>{if(profile&&tab==="accounts")loadAccounts().catch(e=>setNotice(errorText(e)));},[profile,tab,loadAccounts]);
  useEffect(()=>{if(profile&&tab==="audit")loadAuditLogs().catch(e=>setNotice(errorText(e)));},[profile,tab,loadAuditLogs]);
  useEffect(()=>{if(profile)loadBookmarks().catch(e=>setNotice(errorText(e)));},[profile,loadBookmarks]);

  const canManageContent=(item:Content)=>isManager|| (!!profile?.department_id&&item.department_id===profile.department_id);
  const visibleRows=useMemo(()=>rows.filter(r=>{const haystack=[r.title,r.summary??"",r.content,r.stage??"",r.version??"",r.resolution_summary??"",r.reference_note??"",r.reference_url??"",JSON.stringify(r.blocks??[]),JSON.stringify(r.attachments??[]),(r.tags??[]).join(" ")].join(" ").toLowerCase();const date=(r.meeting_date??r.start_date??r.effective_date??r.created_at?.slice(0,10)??"");return (!query||haystack.includes(query.toLowerCase()))&&(filterDepartment==="all"||r.department_id===filterDepartment)&&(filterStatus==="all"||r.status===filterStatus)&&(filterType==="all"||r.module===filterType)&&(!filterFrom||date>=filterFrom)&&(!filterTo||date<=filterTo);}),[rows,query,filterDepartment,filterStatus,filterType,filterFrom,filterTo]);

  async function signIn(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setNotice("");const fd=new FormData(e.currentTarget);const username=String(fd.get("username")).trim().toLowerCase();const authEmail=/^[a-z0-9]+$/.test(username)?username+"@accounts.oneclass.invalid":null;if(!authEmail){setNotice("公司帳號只能使用英文字母與數字。");setBusy(false);return;}const {error}=await supabase.auth.signInWithPassword({email:authEmail,password:String(fd.get("password"))});if(error)setNotice("帳號或密碼錯誤");setBusy(false);}
  async function signOut(){await supabase.auth.signOut();setSession(null);setProfile(null);}
  async function setupAttachmentStorage(){setStorageSetupBusy(true);const {data,error}=await supabase.functions.invoke("setup-attachment-storage",{body:{}});setNotice(error?.message??data?.error??(data?.already_exists?"附件儲存空間已存在。":"附件儲存空間已建立。"));setStorageSetupBusy(false);}

  async function toggleBookmark(item:Content){if(!profile||item.module==="supervisor")return;const exists=bookmarkedIds.includes(item.id);const result=exists?await supabase.from("user_bookmarks").delete().eq("user_id",profile.id).eq("content_id",item.id):await supabase.from("user_bookmarks").insert({user_id:profile.id,content_id:item.id});if(result.error)setNotice(result.error.message);else{setBookmarkedIds(prev=>exists?prev.filter(id=>id!==item.id):[...prev,item.id]);if(tab==="favorites"&&exists)setRows(prev=>prev.filter(row=>row.id!==item.id));}}

  async function savePreferences(next:Partial<{theme:string;font_scale:number;card_grid:string}>){if(!profile)return;const value={user_id:profile.id,theme:next.theme??(dark?"dark":"light"),font_scale:next.font_scale??fontScale,card_grid:next.card_grid??grid};const {error}=await supabase.from("user_preferences").upsert(value);if(error)setNotice(error.message);}

  async function uploadAttachments(fd:FormData,existing:Attachment[]=[]):Promise<Attachment[]>{
    if(!profile)return existing;
    const files=fd.getAll("attachments").filter((value):value is File=>value instanceof File&&value.size>0);
    if(!files.length)return existing;
    const allowed=new Set(["image/png","image/jpeg","image/webp","image/gif","application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.ms-excel","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.ms-powerpoint","application/vnd.openxmlformats-officedocument.presentationml.presentation","text/plain","text/csv"]);
    const uploaded:Attachment[]=[];
    try{
      for(const file of files){
        if(!allowed.has(file.type))throw new Error(`不支援的附件格式：${file.name}`);
        if(file.size>10*1024*1024)throw new Error(`附件超過 10 MB：${file.name}`);
        const safeName=file.name.replace(/[^A-Za-z0-9_.-]/g,"_");
        const path=`content/${crypto.randomUUID()}-${safeName}`;
        const {error}=await supabase.storage.from("knowledge-attachments").upload(path,file,{cacheControl:"3600",upsert:false,contentType:file.type});
        if(error)throw error;
        uploaded.push({name:file.name,path,mime_type:file.type,size:file.size,uploaded_at:new Date().toISOString(),uploaded_by:profile.id});
      }
      return [...existing,...uploaded];
    }catch(error){
      if(uploaded.length)await supabase.storage.from("knowledge-attachments").remove(uploaded.map(file=>file.path));
      throw error;
    }
  }

  async function openAttachment(file:Attachment){
    const {data,error}=await supabase.storage.from("knowledge-attachments").createSignedUrl(file.path,300);
    if(error){setNotice(error.message);return;}
    window.open(data.signedUrl,"_blank","noopener,noreferrer");
  }

  async function saveSupervisor(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!profile)return;setBusy(true);const fd=new FormData(e.currentTarget);let uploaded:Attachment[]=[];
    try{
      const attachments=await uploadAttachments(fd,editing?.attachments??[]);uploaded=attachments.filter(file=>!(editing?.attachments??[]).some(old=>old.path===file.path));
      const payload={department_id:String(fd.get("department_id")),title:String(fd.get("title")).trim(),content:String(fd.get("content")??""),start_date:String(fd.get("start_date")??"")||null,end_date:String(fd.get("end_date")??"")||null,tags:String(fd.get("tags")??"").split(",").map(x=>x.trim()).filter(Boolean),attachments,created_by:editing?.id?undefined:profile.id,updated_by:profile.id};
      const result=editing?await supabase.from("supervisor_announcements").update(payload).eq("id",editing.id):await supabase.from("supervisor_announcements").insert(payload);
      if(result.error){if(uploaded.length)await supabase.storage.from("knowledge-attachments").remove(uploaded.map(file=>file.path));throw result.error;}
      setNotice("主管公告已儲存");setShowSupervisorForm(false);setEditing(null);await loadContent();
    }catch(error){setNotice(errorText(error));}finally{setBusy(false);}
  }

  async function saveContent(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!profile||!activeModule)return;setBusy(true);const fd=new FormData(e.currentTarget);let uploaded:Attachment[]=[];
    try{
      const attachments=await uploadAttachments(fd,editing?.attachments??[]);uploaded=attachments.filter(file=>!(editing?.attachments??[]).some(old=>old.path===file.path));
      let blocks:ContentBlock[]=[];try{const parsed=JSON.parse(String(fd.get("blocks")??"[]"));if(!Array.isArray(parsed))throw new Error();blocks=parsed;}catch{setNotice("內容積木格式錯誤，請重新整理後再試。");setBusy(false);return;}
      const payload={module:activeModule,blocks,department_id:String(fd.get("department_id")),title:String(fd.get("title")).trim(),step_code:String(fd.get("step_code")??"").trim()||null,sort_order:Number(fd.get("sort_order")??1),version:String(fd.get("version")??"").trim()||null,effective_date:String(fd.get("effective_date")??"")||null,stage:String(fd.get("stage")??"").trim()||null,summary:String(fd.get("summary")??"").trim()||null,content:String(fd.get("content")??""),tags:String(fd.get("tags")??"").split(",").map(x=>x.trim()).filter(Boolean),status:String(fd.get("status")),is_pinned:fd.get("is_pinned")==="on",start_date:String(fd.get("start_date")??"")||null,end_date:String(fd.get("end_date")??"")||null,meeting_date:String(fd.get("meeting_date")??"")||null,resolution_summary:String(fd.get("resolution_summary")??"").trim()||null,reference_url:String(fd.get("reference_url")??"").trim()||null,reference_note:String(fd.get("reference_note")??"").trim()||null,custom_data:Object.fromEntries(customFields.filter(f=>f.is_enabled).map(f=>[f.field_key,fd.get("custom_"+f.field_key)==="on"&&f.field_type==="checkbox"?true:String(fd.get("custom_"+f.field_key)??"")]).filter(([key,value])=>value!==""&&value!==null)),attachments,created_by:editing?.id?undefined:profile.id,updated_by:profile.id};
      const result=editing?await supabase.from("content_items").update(payload).eq("id",editing.id):await supabase.from("content_items").insert(payload);
      if(result.error){if(uploaded.length)await supabase.storage.from("knowledge-attachments").remove(uploaded.map(file=>file.path));throw result.error;}
      setNotice("內容已儲存");setShowForm(false);setEditing(null);await loadContent();
    }catch(error){setNotice(errorText(error));}finally{setBusy(false);}
  }

  async function rollbackAudit(log:any){
    const table=log.target_table;
    const supported=["content_items","supervisor_announcements"].includes(table)||(table==="user_preferences"&&log.changed_by===profile?.id);
    if(!supported||!["insert","update","delete"].includes(log.action)){setNotice("此類操作目前不支援直接回溯。");return;}
    if(!confirm("確定將此筆資料回復到操作前的狀態？系統會保留新的回溯紀錄。"))return;
    let result:any;
    const key=table==="user_preferences"?"user_id":"id";
    if(log.action==="insert"){
      result=await supabase.from(table).delete().eq(key,log.target_id);
    }else if(log.action==="update"){
      if(!log.before_json){setNotice("找不到操作前資料，無法回溯。");return;}
      const restore={...log.before_json};
      delete restore[key];delete restore.created_at;delete restore.updated_at;
      result=await supabase.from(table).update(restore).eq(key,log.target_id);
    }else{
      if(!log.before_json){setNotice("找不到刪除前資料，無法還原。");return;}
      result=await supabase.from(table).insert(log.before_json);
    }
    if(result.error){setNotice(result.error.message);return;}
    setNotice("資料已回復，新的異動已寫入操作紀錄。");
    await loadAuditLogs();
    if(tab==="supervisor"||tab==="dashboard"||tab==="favorites"||activeModule)await loadContent();
  }

  async function deleteContent(item:Content){
    if(!confirm("確定刪除此內容？此操作無法直接復原。"))return;
    const {error}=await supabase.from(tab==="supervisor"?"supervisor_announcements":"content_items").delete().eq("id",item.id);
    if(error){setNotice(error.message);return;}
    if(item.attachments?.length){const {error:storageError}=await supabase.storage.from("knowledge-attachments").remove(item.attachments.map(file=>file.path));if(storageError)setNotice(`內容已刪除，但部分附件未能清除：${storageError.message}`);else setNotice("內容與附件已刪除");}else setNotice("已刪除");
    await loadContent();
  }

  async function createAccount(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);const fd=new FormData(e.currentTarget);const {data,error}=await supabase.functions.invoke("manage-users",{body:{action:"create_user",username:fd.get("username"),password:fd.get("password"),chinese_name:fd.get("chinese_name"),english_name:fd.get("english_name"),role:fd.get("role"),department_id:fd.get("role")==="director"?null:fd.get("department_id")}});setNotice(error?.message??data?.error??"帳號已建立");setBusy(false);if(!error&&!data?.error){setAccountForm(false);await loadAccounts();}}
  async function changeStatus(a:Profile){const status=a.status==="active"?"disabled":"active";if(!confirm(status==="disabled"?"確定停用此帳號？":"確定恢復此帳號？"))return;const {data,error}=await supabase.functions.invoke("manage-users",{body:{action:"set_status",profile_id:a.id,status}});setNotice(error?.message??data?.error??"帳號狀態已更新");await loadAccounts();if(!error&&!data?.error&&a.id===profile?.id&&status==="disabled")await signOut();}
  async function submitResetPassword(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!resetAccount)return;const fd=new FormData(e.currentTarget);const {data,error}=await supabase.functions.invoke("manage-users",{body:{action:"reset_password",profile_id:resetAccount.id,password:fd.get("password")}});setNotice(error?.message??data?.error??"密碼已重設");if(!error&&!data?.error)setResetAccount(null);}
  async function submitEditAccount(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!editingAccount)return;const fd=new FormData(e.currentTarget);const role=String(fd.get("role"));const {data,error}=await supabase.functions.invoke("manage-users",{body:{action:"update_user",profile_id:editingAccount.id,username:fd.get("username"),chinese_name:fd.get("chinese_name"),english_name:fd.get("english_name"),role,department_id:role==="director"?null:fd.get("department_id")}});setNotice(error?.message??data?.error??"帳號資料已更新");if(!error&&!data?.error){const self=editingAccount.id===profile?.id;setEditingAccount(null);if(self){await loadProfile(user);setTab("dashboard");}else await loadAccounts();}}
  async function removeAccount(a:Profile){if(!confirm("確定移除此已停用帳號？歷史內容署名將保留。"))return;const {data,error}=await supabase.functions.invoke("manage-users",{body:{action:"delete_account",profile_id:a.id}});setNotice(error?.message??data?.error??"帳號已移除");await loadAccounts();}

  if(!isSupabaseConfigured)return <div className="setup-screen"><div className="login-card"><div className="brand-mark">O</div><h1>OneClass Sales Hub Engine</h1><p>尚未設定 Supabase 環境變數。</p><p>請在 Cloudflare Pages 設定 VITE_SUPABASE_URL 與 VITE_SUPABASE_ANON_KEY，然後重新部署。</p></div></div>;
  if(loading)return <div className="loading-screen">正在載入工作中心…</div>;
  if(!session)return <div className="setup-screen"><form className="login-card" onSubmit={signIn}><div className="brand-mark">O</div><p className="eyebrow">ONECLASS · INTERNAL WORKSPACE</p><h1>登入工作中心</h1><p className="muted">使用帳號與密碼登入</p><label>帳號<input name="username" type="text" autoComplete="username" placeholder="公司帳號" required /></label><label>密碼<input name="password" type="password" placeholder="請輸入密碼" required /></label><button className="primary full" disabled={busy}>{busy?"登入中…":"登入"}</button>{notice&&<p className="notice">{notice}</p>}</form></div>;
  if(!profile)return <div className="setup-screen"><div className="login-card"><div className="brand-mark">O</div><h1>無法進入工作中心</h1><p className="muted">此帳號尚未建立公司資料或已停用，請聯絡主管處理。</p>{notice&&<p className="notice">{notice}</p>}<button className="ghost full" onClick={signOut}>登出</button></div></div>;

  const iconMap:Record<string,typeof Folder>={BookOpen,FileText,Bell,Folder,Shield,Bookmark,Users,Activity,Settings};
  const nav:[Tab,string,typeof LayoutDashboard][]=[["dashboard","總覽",LayoutDashboard],...systemModules.filter(m=>m.is_enabled).map(m=>[m.module_key,m.title,iconMap[m.icon]??Folder] as [Tab,string,typeof LayoutDashboard]),["supervisor","主管公告區",Shield],["favorites","我的收藏",Bookmark],["accounts","帳號管理",Users],["audit","操作紀錄",Activity],["system","系統控制台",Settings],["settings","個人設定",Settings]];
  return <div className={`${dark?"app dark":"app light"} grid-${grid}`} style={{fontSize:`${fontScale}rem`,"--font-scale":fontScale} as CSSProperties}>
    <aside className={mobileNav?"sidebar open":"sidebar"}><div className="brand"><div className="brand-mark small">O</div><div><strong>OneClass</strong><span>SALES HUB ENGINE</span></div><button className="icon-btn mobile-close" onClick={()=>setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace-label">工作中心</div><nav>{nav.filter(([key])=>key!=="supervisor"&&key!=="accounts"&&key!=="audit"&&key!=="system"||(isManager)).map(([key,label,Icon])=><button key={key} className={tab===key?"nav-item active":"nav-item"} onClick={()=>{setTab(key);setMobileNav(false);}}><Icon size={18}/><span>{label}</span>{tab===key&&<ChevronRight size={15}/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="user-chip"><div className="avatar">{profile.chinese_name.slice(0,1)}</div><div className="user-meta"><strong>{profile.chinese_name}({profile.english_name})</strong><span>{roleLabels[profile.role]} · {profile.department_id?deptLabels[profile.department_id]:"跨部門"}</span></div></div><button className="nav-item" onClick={signOut}><LogOut size={18}/>登出</button></div>
    </aside>
    <main className="main"><header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMobileNav(true)}><Menu size={20}/></button><div className="crumb">OneClass <span>/</span> {nav.find(n=>n[0]===tab)?.[1]??systemModules.find(m=>m.module_key===tab)?.title}</div><div className="top-actions"><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜尋標題、內容、標籤…" /></div><select className="filter-select" value={filterDepartment} onChange={e=>setFilterDepartment(e.target.value)}><option value="all">全部部門</option>{Object.entries(deptLabels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><select className="filter-select" value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}><option value="all">全部狀態</option><option value="ongoing">進行中</option><option value="upcoming">尚未開始</option><option value="expired">已過期</option></select><select className="filter-select" value={filterType} onChange={e=>setFilterType(e.target.value)}><option value="all">全部類型</option>{Object.entries(moduleLabels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><input className="filter-date" type="date" aria-label="起始日期" value={filterFrom} onChange={e=>setFilterFrom(e.target.value)}/><input className="filter-date" type="date" aria-label="結束日期" value={filterTo} onChange={e=>setFilterTo(e.target.value)}/><button className="icon-btn" onClick={()=>{setDark(!dark);savePreferences({theme:dark?"light":"dark"});}} title="切換主題">{dark?<Sun size={18}/>:<Moon size={18}/>}</button></div></header>
      <div className="page">
        {notice&&<div className="notice-bar">{notice}<button onClick={()=>setNotice("")}><X size={15}/></button></div>}
        {tab==="dashboard"&&<><div className="page-heading"><div><p className="eyebrow">OVERVIEW</p><h1>工作總覽</h1><p className="muted">集中管理新人訓練、工作 SOP 與團隊公告。</p></div><div className="date-pill"><Activity size={16}/> 系統運作中</div></div><div className="stat-grid"><div className="stat-card"><span>新人教學</span><strong>{rows.filter(r=>r.module==="onboarding").length}</strong><small>目前可閱讀內容</small></div><div className="stat-card"><span>工作 SOP</span><strong>{rows.filter(r=>r.module==="sop").length}</strong><small>標準作業文件</small></div><div className="stat-card"><span>公告與會議</span><strong>{rows.filter(r=>r.module==="announcement").length}</strong><small>公告及會議紀錄</small></div><div className="stat-card"><span>我的職務</span><strong className="role-stat">{roleLabels[profile.role]}</strong><small>{profile.department_id?deptLabels[profile.department_id]:"跨部門管理"}</small></div></div><section className="section"><div className="section-title"><div><h2>快速進入</h2><p className="muted">選擇要查看的工作內容</p></div></div><div className="quick-grid">{(["onboarding","sop","announcement"] as Tab[]).map((key,i)=><button className="quick-card" key={key} onClick={()=>setTab(key)}><div className="quick-icon">{i===0?<BookOpen/>:i===1?<FileText/>:<Bell/>}</div><strong>{systemModules.find(m=>m.module_key===key)?.title??moduleLabels[key]??key}</strong><span>開啟內容 <ChevronRight size={15}/></span></button>)}</div></section><section className="section"><div className="section-title"><div><h2>最近更新</h2><p className="muted">依最近修改時間排序</p></div></div><ContentList items={visibleRows.slice(0,6)} canManage={canManageContent} onEdit={item=>{setEditing(item);setTab(item.module as Tab);setShowForm(true);}} onDelete={deleteContent} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} onOpenAttachment={openAttachment} fieldLabels={customFieldLabels}/></section></>}
        {activeModule&&<><div className="page-heading"><div><p className="eyebrow">KNOWLEDGE BASE</p><h1>{moduleTitleByKey(activeModule)}</h1><p className="muted">依部門分類瀏覽與搜尋內容。</p></div><button className="primary" onClick={()=>{setEditing(null);setShowForm(true);}}><Plus size={17}/> {activeModule==="links"?"新增連結":"新增內容"}</button></div><>{activeModule==="onboarding"?<OnboardingView items={visibleRows} canManage={canManageContent} onEdit={item=>{setEditing(item);setShowForm(true);}} onDelete={deleteContent} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} onOpenAttachment={openAttachment} fieldLabels={customFieldLabels}/>:<ContentList items={visibleRows} canManage={canManageContent} onEdit={item=>{setEditing(item);setShowForm(true);}} onDelete={deleteContent} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} onOpenAttachment={openAttachment} fieldLabels={customFieldLabels}/>}</></>}
        {tab==="supervisor"&&<><div className="page-heading"><div><p className="eyebrow">MANAGEMENT ONLY</p><h1>主管公告區</h1><p className="muted">僅處長與經理可以存取。</p></div>{isManager&&<button className="primary" onClick={()=>{setEditing(null);setShowSupervisorForm(true);}}><Plus size={17}/> 新增主管公告</button>}</div><ContentList items={visibleRows} canManage={()=>!!isManager} onEdit={item=>{setEditing(item);setShowSupervisorForm(true);}} onDelete={deleteContent} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} onOpenAttachment={openAttachment} fieldLabels={customFieldLabels}/></>}
        {tab==="favorites"&&<><div className="page-heading"><div><p className="eyebrow">BOOKMARKS</p><h1>我的收藏</h1><p className="muted">只顯示自己收藏的新人教學、SOP 與公告。</p></div></div><ContentList items={visibleRows} canManage={canManageContent} onEdit={item=>{setEditing(item);setTab(item.module as Tab);setShowForm(true);}} onDelete={deleteContent} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} onOpenAttachment={openAttachment} fieldLabels={customFieldLabels}/></>}
        {tab==="accounts"&&isManager&&<><div className="page-heading"><div><p className="eyebrow">ACCESS CONTROL</p><h1>帳號管理</h1><p className="muted">建立、調整、停用及恢復系統帳號。</p></div><button className="primary" onClick={()=>setAccountForm(true)}><Plus size={17}/> 新增帳號</button></div><div className="table-wrap"><table><thead><tr><th>同仁</th><th>登入帳號</th><th>部門</th><th>職務</th><th>狀態</th><th>管理</th></tr></thead><tbody>{accounts.map(a=><tr key={a.id}><td><strong>{a.chinese_name}({a.english_name})</strong></td><td>{a.username}</td><td>{a.department_id?deptLabels[a.department_id]:"跨部門"}</td><td>{roleLabels[a.role]}</td><td><span className={a.status==="active"?"status active":"status disabled"}>{a.status==="active"?"啟用":"停用"}</span></td><td><div className="row-actions"><button onClick={()=>setEditingAccount(a)}>編輯</button><button onClick={()=>setResetAccount(a)}>重設密碼</button>{a.status==="disabled"&&<button className="danger-text" onClick={()=>removeAccount(a)}>移除</button>}<button onClick={()=>changeStatus(a)}>{a.status==="active"?"停用":"恢復"}</button></div></td></tr>)}</tbody></table></div></>}
        {tab==="audit"&&isManager&&<><div className="page-heading"><div><p className="eyebrow">AUDIT TRAIL</p><h1>操作紀錄</h1><p className="muted">最近 100 筆帳號、內容與設定異動。</p></div><button className="ghost" onClick={()=>loadAuditLogs()}>重新整理</button></div><div className="table-wrap"><table><thead><tr><th>時間</th><th>操作</th><th>資料表</th><th>目標 ID</th><th>操作者 ID</th><th>變更內容</th><th>回溯</th></tr></thead><tbody>{auditLogs.map(log=><tr key={log.id}><td>{new Date(log.changed_at).toLocaleString("zh-TW")}</td><td>{log.action}</td><td>{log.target_table}</td><td>{log.target_id}</td><td>{log.changed_by??"系統"}</td><td><details><summary>檢視</summary><pre className="audit-json">{JSON.stringify({before:log.before_json,after:log.after_json},null,2)}</pre></details></td><td>{(["content_items","supervisor_announcements"].includes(log.target_table)||(log.target_table==="user_preferences"&&log.changed_by===profile.id))&&["insert","update","delete"].includes(log.action)?<button className="danger-text" onClick={()=>rollbackAudit(log)}>回復</button>:<span className="muted">—</span>}</td></tr>)}</tbody></table></div></>}
        {tab==="system"&&isManager&&<><div className="page-heading"><div><p className="eyebrow">SYSTEM BUILDER</p><h1>系統控制台</h1><p className="muted">新增模組後會自動加入左側功能列；模組設定儲存在資料庫，不需修改程式碼。</p></div></div><div className="panel"><h2>新增功能模組</h2><form className="form-grid" onSubmit={createSystemModule}><label>功能名稱<input value={moduleTitle} onChange={e=>setModuleTitle(e.target.value)} placeholder="例如：報價管理" required/></label><label>模組代碼<input value={moduleKey} onChange={e=>setModuleKey(e.target.value)} placeholder="例如：quotation" required/></label><label className="wide">功能說明<input value={moduleDescription} onChange={e=>setModuleDescription(e.target.value)} placeholder="描述這個模組的用途"/></label><button className="primary" type="submit" disabled={busy||!moduleTitle.trim()||!moduleKey.trim()}><Plus size={16}/>建立模組並加入左側選單</button></form></div><div className="section"><div className="section-title"><div><h2>自訂欄位管理</h2><p className="muted">欄位會自動套用於目前模組的新增／編輯表單，並儲存在每筆內容資料中。</p></div></div><label>設定所屬模組<select value={activeModuleId??""} onChange={e=>setSelectedConfigModuleId(e.target.value)}>{systemModules.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label><form className="form-grid" onSubmit={saveCustomField}><label>欄位名稱<input value={fieldLabel} onChange={e=>setFieldLabel(e.target.value)} required placeholder="例如：客戶姓名"/></label><label>欄位代碼<input value={fieldKey} onChange={e=>setFieldKey(e.target.value)} required placeholder="例如：customer_name"/></label><label>欄位類型<select value={fieldType} onChange={e=>setFieldType(e.target.value as CustomField["field_type"])}><option value="text">文字</option><option value="textarea">多行文字</option><option value="number">數字</option><option value="date">日期</option><option value="select">下拉選項</option><option value="checkbox">勾選</option><option value="url">網址</option></select></label>{fieldType==="select"&&<label className="wide">選項（每行一個）<textarea rows={4} value={fieldOptions} onChange={e=>setFieldOptions(e.target.value)}/></label>}<label className="check-label"><input type="checkbox" checked={fieldRequired} onChange={e=>setFieldRequired(e.target.checked)}/> 必填</label><button className="primary" type="submit" disabled={busy||!fieldLabel.trim()||!fieldKey.trim()}>{editingFieldId?"儲存欄位修改":"新增欄位"}</button>{editingFieldId&&<button type="button" className="ghost" onClick={()=>{setEditingFieldId(null);setFieldLabel("");setFieldKey("");setFieldOptions("");setFieldRequired(false);setFieldType("text");}}>取消編輯</button>}</form><div className="table-wrap"><table><thead><tr><th>欄位名稱</th><th>代碼</th><th>類型</th><th>必填</th><th>排序</th><th>啟用</th><th>管理</th></tr></thead><tbody>{customFields.map(f=><tr key={f.id}><td>{f.label}</td><td>{f.field_key}</td><td>{f.field_type}</td><td><input type="checkbox" checked={f.is_required} onChange={e=>updateCustomField(f.id,{is_required:e.target.checked})}/></td><td><input type="number" value={f.sort_order} onChange={e=>setCustomFields(prev=>prev.map(x=>x.id===f.id?{...x,sort_order:Number(e.target.value)}:x))} onBlur={e=>updateCustomField(f.id,{sort_order:Number(e.target.value)})}/></td><td><input type="checkbox" checked={f.is_enabled} onChange={e=>updateCustomField(f.id,{is_enabled:e.target.checked})}/></td><td><button type="button" onClick={()=>{setEditingFieldId(f.id);setFieldLabel(f.label);setFieldKey(f.field_key);setFieldType(f.field_type);setFieldOptions((f.options??[]).join("\n"));setFieldRequired(f.is_required);}}>編輯</button> <button type="button" className="danger-text" onClick={()=>deleteCustomField(f)}>刪除</button></td></tr>)}</tbody></table>{customFields.length===0&&<p className="muted">目前模組尚無自訂欄位。</p>}</div></div><div className="section"><div className="section-title"><div><h2>功能模組與選單</h2><p className="muted">可啟用／停用及調整顯示名稱；目前提供模組入口與通用內容清單。</p></div></div><div className="table-wrap"><table><thead><tr><th>名稱</th><th>模組代碼</th><th>說明</th><th>排序</th><th>顯示</th></tr></thead><tbody>{systemModules.map(m=><tr key={m.id}><td><input value={m.title} onChange={e=>setSystemModules(prev=>prev.map(x=>x.id===m.id?{...x,title:e.target.value}:x))} onBlur={e=>updateModule(m.id,{title:e.target.value})}/></td><td>{m.module_key}</td><td><input value={m.description} onChange={e=>setSystemModules(prev=>prev.map(x=>x.id===m.id?{...x,description:e.target.value}:x))} onBlur={e=>updateModule(m.id,{description:e.target.value})}/></td><td><input type="number" value={m.sort_order} onChange={e=>setSystemModules(prev=>prev.map(x=>x.id===m.id?{...x,sort_order:Number(e.target.value)}:x))} onBlur={e=>updateModule(m.id,{sort_order:m.sort_order})}/></td><td><input type="checkbox" checked={m.is_enabled} onChange={e=>updateModule(m.id,{is_enabled:e.target.checked})}/></td></tr>)}</tbody></table></div></div></>}
 {tab==="settings"&&<><div className="page-heading"><div><p className="eyebrow">PREFERENCES</p><h1>個人設定</h1><p className="muted">設定只會套用於目前帳號。</p></div></div><div className="settings-grid"><div className="panel"><h2>顯示主題</h2><p className="muted">選擇工作中心的顯示方式。</p><div className="choice-row"><button className={!dark?"choice selected":"choice"} onClick={()=>{setDark(false);savePreferences({theme:"light"});}}><Sun/> 白底主題</button><button className={dark?"choice selected":"choice"} onClick={()=>{setDark(true);savePreferences({theme:"dark"});}}><Moon/> 黑底主題</button></div></div><div className="panel"><h2>全域字體大小</h2><p className="muted">調整全站文字比例。</p><input type="range" min="0.85" max="1.25" step="0.05" value={fontScale} onChange={e=>setFontScale(Number(e.target.value))} onMouseUp={()=>savePreferences({font_scale:fontScale})}/><strong>{Math.round(fontScale*100)}%</strong></div><div className="panel"><h2>資訊卡片密度</h2><p className="muted">設定卡片排列密度。</p><select value={grid} onChange={e=>{setGrid(e.target.value);savePreferences({card_grid:e.target.value});}}>{["2x2","3x3","4x4","5x5"].map(v=><option key={v}>{v}</option>)}</select></div><div className="panel"><h2>帳號資訊</h2><p>{profile.chinese_name}({profile.english_name})</p><p className="muted">登入帳號：{profile.username}</p><span className="status active">帳號啟用中</span></div>{isManager&&<div className="panel"><h2>附件儲存空間</h2><p className="muted">建立私有附件空間；允許圖片、PDF、Office 文件與文字檔，單檔上限 10 MB。不允許 MP3／MP4。</p><button className="primary" onClick={setupAttachmentStorage} disabled={storageSetupBusy}>{storageSetupBusy?"設定中…":"初始化附件儲存空間"}</button></div>}</div></>}
      </div>
    </main>
    {showForm&&activeModule&&<div className="modal-backdrop"><form className="modal" onSubmit={saveContent}><div className="modal-head"><h2>{editing?"編輯內容":"新增內容"}</h2><button type="button" className="icon-btn" onClick={()=>setShowForm(false)}><X/></button></div><label>標題<input name="title" required defaultValue={editing?.title}/></label><label>部門<select name="department_id" defaultValue={editing?.department_id??profile.department_id??"dept_1"}>{Object.entries(deptLabels).map(([v,l])=><option value={v} key={v}>{l}</option>)}</select></label><label>摘要<input name="summary" defaultValue={editing?.summary??""}/></label>{activeModule==="onboarding"&&<><label>步驟代碼<input name="step_code" placeholder="例如：01、02、03" defaultValue={editing?.step_code??""}/></label><label>步驟排序<input name="sort_order" type="number" min="1" step="1" defaultValue={editing?.sort_order??1}/></label></>}{activeModule==="sop"&&<><label>版本號<input name="version" placeholder="例如：v1.0" defaultValue={editing?.version??""}/></label><label>生效日期<input name="effective_date" type="date" defaultValue={editing?.effective_date??""}/></label><label>適用階段<input name="stage" placeholder="例如：成交 30 天內／網訊工單" defaultValue={editing?.stage??""}/></label></>}<label>內容摘要／純文字<textarea name="content" rows={4} defaultValue={editing?.content??""}/></label><BlockEditor initialValue={editing?.blocks??[]}/>{customFields.filter(f=>f.is_enabled).map(field=><label key={field.id}>{field.label}{field.is_required?" *":""}{field.field_type==="textarea"?<textarea name={"custom_"+field.field_key} rows={3} required={field.is_required} defaultValue={String(editing?.custom_data?.[field.field_key]??"")}/>:field.field_type==="select"?<select name={"custom_"+field.field_key} required={field.is_required} defaultValue={String(editing?.custom_data?.[field.field_key]??"")}><option value="">請選擇</option>{field.options.map(option=><option key={option} value={option}>{option}</option>)}</select>:field.field_type==="checkbox"?<input name={"custom_"+field.field_key} type="checkbox" required={field.is_required} defaultChecked={Boolean(editing?.custom_data?.[field.field_key])}/>:<input name={"custom_"+field.field_key} type={field.field_type==="number"?"number":field.field_type==="date"?"date":field.field_type==="url"?"url":"text"} required={field.is_required} defaultValue={String(editing?.custom_data?.[field.field_key]??"")}/>}</label>)}<label>標籤（以逗號分隔）<input name="tags" defaultValue={editing?.tags?.join(", ")}/></label><label>附件（圖片／PDF／Office／文字，單檔上限 10 MB）<input name="attachments" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"/></label>{activeModule==="links"&&<><label>連結網址（Google 試算表／表單等）<input name="reference_url" type="url" placeholder="https://…" defaultValue={editing?.reference_url??""}/></label><label>分類／備註<input name="reference_note" placeholder="例如：業績表單、排班" defaultValue={editing?.reference_note??""}/></label></>}{activeModule==="announcement"&&<><label>開始日期<input name="start_date" type="date" defaultValue={editing?.start_date??""}/></label><label>結束日期<input name="end_date" type="date" defaultValue={editing?.end_date??""}/></label><label>會議日期（會議紀錄適用）<input name="meeting_date" type="date" defaultValue={editing?.meeting_date??""}/></label><label>決議摘要<textarea name="resolution_summary" rows={3} defaultValue={editing?.resolution_summary??""}/></label><label>錄音／外部參考連結<input name="reference_url" type="url" defaultValue={editing?.reference_url??""}/></label><label>參考說明<input name="reference_note" defaultValue={editing?.reference_note??""}/></label></>}<label>狀態<select name="status" defaultValue={editing?.status??"ongoing"}><option value="ongoing">進行中</option><option value="upcoming">尚未開始</option><option value="expired">已過期</option></select></label><label className="check-label"><input type="checkbox" name="is_pinned" defaultChecked={editing?.is_pinned}/> 置頂</label><div className="modal-actions"><button type="button" className="ghost" onClick={()=>setShowForm(false)}>取消</button><button className="primary" disabled={busy}>儲存</button></div></form></div>}
    {showSupervisorForm&&tab==="supervisor"&&<div className="modal-backdrop"><form className="modal" onSubmit={saveSupervisor}><div className="modal-head"><h2>{editing?"編輯主管公告":"新增主管公告"}</h2><button type="button" className="icon-btn" onClick={()=>setShowSupervisorForm(false)}><X/></button></div><label>標題<input name="title" required defaultValue={editing?.title}/></label><label>部門<select name="department_id" defaultValue={editing?.department_id??"dept_1"}>{Object.entries(deptLabels).map(([v,l])=><option value={v} key={v}>{l}</option>)}</select></label><label>公告內容<textarea name="content" rows={7} defaultValue={editing?.content??""}/></label><label>開始日期<input name="start_date" type="date"/></label><label>結束日期<input name="end_date" type="date"/></label><label>標籤（以逗號分隔）<input name="tags" defaultValue={editing?.tags?.join(", ")}/></label><label>附件（圖片／PDF／Office／文字，單檔上限 10 MB）<input name="attachments" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"/></label><div className="modal-actions"><button type="button" className="ghost" onClick={()=>setShowSupervisorForm(false)}>取消</button><button className="primary" disabled={busy}>儲存</button></div></form></div>}
    {accountForm&&<div className="modal-backdrop"><form className="modal" onSubmit={createAccount}><div className="modal-head"><h2>建立同仁帳號</h2><button type="button" className="icon-btn" onClick={()=>setAccountForm(false)}><X/></button></div><label>登入帳號（英文字母與數字）<input name="username" pattern="[A-Za-z0-9]+" autoComplete="off" required/></label><label>初始密碼（至少 6 碼）<input name="password" type="password" minLength={6} required/></label><label>中文姓名<input name="chinese_name" required/></label><label>英文姓名<input name="english_name" required/></label><label>職務<select name="role"><option value="business">業務</option><option value="sdr">SDR</option><option value="manager">經理</option><option value="director">處長</option></select></label><label>部門<select name="department_id"><option value="dept_1">業務一部</option><option value="dept_2">業務二部</option><option value="dept_6">業務六部</option></select></label><p className="muted tiny">處長帳號會自動設定為不隸屬單一部門。</p><div className="modal-actions"><button type="button" className="ghost" onClick={()=>setAccountForm(false)}>取消</button><button className="primary" disabled={busy}>建立帳號</button></div></form></div>}
    {editingAccount&&<div className="modal-backdrop"><form className="modal" onSubmit={submitEditAccount}><div className="modal-head"><h2>編輯帳號</h2><button type="button" className="icon-btn" onClick={()=>setEditingAccount(null)}><X/></button></div><label>登入帳號（英文字母與數字）<input name="username" pattern="[A-Za-z0-9]+" defaultValue={editingAccount.username} required/></label><label>中文姓名<input name="chinese_name" defaultValue={editingAccount.chinese_name} required/></label><label>英文姓名<input name="english_name" defaultValue={editingAccount.english_name} required/></label><label>職務<select name="role" defaultValue={editingAccount.role}><option value="business">業務</option><option value="sdr">SDR</option><option value="manager">經理</option><option value="director">處長</option></select></label><label>部門<select name="department_id" defaultValue={editingAccount.department_id??"dept_1"}><option value="dept_1">業務一部</option><option value="dept_2">業務二部</option><option value="dept_6">業務六部</option></select></label><p className="muted tiny">處長帳號會自動設定為不隸屬單一部門。</p><div className="modal-actions"><button type="button" className="ghost" onClick={()=>setEditingAccount(null)}>取消</button><button className="primary" disabled={busy}>儲存</button></div></form></div>}
    {resetAccount&&<div className="modal-backdrop"><form className="modal" onSubmit={submitResetPassword}><div className="modal-head"><h2>重設密碼</h2><button type="button" className="icon-btn" onClick={()=>setResetAccount(null)}><X/></button></div><p className="muted">{resetAccount.chinese_name}({resetAccount.english_name})</p><label>新密碼（至少 6 碼）<input name="password" type="password" minLength={6} autoComplete="new-password" required/></label><div className="modal-actions"><button type="button" className="ghost" onClick={()=>setResetAccount(null)}>取消</button><button className="primary" disabled={busy}>重設密碼</button></div></form></div>}
  </div>;
}

function AttachmentItem({file,onOpen}:{file:Attachment;onOpen:(file:Attachment)=>void}){
  const [previewUrl,setPreviewUrl]=useState("");
  useEffect(()=>{
    if(!file.mime_type.startsWith("image/"))return;
    let active=true;
    supabase.storage.from("knowledge-attachments").createSignedUrl(file.path,300).then(({data,error})=>{if(active&&!error&&data)setPreviewUrl(data.signedUrl);});
    return()=>{active=false;};
  },[file.path,file.mime_type]);
  if(file.mime_type.startsWith("image/")&&previewUrl)return <button className="image-attachment" onClick={()=>onOpen(file)} title={file.name}><img src={previewUrl} alt={file.name}/><span>{file.name}</span></button>;
  return <button className="attachment-link" onClick={()=>onOpen(file)}>{file.name}</button>;
}

function OnboardingView({items,canManage,onEdit,onDelete,bookmarkedIds,onToggleBookmark,onOpenAttachment,fieldLabels={}}:{items:Content[];canManage:(item:Content)=>boolean;onEdit:(item:Content)=>void;onDelete:(item:Content)=>void;bookmarkedIds:string[];onToggleBookmark:(item:Content)=>void;onOpenAttachment:(file:Attachment)=>void;fieldLabels?:Record<string,string>}){
  const ordered=[...items].sort((a,b)=>(a.sort_order??0)-(b.sort_order??0));
  const [selectedId,setSelectedId]=useState<string|null>(ordered[0]?.id??null);
  useEffect(()=>{if(!ordered.some(item=>item.id===selectedId))setSelectedId(ordered[0]?.id??null);},[items,selectedId]);
  const selected=ordered.find(item=>item.id===selectedId)??ordered[0];
  if(!selected)return <div className="empty"><BookOpen size={26}/><strong>尚無新人教學步驟</strong><span>管理者新增第一個步驟後，這裡就會顯示教學內容。</span></div>;
  return <div className="onboarding-layout"><aside className="step-nav"><div className="step-nav-title">教學步驟 <span>{ordered.length} 個</span></div>{ordered.map((item,index)=><button key={item.id} className={selected.id===item.id?"step-nav-item active":"step-nav-item"} onClick={()=>setSelectedId(item.id)}><span className="step-number">{String(index+1).padStart(2,"0")}</span><span>{item.title}</span></button>)}</aside><article className="step-detail"><div className="content-meta"><span className="dept-tag">{deptLabels[selected.department_id]}</span><span className={selected.status==="ongoing"?"status active":"status"}>{selected.status==="ongoing"?"進行中":selected.status==="upcoming"?"尚未開始":"已過期"}</span><span className="muted">步驟 {String(ordered.indexOf(selected)+1).padStart(2,"0")}／{ordered.length}</span></div><h2>{selected.title}</h2>{selected.summary&&<p className="summary">{selected.summary}</p>}{selected.content&&<p className="content-preview">{selected.content}</p>}{selected.custom_data&&Object.keys(selected.custom_data).length>0&&<div className="custom-data-preview">{Object.entries(selected.custom_data).map(([key,value])=><p key={key}><strong>{fieldLabels[key]??key}：</strong>{typeof value==="boolean"?(value?"是":"否"):String(value)}</p>)}</div>}{selected.blocks?.map(block=><section className={"block-preview-item "+block.type} key={block.id}>{block.title&&<strong>{block.title}</strong>}<p>{block.content}</p></section>)}{(selected.attachments??[]).map(file=><AttachmentItem key={file.path} file={file} onOpen={onOpenAttachment}/>)}<div className="tag-row">{(selected.tags??[]).map(tag=><span key={tag}>#{tag}</span>)}</div><div className="step-detail-actions"><button className="bookmark-action" onClick={()=>onToggleBookmark(selected)}><Bookmark size={14} fill={bookmarkedIds.includes(selected.id)?"currentColor":"none"}/>{bookmarkedIds.includes(selected.id)?"已收藏":"加入收藏"}</button>{canManage(selected)&&<><button onClick={()=>onEdit(selected)}>編輯步驟</button><button className="danger-text" onClick={()=>onDelete(selected)}>刪除步驟</button></>}</div><div className="step-pagination"><button className="ghost" disabled={ordered.indexOf(selected)===0} onClick={()=>setSelectedId(ordered[Math.max(0,ordered.indexOf(selected)-1)].id)}>上一步</button><button className="primary" disabled={ordered.indexOf(selected)===ordered.length-1} onClick={()=>setSelectedId(ordered[Math.min(ordered.length-1,ordered.indexOf(selected)+1)].id)}>下一步</button></div></article></div>;
}

function BlockEditor({initialValue}:{initialValue:ContentBlock[]}){
  const [blocks,setBlocks]=useState<ContentBlock[]>(initialValue);
  function update(index:number,patch:Partial<ContentBlock>){setBlocks(prev=>prev.map((block,i)=>i===index?{...block,...patch}:block));}
  function move(index:number,direction:number){setBlocks(prev=>{const next=[...prev];const target=index+direction;if(target<0||target>=next.length)return prev;[next[index],next[target]]=[next[target],next[index]];return next;});}
  return <section className="block-editor"><div className="block-editor-head"><strong>內容積木</strong><button type="button" className="ghost" onClick={()=>setBlocks(prev=>[...prev,{id:crypto.randomUUID(),type:"text",title:"",content:""}])}>＋ 新增積木</button></div><input type="hidden" name="blocks" value={JSON.stringify(blocks)}/>{blocks.length===0&&<p className="muted">尚未新增積木，可依序加入標題、文字、提醒或條列內容。</p>}{blocks.map((block,index)=><div className="block-editor-item" key={block.id}><div className="block-editor-tools"><select value={block.type} onChange={e=>update(index,{type:e.target.value as ContentBlock["type"]})}><option value="heading">標題</option><option value="text">文字</option><option value="callout">重點提醒</option><option value="list">條列內容</option></select><button type="button" className="ghost" onClick={()=>move(index,-1)} disabled={index===0}>↑</button><button type="button" className="ghost" onClick={()=>move(index,1)} disabled={index===blocks.length-1}>↓</button><button type="button" className="danger-text" onClick={()=>setBlocks(prev=>prev.filter((_,i)=>i!==index))}>移除</button></div><input value={block.title} onChange={e=>update(index,{title:e.target.value})} placeholder="積木標題（可留白）"/><textarea rows={block.type==="list"?5:3} value={block.content} onChange={e=>update(index,{content:e.target.value})} placeholder={block.type==="list"?"每一行會成為一個條列項目":"輸入這個積木的內容"}/></div>)}</section>;
}

function ContentList({items,canManage,onEdit,onDelete,bookmarkedIds,onToggleBookmark,onOpenAttachment,fieldLabels={}}:{items:Content[];canManage:(item:Content)=>boolean;onEdit:(item:Content)=>void;onDelete:(item:Content)=>void;bookmarkedIds:string[];onToggleBookmark:(item:Content)=>void;onOpenAttachment:(file:Attachment)=>void;fieldLabels?:Record<string,string>}){
  if(!items.length)return <div className="empty"><CircleHelp size={26}/><strong>目前沒有內容</strong><span>管理者新增內容後，這裡就會顯示資料。</span></div>;
  return <div className="content-grid">{items.map(item=><article className="content-card" key={item.id}><div className="content-meta"><span className="dept-tag">{deptLabels[item.department_id]??"主管區"}</span><span className={item.status==="ongoing"?"status active":"status"}>{item.status==="ongoing"?"進行中":item.status==="upcoming"?"尚未開始":"已過期"}</span>{item.is_pinned&&<span className="pinned">置頂</span>}</div><h3>{item.title}</h3>{item.reference_url&&<p><a className="reference-link" href={item.reference_url} target="_blank" rel="noreferrer">{item.module==="links"?"開啟連結（新分頁）":"開啟外部參考資料"}</a></p>}{item.reference_note&&<p className="muted">{item.reference_note}</p>}{item.summary&&<p className="summary">{item.summary}</p>}{item.meeting_date&&<p className="muted">會議日期：{item.meeting_date}</p>}{(item.start_date||item.end_date)&&<p className="muted">公告期間：{item.start_date??"未設定"} ～ {item.end_date??"未設定"}</p>}{item.resolution_summary&&<p className="summary">決議摘要：{item.resolution_summary}</p>}<p className="content-preview">{item.content}</p>{item.custom_data&&Object.keys(item.custom_data).length>0&&<div className="custom-data-preview">{Object.entries(item.custom_data).map(([key,value])=><p key={key}><strong>{fieldLabels[key]??key}：</strong>{typeof value==="boolean"?(value?"是":"否"):String(value)}</p>)}</div>}{item.blocks&&item.blocks.length>0&&<div className="block-preview">{item.blocks.map(block=><div className={"block-preview-item "+block.type} key={block.id}>{block.title&&<strong>{block.title}</strong>}<p>{block.content}</p></div>)}</div>}<div className="tag-row">{(item.attachments??[]).map(file=><AttachmentItem key={file.path} file={file} onOpen={onOpenAttachment}/>)}{item.module!=="supervisor"&&<button className="bookmark-action" onClick={()=>onToggleBookmark(item)} title={bookmarkedIds.includes(item.id)?"取消收藏":"加入收藏"}><Bookmark size={14} fill={bookmarkedIds.includes(item.id)?"currentColor":"none"}/>{bookmarkedIds.includes(item.id)?"已收藏":"收藏"}</button>}{item.step_code&&<span>步驟 {item.step_code}</span>}{item.version&&<span>{item.version}</span>}{item.stage&&<span>{item.stage}</span>}{item.effective_date&&<span>生效：{item.effective_date}</span>}{(item.tags??[]).map(t=><span key={t}>#{t}</span>)}</div>{canManage(item)&&<div className="card-actions"><button onClick={()=>onEdit(item)}>編輯</button><button className="danger-text" onClick={()=>onDelete(item)}>刪除</button></div>}</article>)}</div>;
}
