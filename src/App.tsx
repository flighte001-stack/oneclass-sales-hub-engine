import { useCallback, useEffect, useMemo, useState } from "react";
import type { CSSProperties, FormEvent, ReactNode } from "react";
import { Activity, Award, BarChart3, BookOpen, Bookmark, Bell, Briefcase, BriefcaseBusiness, Calendar, CheckCircle2, ChevronRight, CircleHelp, ClipboardList, Clock, DollarSign, FileSpreadsheet, FileText, Folder, GraduationCap, Heart, Home, Image, LayoutDashboard, Link2, LogOut, Mail, MapPin, Menu, MessageSquare, Moon, Phone, Plus, Presentation, Search, Settings, Shield, Star, Sun, Target, TrendingUp, UserCheck, Users, X } from "lucide-react";
import type { Session, User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import { uniqueModuleKey } from "./lib/moduleKey";

type ContentBlock = { id:string; type:"heading"|"text"|"callout"|"list"; title:string; content:string };
type Attachment = { name:string; path:string; mime_type:string; size:number; uploaded_at:string; uploaded_by:string };
type Profile = { id:string; auth_user_id:string; username:string; chinese_name:string; english_name:string; department_id:string|null; role:"director"|"manager"|"business"|"sdr"; status:"active"|"disabled"; deleted_at?:string|null };
type CustomField = {id:string;module_id:string;field_key:string;label:string;field_type:"text"|"textarea"|"number"|"date"|"select"|"checkbox"|"url";options:string[];is_required:boolean;sort_order:number;is_enabled:boolean};
type Content = { id:string; custom_data?:Record<string,unknown>; module:string; department_id:string; title:string; summary:string|null; content:string; tags:string[]; status:string; is_pinned:boolean; created_at:string; updated_at:string; start_date?:string|null; end_date?:string|null; meeting_date?:string|null; resolution_summary?:string|null; reference_url?:string|null; reference_note?:string|null; step_code?:string|null; sort_order?:number; version?:string|null; effective_date?:string|null; stage?:string|null; blocks?:ContentBlock[]; attachments?:Attachment[] };
type Tab = string;
type SystemModule = {id:string;module_key:string;title:string;description:string;icon:string;is_enabled:boolean;is_system?:boolean;sort_order:number;page_config:any};
const coreModuleKeys=["onboarding","sop","announcement","links"];
type MenuItem = {id:string;parent_id:string|null;module_id:string|null;label:string;icon:string;route_key:string;sort_order:number;is_enabled:boolean;visibility_roles:string[]};
type RolePermission = {role:string;module:string;can_read:boolean;can_create:boolean;can_update:boolean;can_delete:boolean};
type PageConfig = {layout:"cards"|"table"|"steps";columns:string[];showSearch:boolean;allowCreate:boolean;allowEdit:boolean;allowDelete:boolean};
const builtinRoutes:Record<string,string>={dashboard:"總覽",supervisor:"主管公告區",favorites:"我的收藏",accounts:"帳號管理",audit:"操作紀錄",system:"系統控制台",settings:"個人設定"};
const allRoles=["director","manager","business","sdr"];
const iconChoices:{name:string;label:string;Icon:typeof Folder}[]=[
{name:"Folder",label:"資料夾",Icon:Folder},{name:"BookOpen",label:"書本",Icon:BookOpen},{name:"FileText",label:"文件",Icon:FileText},{name:"FileSpreadsheet",label:"試算表",Icon:FileSpreadsheet},{name:"Bell",label:"鈴鐺",Icon:Bell},{name:"Shield",label:"盾牌",Icon:Shield},{name:"Bookmark",label:"書籤",Icon:Bookmark},{name:"Users",label:"多人",Icon:Users},{name:"UserCheck",label:"人員",Icon:UserCheck},{name:"Activity",label:"脈搏",Icon:Activity},{name:"Settings",label:"齒輪",Icon:Settings},{name:"LayoutDashboard",label:"總覽",Icon:LayoutDashboard},{name:"BriefcaseBusiness",label:"公事包",Icon:BriefcaseBusiness},{name:"Briefcase",label:"提包",Icon:Briefcase},{name:"Calendar",label:"日曆",Icon:Calendar},{name:"Clock",label:"時鐘",Icon:Clock},{name:"Phone",label:"電話",Icon:Phone},{name:"Mail",label:"信件",Icon:Mail},{name:"MessageSquare",label:"訊息",Icon:MessageSquare},{name:"MapPin",label:"地點",Icon:MapPin},{name:"Star",label:"星星",Icon:Star},{name:"Heart",label:"愛心",Icon:Heart},{name:"ClipboardList",label:"清單",Icon:ClipboardList},{name:"BarChart3",label:"長條圖",Icon:BarChart3},{name:"TrendingUp",label:"成長",Icon:TrendingUp},{name:"DollarSign",label:"金額",Icon:DollarSign},{name:"GraduationCap",label:"畢業帽",Icon:GraduationCap},{name:"Presentation",label:"簡報",Icon:Presentation},{name:"Link2",label:"連結",Icon:Link2},{name:"Image",label:"圖片",Icon:Image},{name:"CheckCircle2",label:"完成",Icon:CheckCircle2},{name:"Target",label:"目標",Icon:Target},{name:"Award",label:"獎章",Icon:Award},{name:"Home",label:"房子",Icon:Home},{name:"CircleHelp",label:"問號",Icon:CircleHelp}];
function IconPicker({value,onChange,compact}:{value:string;onChange:(name:string)=>void;compact?:boolean}){
  return <div className={compact?"icon-picker compact":"icon-picker"}>{iconChoices.map(({name,label,Icon})=><button type="button" key={name} title={label} aria-label={label} aria-pressed={value===name} className={value===name?"icon-cell selected":"icon-cell"} onClick={()=>onChange(name)}><Icon size={compact?16:20}/><span>{label}</span></button>)}</div>;
}
const builtinColumns:Record<string,string>={title:"標題",status:"狀態",department:"部門",updated_at:"最後更新",summary:"摘要",tags:"標籤"};
const defaultPageConfig:PageConfig={layout:"cards",columns:[],showSearch:true,allowCreate:true,allowEdit:true,allowDelete:true};
function normalizePageConfig(raw:any):PageConfig{const c=(raw&&typeof raw==="object")?raw:{};return{layout:["cards","table","steps"].includes(c.layout)?c.layout:"cards",columns:Array.isArray(c.columns)?c.columns.filter((x:any)=>typeof x==="string"):[],showSearch:c.showSearch!==false,allowCreate:c.allowCreate!==false,allowEdit:c.allowEdit!==false,allowDelete:c.allowDelete!==false};}
function formatCustomValue(value:unknown):string{if(value===null||value===undefined||value==="")return "—";if(typeof value==="boolean")return value?"是":"否";if(typeof value==="object")return JSON.stringify(value);return String(value);}
const statusLabel=(status:string)=>status==="ongoing"?"進行中":status==="upcoming"?"尚未開始":status==="expired"?"已過期":status;

const moduleLabels:Record<string,string>={onboarding:"新人教學",sop:"同仁工作 SOP",announcement:"公告與會議紀錄",links:"常用檔案/連結區"};
const deptLabels:Record<string,string>={dept_1:"業務一部",dept_2:"業務二部",dept_6:"業務六部"};
const roleLabels:Record<string,string>={director:"處長",manager:"經理",business:"業務",sdr:"SDR"};
const errorText=(e:unknown)=>e instanceof Error?e.message:"發生未預期錯誤";

const Req=()=><span className="required-mark">*（必填）</span>;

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
  const [menuItems,setMenuItems]=useState<MenuItem[]>([]);
  const [rolePermissions,setRolePermissions]=useState<RolePermission[]>([]);
  const [moduleIcon,setModuleIcon]=useState("Folder");
  const [localQuery,setLocalQuery]=useState("");
  const [expandedMenus,setExpandedMenus]=useState<Record<string,boolean>>({});
  const [editingMenuId,setEditingMenuId]=useState<string|null>(null);
  const [menuForm,setMenuForm]=useState({label:"",route_key:"",icon:"Folder",parent_id:"",sort_order:100,is_enabled:true,visibility_roles:[...allRoles]});
  const [pageDraft,setPageDraft]=useState<PageConfig>(defaultPageConfig);
  const [customFields,setCustomFields]=useState<CustomField[]>([]);
  const [selectedConfigModuleId,setSelectedConfigModuleId]=useState("");
  const [fieldLabel,setFieldLabel]=useState("");
  const [fieldKey,setFieldKey]=useState("");
  const [fieldType,setFieldType]=useState<CustomField["field_type"]>("text");
  const [fieldOptions,setFieldOptions]=useState("");
  const [fieldRequired,setFieldRequired]=useState(false);
  const [editingFieldId,setEditingFieldId]=useState<string|null>(null);
  const [moduleTitle,setModuleTitle]=useState("");
  const [moduleParentId,setModuleParentId]=useState("");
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
  const [deleteModuleTarget,setDeleteModuleTarget]=useState<{module:SystemModule;contentCount:number;fieldCount:number;menuCount:number;childMenuCount:number}|null>(null);
  const [deleteModuleConfirmName,setDeleteModuleConfirmName]=useState("");
  const [notice,setNotice]=useState("");
  useEffect(()=>{if(!notice)return;const t=setTimeout(()=>setNotice(""),6000);return ()=>clearTimeout(t);},[notice]);
  const [showForm,setShowForm]=useState(false);
  const [editing,setEditing]=useState<Content|null>(null);
  const [accountForm,setAccountForm]=useState(false);
  const [showSupervisorForm,setShowSupervisorForm]=useState(false);
  const [mobileNav,setMobileNav]=useState(false);

  const isManager=profile?.role==="director"||profile?.role==="manager";
  const activeModule=systemModules.some(m=>m.module_key===tab&&m.is_enabled)?tab:null;
  const moduleTitleByKey=(key:string)=>systemModules.find(m=>m.module_key===key)?.title??moduleLabels[key]??key;
  const permissionFor=(moduleKey:string)=>{if(isManager)return{can_read:true,can_create:true,can_update:true,can_delete:true};const row=rolePermissions.find(p=>p.module===moduleKey&&p.role===profile?.role);return row??{can_read:false,can_create:false,can_update:false,can_delete:false};};
  useEffect(()=>{document.documentElement.style.fontSize=`${16*fontScale}px`;return()=>{document.documentElement.style.fontSize="";};},[fontScale]);
  useEffect(()=>{setLocalQuery("");},[tab]);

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

  const loadSystemModules=useCallback(async()=>{
    if(!profile)return;
    const [mods,menus,fields,perms]=await Promise.all([
      supabase.from("system_modules").select("*").order("sort_order").order("title"),
      supabase.from("system_menu_items").select("*").order("sort_order").order("label"),
      supabase.from("system_custom_fields").select("*").order("sort_order").order("label"),
      supabase.from("role_permissions").select("*"),
    ]);
    const err=mods.error||menus.error||fields.error||perms.error;
    if(err)throw err;
    setSystemModules((mods.data??[]) as SystemModule[]);
    setMenuItems((menus.data??[]) as MenuItem[]);
    setCustomFields((fields.data??[]) as CustomField[]);
    setRolePermissions((perms.data??[]) as RolePermission[]);
  },[profile]);
  useEffect(()=>{if(profile)loadSystemModules().catch(e=>setNotice(errorText(e)));},[profile,loadSystemModules]);
  // 目前所在支線：自動展開父層（必須放在所有提早 return 之前，否則登入前後 hook 數量不一致會整頁黑屏；seen 防選單階層循環）
  useEffect(()=>{const cur=menuItems.find(m=>m.route_key===tab);if(!cur)return;const ancestors:string[]=[];const seen=new Set<string>([cur.id]);let pid=cur.parent_id;while(pid&&!seen.has(pid)){seen.add(pid);ancestors.push(pid);pid=menuItems.find(m=>m.id===pid)?.parent_id??null;}if(ancestors.length)setExpandedMenus(prev=>{const next={...prev};let changed=false;ancestors.forEach(id=>{if(next[id]===false){next[id]=true;changed=true;}});return changed?next:prev;});},[tab,menuItems]);
  const menuParentOptions=(excludeId?:string)=>{
    const excluded=new Set<string>();
    if(excludeId){excluded.add(excludeId);const walk=(pid:string)=>menuItems.filter(m=>m.parent_id===pid).forEach(m=>{excluded.add(m.id);walk(m.id);});walk(excludeId);}
    const out:{id:string;label:string}[]=[];
    const walk=(parentId:string|null,depth:number)=>{menuItems.filter(m=>(m.parent_id??null)===parentId&&!excluded.has(m.id)).sort((a,b)=>a.sort_order-b.sort_order||a.label.localeCompare(b.label)).forEach(m=>{out.push({id:m.id,label:`${"　".repeat(depth)}${depth?"└ ":""}${m.label}`});walk(m.id,depth+1);});};
    walk(null,0);return out;
  };
  const createSystemModule=async(e:FormEvent)=>{
    e.preventDefault();if(!isManager)return;
    const taken=new Set([...Object.keys(builtinRoutes),...systemModules.map(m=>m.module_key),...menuItems.map(m=>m.route_key)]);
    const key=uniqueModuleKey(moduleTitle,taken);
    setBusy(true);let createdId:string|null=null;
    try{
      const parentId=moduleParentId||null;
      const sortOrder=Math.max(0,...systemModules.map(m=>m.sort_order),...menuItems.map(m=>m.sort_order))+10;
      const menuSortOrder=Math.max(0,...menuItems.filter(m=>(m.parent_id??null)===parentId).map(m=>m.sort_order))+10;
      const {data,error}=await supabase.from("system_modules").insert({module_key:key,title:moduleTitle.trim(),description:moduleDescription.trim(),icon:moduleIcon,sort_order:sortOrder,page_config:defaultPageConfig,created_by:profile?.id,updated_by:profile?.id}).select("*").single();
      if(error)throw error;createdId=data.id;
      const {error:menuError}=await supabase.from("system_menu_items").insert({label:data.title,route_key:key,module_id:data.id,parent_id:parentId,icon:moduleIcon,sort_order:menuSortOrder,visibility_roles:[...allRoles]});
      if(menuError)throw menuError;
      const perms=allRoles.map(role=>({role,module:key,can_read:true,can_create:true,can_update:true,can_delete:true}));
      const {error:permError}=await supabase.from("role_permissions").insert(perms);
      if(permError)throw permError;
      const parentLabel=parentId?menuItems.find(m=>m.id===parentId)?.label:"";
      if(parentId)setExpandedMenus(prev=>({...prev,[parentId]:true}));
      setModuleTitle("");setModuleDescription("");setModuleIcon("Folder");setModuleParentId("");
      await loadSystemModules();setSelectedConfigModuleId(data.id);
      setNotice(parentLabel?`模組「${data.title}」已建立（代碼 ${key}），已放在「${parentLabel}」底下成為支線，點左邊「${parentLabel}」旁的箭頭展開就能看到，可立即新增內容。`:`模組「${data.title}」已建立（代碼 ${key}），已加入左側選單，可立即新增內容。`);
    }catch(err){
      if(createdId)await supabase.from("system_modules").delete().eq("id",createdId);
      setNotice(errorText(err));
    }finally{setBusy(false);}
  };
  const activeModuleObj=systemModules.find(m=>m.module_key===activeModule);
  const activePageConfig=normalizePageConfig(activeModuleObj?.page_config);
  const configModuleId=selectedConfigModuleId||systemModules[0]?.id||null;
  const configModule=systemModules.find(m=>m.id===configModuleId);
  const configFields=customFields.filter(f=>f.module_id===configModuleId);
  const activeFields=customFields.filter(f=>f.module_id===activeModuleObj?.id&&f.is_enabled);
  const customFieldLabels=Object.fromEntries(customFields.flatMap(f=>{const mk=systemModules.find(m=>m.id===f.module_id)?.module_key;return mk?[[`${mk}:${f.field_key}`,f.label] as [string,string]]:[];})) as Record<string,string>;
  useEffect(()=>{if(configModule)setPageDraft(normalizePageConfig(configModule.page_config));},[configModuleId]); // eslint-disable-line react-hooks/exhaustive-deps
  async function saveCustomField(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!isManager||!configModuleId)return;
    const key=fieldKey.trim().toLowerCase().replace(/[^a-z0-9_]+/g,"_").replace(/^_+|_+$/g,"");
    if(!/^[a-z][a-z0-9_]{1,47}$/.test(key)){setNotice("欄位代碼需以英文字母開頭，只能使用英數字與底線，至少 2 碼。");return;}
    if(configFields.some(f=>f.field_key===key&&f.id!==editingFieldId)){setNotice("此模組已存在相同欄位代碼。");return;}
    const options=fieldType==="select"?fieldOptions.split("\n").map(x=>x.trim()).filter(Boolean):[];
    if(fieldType==="select"&&!options.length){setNotice("選項欄位至少需要一個選項。");return;}
    setBusy(true);
    const payload={module_id:configModuleId,field_key:key,label:fieldLabel.trim(),field_type:fieldType,options,is_required:fieldRequired,sort_order:editingFieldId?(configFields.find(f=>f.id===editingFieldId)?.sort_order??100):(configFields.length+1)*10,is_enabled:true};
    const result=editingFieldId?await supabase.from("system_custom_fields").update(payload).eq("id",editingFieldId):await supabase.from("system_custom_fields").insert(payload);
    if(result.error)setNotice(result.error.message);else{setNotice(editingFieldId?"自訂欄位已更新。":"自訂欄位已建立。");setEditingFieldId(null);setFieldLabel("");setFieldKey("");setFieldOptions("");setFieldRequired(false);setFieldType("text");await loadSystemModules();}
    setBusy(false);
  }
  async function updateCustomField(id:string,patch:Partial<CustomField>){
    const {error}=await supabase.from("system_custom_fields").update(patch).eq("id",id);
    if(error)setNotice(error.message);else await loadSystemModules();
  }
  async function deleteCustomField(field:CustomField){
    if(!confirm("確定刪除此欄位設定？既有內容資料中的欄位值會保留，但不再顯示。"))return;
    const {error}=await supabase.from("system_custom_fields").delete().eq("id",field.id);
    if(error)setNotice(error.message);else{setNotice("欄位設定已刪除，既有資料值保留。");await loadSystemModules();}
  }
  const updateModule=async(id:string,patch:Partial<SystemModule>):Promise<boolean>=>{const {error}=await supabase.from("system_modules").update({...patch,updated_by:profile?.id}).eq("id",id);if(error){setNotice(errorText(error));return false;}await loadSystemModules();return true;};
  const savePageConfig=async()=>{if(!configModule)return;if(await updateModule(configModule.id,{page_config:pageDraft}))setNotice(`「${configModule.title}」頁面版型已儲存。`);};
  const updatePermission=async(role:string,field:"can_read"|"can_create"|"can_update"|"can_delete",value:boolean)=>{
    if(!configModule)return;
    const existing=rolePermissions.find(p=>p.module===configModule.module_key&&p.role===role);
    const row={role,module:configModule.module_key,can_read:existing?.can_read??true,can_create:existing?.can_create??true,can_update:existing?.can_update??true,can_delete:existing?.can_delete??true,[field]:value};
    const {error}=await supabase.from("role_permissions").upsert(row,{onConflict:"role,module"});
    if(error){setNotice(errorText(error));return;}
    await loadSystemModules();
  };
  const menuDescendants=(id:string):string[]=>{const out:string[]=[];const walk=(pid:string)=>{menuItems.filter(m=>m.parent_id===pid).forEach(m=>{out.push(m.id);walk(m.id);});};walk(id);return out;};
  const sortedMenuSiblings=(parentId:string|null)=>menuItems.filter(m=>(m.parent_id??null)===parentId).sort((a,b)=>a.sort_order-b.sort_order||a.label.localeCompare(b.label));
  const resetMenuForm=()=>{setEditingMenuId(null);setMenuForm({label:"",route_key:"",icon:"Folder",parent_id:"",sort_order:Math.max(0,...menuItems.map(m=>m.sort_order))+10,is_enabled:true,visibility_roles:[...allRoles]});};
  const editMenuItem=(item:MenuItem)=>{setEditingMenuId(item.id);setMenuForm({label:item.label,route_key:item.route_key,icon:item.icon,parent_id:item.parent_id??"",sort_order:item.sort_order,is_enabled:item.is_enabled,visibility_roles:[...item.visibility_roles]});};
  const saveMenuItem=async(e:FormEvent)=>{
    e.preventDefault();if(!isManager)return;
    if(!menuForm.label.trim()){setNotice("請輸入左邊顯示的名稱。");return;}
    // 系統代碼自動產生：選了現有區域就用該區域代碼；群組標題依名稱自動翻英文，重複加 _001、_002
    const editingItem=editingMenuId?menuItems.find(m=>m.id===editingMenuId):undefined;
    const isCustomTarget=menuForm.route_key==="__custom"||!menuForm.route_key;
    let routeKey=isCustomTarget?"":menuForm.route_key.trim().toLowerCase();
    if(isCustomTarget){
      const editingIsCustom=editingItem&&!builtinRoutes[editingItem.route_key]&&!systemModules.some(m=>m.module_key===editingItem.route_key);
      if(editingIsCustom){routeKey=editingItem.route_key;}
      else{const taken=new Set([...Object.keys(builtinRoutes),...systemModules.map(m=>m.module_key),...menuItems.filter(m=>m.id!==editingMenuId).map(m=>m.route_key)]);routeKey=uniqueModuleKey(menuForm.label.trim(),taken);}
    }
    if(menuItems.some(m=>m.route_key===routeKey&&m.id!==editingMenuId)){setNotice("這個區域在左邊已經有入口了，不用再新增；想改名稱或順序，請用下方清單的「編輯」。");return;}
    if(!menuForm.visibility_roles.length){setNotice("請至少勾選一個哪些人看得到。");return;}
    const parentId=menuForm.parent_id||null;
    if(editingMenuId&&parentId&&(parentId===editingMenuId||menuDescendants(editingMenuId).includes(parentId))){setNotice("不能放在自己或自己下面的項目底下。");return;}
    const moduleId=systemModules.find(m=>m.module_key===routeKey)?.id??null;
    const payload={label:menuForm.label.trim(),route_key:routeKey,icon:menuForm.icon,parent_id:parentId,module_id:moduleId,sort_order:Number(menuForm.sort_order)||100,is_enabled:menuForm.is_enabled,visibility_roles:menuForm.visibility_roles};
    setBusy(true);
    const result=editingMenuId?await supabase.from("system_menu_items").update(payload).eq("id",editingMenuId):await supabase.from("system_menu_items").insert(payload);
    setBusy(false);
    if(result.error){setNotice(errorText(result.error));return;}
    setNotice(editingMenuId?"左邊選單已更新。":"左邊選單已新增。");
    await loadSystemModules();resetMenuForm();
  };
  const updateMenuItem=async(id:string,patch:Partial<MenuItem>)=>{const {error}=await supabase.from("system_menu_items").update(patch).eq("id",id);if(error){setNotice(errorText(error));return;}await loadSystemModules();};
  const deleteMenuItem=async(item:MenuItem)=>{
    const childCount=menuDescendants(item.id).length;
    if(!confirm(`確定刪除左邊入口「${item.label}」？這只是拿掉門牌，裡面的內容不會被刪除。${childCount?`它底下 ${childCount} 個支線入口也會一起拿掉（內容一樣保留）。`:""}`))return;
    const {error}=await supabase.from("system_menu_items").delete().eq("id",item.id);
    if(error){setNotice(errorText(error));return;}
    setNotice("選單項目已刪除。");if(editingMenuId===item.id)resetMenuForm();await loadSystemModules();
  };
  const openDeleteModule=async(m:SystemModule)=>{
    if(m.is_system||coreModuleKeys.includes(m.module_key)){setNotice(`「${m.title}」是系統內建區域，不能刪除，只能停用（取消勾選「啟用」就會隱藏）。`);return;}
    const {count,error}=await supabase.from("content_items").select("id",{count:"exact",head:true}).eq("module",m.module_key);
    if(error){setNotice(errorText(error));return;}
    const ownMenuIds=menuItems.filter(x=>x.module_id===m.id).map(x=>x.id);
    const childMenuCount=ownMenuIds.reduce((sum,id)=>sum+menuDescendants(id).length,0);
    setDeleteModuleConfirmName("");
    setDeleteModuleTarget({module:m,contentCount:count??0,fieldCount:customFields.filter(f=>f.module_id===m.id).length,menuCount:ownMenuIds.length,childMenuCount});
  };
  const confirmDeleteModule=async()=>{
    if(!deleteModuleTarget||deleteModuleConfirmName.trim()!==deleteModuleTarget.module.title)return;
    setBusy(true);
    const {data,error}=await supabase.rpc("delete_system_module",{p_module_id:deleteModuleTarget.module.id});
    setBusy(false);
    if(error){setNotice(errorText(error));return;}
    const title=deleteModuleTarget.module.title;
    setDeleteModuleTarget(null);setDeleteModuleConfirmName("");
    if(tab===deleteModuleTarget.module.module_key)setTab("dashboard");
    if(selectedConfigModuleId===deleteModuleTarget.module.id)setSelectedConfigModuleId("");
    await loadSystemModules();
    setNotice(`「${title}」已永久刪除，裡面 ${data?.deleted_content_count??0} 筆內容也一併刪除了，操作紀錄有留底。`);
  };
  const moveMenuItem=async(item:MenuItem,direction:number)=>{
    const siblings=sortedMenuSiblings(item.parent_id??null);
    const index=siblings.findIndex(m=>m.id===item.id);const target=index+direction;
    if(target<0||target>=siblings.length)return;
    const other=siblings[target];
    if(item.sort_order===other.sort_order){
      const reordered=[...siblings];[reordered[index],reordered[target]]=[reordered[target],reordered[index]];
      for(let i=0;i<reordered.length;i++){const {error}=await supabase.from("system_menu_items").update({sort_order:(i+1)*10}).eq("id",reordered[i].id);if(error){setNotice(errorText(error));return;}}
    }else{
      const first=await supabase.from("system_menu_items").update({sort_order:other.sort_order}).eq("id",item.id);
      if(first.error){setNotice(errorText(first.error));return;}
      const second=await supabase.from("system_menu_items").update({sort_order:item.sort_order}).eq("id",other.id);
      if(second.error){setNotice(errorText(second.error));return;}
    }
    await loadSystemModules();
  };
  const loadContent=useCallback(async()=>{
    if(!profile)return;
    if(tab==="favorites"){if(!bookmarkedIds.length){setRows([]);return;}const {data,error}=await supabase.from("content_items").select("*").in("id",bookmarkedIds).order("updated_at",{ascending:false});if(error)throw error;setRows((data??[]) as Content[]);return;}
    if(tab==="supervisor"){
      const {data,error}=await supabase.from("supervisor_announcements").select("*").order("created_at",{ascending:false});
      if(error)throw error;setRows((data??[]).map((x:any)=>({...x,module:"supervisor",status:"ongoing",is_pinned:false})) as Content[]);return;
    }
    let req=supabase.from("content_items").select("*").order("is_pinned",{ascending:false}).order("sort_order",{ascending:true}).order("updated_at",{ascending:false});
    if(activeModule)req=req.eq("module",activeModule);
    const {data,error}=await req;
    if(error)throw error;setRows((data??[]) as Content[]);
  },[profile,tab,activeModule,bookmarkedIds]);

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

  const canEditContent=(item:Content)=>item.module==="supervisor"?!!isManager:(permissionFor(item.module).can_update&&(isManager||profile?.department_id===item.department_id));
  const canDeleteContent=(item:Content)=>item.module==="supervisor"?!!isManager:(permissionFor(item.module).can_delete&&(isManager||profile?.department_id===item.department_id));
  const visibleRows=useMemo(()=>rows.filter(r=>{const haystack=[r.title,r.summary??"",r.content,moduleTitleByKey(r.module),r.stage??"",r.version??"",r.resolution_summary??"",r.reference_note??"",r.reference_url??"",JSON.stringify(r.blocks??[]),JSON.stringify(r.attachments??[]),JSON.stringify(r.custom_data??{}),(r.tags??[]).join(" ")].join(" ").toLowerCase();const date=(r.meeting_date??r.start_date??r.effective_date??r.created_at?.slice(0,10)??"");const local=activeModule?localQuery.trim().toLowerCase():"";const globalQuery=activeModule?"":query.trim().toLowerCase();return (!globalQuery||haystack.includes(globalQuery))&&(!local||haystack.includes(local))&&(filterDepartment==="all"||r.department_id===filterDepartment)&&((tab==="dashboard"||activeModule)||((filterStatus==="all"||r.status===filterStatus)&&(filterType==="all"||r.module===filterType)&&(!filterFrom||date>=filterFrom)&&(!filterTo||date<=filterTo)));}),[rows,query,localQuery,activeModule,tab,systemModules,filterDepartment,filterStatus,filterType,filterFrom,filterTo]); // eslint-disable-line react-hooks/exhaustive-deps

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
      const customData:Record<string,unknown>={...(editing?.custom_data??{})};
      for(const field of activeFields){
        const raw=fd.get("custom_"+field.field_key);
        let value:unknown;
        if(field.field_type==="checkbox")value=raw==="on";
        else if(field.field_type==="number")value=(raw===""||raw===null)?null:Number(raw);
        else value=String(raw??"").trim();
        if(field.field_type==="number"&&value!==null&&Number.isNaN(value as number)){setNotice(`「${field.label}」必須是數字。`);setBusy(false);return;}
        if(field.is_required&&(value===""||value===null||(field.field_type==="checkbox"&&value!==true))){setNotice(`「${field.label}」為必填欄位。`);setBusy(false);return;}
        if(value===""||value===null)delete customData[field.field_key];else customData[field.field_key]=value;
      }
      const attachments=await uploadAttachments(fd,editing?.attachments??[]);uploaded=attachments.filter(file=>!(editing?.attachments??[]).some(old=>old.path===file.path));
      let blocks:ContentBlock[]=[];try{const parsed=JSON.parse(String(fd.get("blocks")??"[]"));if(!Array.isArray(parsed))throw new Error();blocks=parsed;}catch{setNotice("內容積木格式錯誤，請重新整理後再試。");setBusy(false);return;}
      const payload={module:activeModule,blocks,department_id:String(fd.get("department_id")),title:String(fd.get("title")).trim(),step_code:String(fd.get("step_code")??"").trim()||null,sort_order:Number(fd.get("sort_order")??1),version:String(fd.get("version")??"").trim()||null,effective_date:String(fd.get("effective_date")??"")||null,stage:String(fd.get("stage")??"").trim()||null,summary:String(fd.get("summary")??"").trim()||null,content:String(fd.get("content")??""),tags:String(fd.get("tags")??"").split(",").map(x=>x.trim()).filter(Boolean),status:String(fd.get("status")),is_pinned:fd.get("is_pinned")==="on",start_date:String(fd.get("start_date")??"")||null,end_date:String(fd.get("end_date")??"")||null,meeting_date:String(fd.get("meeting_date")??"")||null,resolution_summary:String(fd.get("resolution_summary")??"").trim()||null,reference_url:String(fd.get("reference_url")??"").trim()||null,reference_note:String(fd.get("reference_note")??"").trim()||null,custom_data:customData,attachments,created_by:editing?.id?undefined:profile.id,updated_by:profile.id};
      const result=editing?await supabase.from("content_items").update(payload).eq("id",editing.id):await supabase.from("content_items").insert(payload);
      if(result.error){if(uploaded.length)await supabase.storage.from("knowledge-attachments").remove(uploaded.map(file=>file.path));throw result.error;}
      setNotice("內容已儲存");setShowForm(false);setEditing(null);await loadContent();
    }catch(error){setNotice(errorText(error));}finally{setBusy(false);}
  }

  async function rollbackAudit(log:any){
    const table=log.target_table;
    const supported=["content_items","supervisor_announcements","system_modules","system_menu_items","system_custom_fields","role_permissions"].includes(table)||(table==="user_preferences"&&log.changed_by===profile?.id);
    if(!supported||!["insert","update","delete"].includes(log.action)){setNotice("此類操作目前不支援直接回溯（帳號異動僅記錄、不回溯）。");return;}
    if(!confirm("確定將此筆資料回復到操作前的狀態？系統會保留新的回溯紀錄。"))return;
    const key=table==="user_preferences"?"user_id":"id";
    const scoped=(query:any)=>{
      if(table==="role_permissions"){const [role,...rest]=String(log.target_id).split(":");return query.eq("role",role).eq("module",rest.join(":"));}
      return query.eq(key,log.target_id);
    };
    let result:any;
    if(log.action==="insert"){
      result=await scoped(supabase.from(table).delete());
    }else if(log.action==="update"){
      if(!log.before_json){setNotice("找不到操作前資料，無法回溯。");return;}
      const restore={...log.before_json};
      if(table!=="role_permissions")delete restore[key];
      delete restore.created_at;delete restore.updated_at;
      result=await scoped(supabase.from(table).update(restore));
    }else{
      if(!log.before_json){setNotice("找不到刪除前資料，無法還原。");return;}
      result=await supabase.from(table).insert(log.before_json);
    }
    if(result.error){setNotice(result.error.message);return;}
    setNotice("資料已回復，新的異動已寫入操作紀錄。");
    await loadAuditLogs();
    await loadSystemModules().catch(()=>undefined);
    if(tab==="supervisor"||tab==="dashboard"||tab==="favorites"||activeModule)await loadContent();
  }

  async function deleteContent(item:Content){
    if(!confirm("確定刪除此內容？主管可於操作紀錄回溯還原。"))return;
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
  if(!session)return <div className="setup-screen"><form className="login-card" onSubmit={signIn}><div className="brand-mark">O</div><p className="eyebrow">ONECLASS · INTERNAL WORKSPACE</p><h1>登入工作中心</h1><p className="muted">使用帳號與密碼登入</p><label>帳號<Req/><input name="username" type="text" autoComplete="username" placeholder="公司帳號" required /></label><label>密碼<Req/><input name="password" type="password" placeholder="請輸入密碼" required /></label><button className="primary full" disabled={busy}>{busy?"登入中…":"登入"}</button>{notice&&<p className="notice">{notice}</p>}</form></div>;
  if(!profile)return <div className="setup-screen"><div className="login-card"><div className="brand-mark">O</div><h1>無法進入工作中心</h1><p className="muted">此帳號尚未建立公司資料或已停用，請聯絡主管處理。</p>{notice&&<p className="notice">{notice}</p>}<button className="ghost full" onClick={signOut}>登出</button></div></div>;

  const iconMap:Record<string,typeof Folder>=Object.fromEntries(iconChoices.map(c=>[c.name,c.Icon]));
  const visibleMenuItems=menuItems.filter(m=>m.is_enabled&&m.visibility_roles.includes(profile.role)&&(!m.module_id||systemModules.some(mod=>mod.id===m.module_id&&mod.is_enabled)));
  const visibleMenuIds=new Set(visibleMenuItems.map(m=>m.id));
  const menuChildren=(parentId:string|null)=>visibleMenuItems.filter(m=>((m.parent_id&&visibleMenuIds.has(m.parent_id))?m.parent_id:null)===parentId).sort((a,b)=>a.sort_order-b.sort_order||a.label.localeCompare(b.label));
  const openMenuItem=(item:MenuItem)=>{
    const known=!!builtinRoutes[item.route_key]||systemModules.some(m=>m.module_key===item.route_key&&m.is_enabled);
    if(known||menuChildren(item.id).length===0){setTab(item.route_key);setMobileNav(false);}
    else setExpandedMenus(prev=>({...prev,[item.id]:prev[item.id]===false}));
  };
  const renderMenu=(parentId:string|null,depth:number,seen:Set<string>=new Set()):ReactNode=>depth>10?null:menuChildren(parentId).filter(item=>!seen.has(item.id)).map(item=>{
    const Icon=iconMap[item.icon]??Folder;
    const children=menuChildren(item.id).filter(c=>!seen.has(c.id)&&c.id!==item.id);
    const expanded=expandedMenus[item.id]!==false;
    const hasActiveChild=(()=>{const visited=new Set<string>(seen);const walk=(pid:string):boolean=>menuChildren(pid).some(c=>{if(visited.has(c.id))return false;visited.add(c.id);return c.route_key===tab||walk(c.id);});return walk(item.id);})();
    return <div key={item.id}>
      <div className="nav-row" style={{paddingLeft:depth*16}}>
        <button className={tab===item.route_key?"nav-item active":hasActiveChild?"nav-item parent-active":"nav-item"} onClick={()=>openMenuItem(item)}><Icon size={18}/><span>{item.label}</span>{tab===item.route_key&&<ChevronRight size={15}/>}</button>
        {children.length>0&&<button className="nav-toggle" aria-label={expanded?"收合子選單":"展開子選單"} onClick={()=>setExpandedMenus(prev=>({...prev,[item.id]:!expanded}))}>{expanded?"▾":"▸"}</button>}
      </div>
      {expanded&&children.length>0&&renderMenu(item.id,depth+1,new Set([...seen,item.id]))}
    </div>;
  });
  const fallbackNav:[Tab,string,typeof LayoutDashboard][]=[["dashboard","總覽",LayoutDashboard],...systemModules.filter(m=>m.is_enabled).map(m=>[m.module_key,m.title,iconMap[m.icon]??Folder] as [Tab,string,typeof LayoutDashboard]),...(isManager?[["supervisor","主管公告區",Shield],["accounts","帳號管理",Users],["audit","操作紀錄",Activity],["system","系統控制台",Settings]] as [Tab,string,typeof LayoutDashboard][]:[]),["favorites","我的收藏",Bookmark],["settings","個人設定",Settings]];
  const currentLabel=menuItems.find(m=>m.route_key===tab)?.label??builtinRoutes[tab]??systemModules.find(m=>m.module_key===tab)?.title??tab;
  return <div className={`${dark?"app dark":"app light"} grid-${grid}`} style={{"--font-scale":fontScale} as CSSProperties}>
    <aside className={mobileNav?"sidebar open":"sidebar"}><div className="brand"><div className="brand-mark small">O</div><div><strong>OneClass</strong><span>SALES HUB ENGINE</span></div><button className="icon-btn mobile-close" onClick={()=>setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace-label">工作中心</div>
      <nav>{menuItems.length>0?renderMenu(null,0):fallbackNav.map(([key,label,Icon])=><button key={key} className={tab===key?"nav-item active":"nav-item"} onClick={()=>{setTab(key);setMobileNav(false);}}><Icon size={18}/><span>{label}</span>{tab===key&&<ChevronRight size={15}/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="user-chip"><div className="avatar">{profile.chinese_name.slice(0,1)}</div><div className="user-meta"><strong>{profile.chinese_name}({profile.english_name})</strong><span>{roleLabels[profile.role]} · {profile.department_id?deptLabels[profile.department_id]:"跨部門"}</span></div></div><button className="nav-item" onClick={signOut}><LogOut size={18}/>登出</button></div>
    </aside>
    <main className="main"><header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMobileNav(true)}><Menu size={20}/></button><div className="crumb">OneClass <span>/</span> {currentLabel}</div><div className="top-actions">{!activeModule&&<div className="searchbox"><Search size={16}/><input value={query} onChange={e=>{setQuery(e.target.value);if(e.target.value&&["supervisor","accounts","audit","system","settings"].includes(tab))setTab("dashboard");}} placeholder="搜尋標題、內容、標籤…" /></div>}<select className="filter-select" aria-label="部門" value={filterDepartment} onChange={e=>setFilterDepartment(e.target.value)}><option value="all">全部部門</option>{Object.entries(deptLabels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>{tab!=="dashboard"&&!activeModule&&<><select className="filter-select" value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}><option value="all">全部狀態</option><option value="ongoing">進行中</option><option value="upcoming">尚未開始</option><option value="expired">已過期</option></select><select className="filter-select" value={filterType} onChange={e=>setFilterType(e.target.value)}><option value="all">全部類型</option>{systemModules.map(m=><option key={m.module_key} value={m.module_key}>{m.title}</option>)}<option value="supervisor">主管公告區</option></select><input className="filter-date" type="date" aria-label="起始日期" value={filterFrom} onChange={e=>setFilterFrom(e.target.value)}/><input className="filter-date" type="date" aria-label="結束日期" value={filterTo} onChange={e=>setFilterTo(e.target.value)}/><button className="icon-btn" onClick={()=>{setDark(!dark);savePreferences({theme:dark?"light":"dark"});}} title="切換主題">{dark?<Sun size={18}/>:<Moon size={18}/>}</button></>}</div></header>
      <div className="page">
        {notice&&<div className="notice-bar">{notice}<button onClick={()=>setNotice("")}><X size={15}/></button></div>}
        {tab==="dashboard"&&<><div className="page-heading"><div><h1>工作總覽</h1><p className="muted">集中管理新人訓練、工作 SOP、團隊公告與自訂模組。</p></div></div>
        <div className="stat-grid">{systemModules.filter(m=>m.is_enabled).slice(0,3).map(m=><div className="stat-card" key={m.id}><span>{m.title}</span><strong>{rows.filter(r=>r.module===m.module_key&&(filterDepartment==="all"||r.department_id===filterDepartment)).length}</strong><small>目前可閱讀內容</small></div>)}</div>
        <section className="section"><div className="section-title"><div><h2>{query?"全部區域搜尋結果":"最近更新"}</h2><p className="muted">{query?`「${query}」共 ${visibleRows.length} 筆（涵蓋所有可讀模組與自訂欄位）`:"依最近修改時間排序"}</p></div></div><ContentList items={query?visibleRows:visibleRows.slice(0,3)} canEdit={canEditContent} canDelete={canDeleteContent} onEdit={item=>{setEditing(item);setTab(item.module as Tab);setShowForm(true);}} onDelete={deleteContent} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} onOpenAttachment={openAttachment} fieldLabels={customFieldLabels}/></section></>}
        {activeModule&&activeModuleObj&&<><div className="page-heading"><div><p className="eyebrow">{activeModuleObj.module_key.toUpperCase()}</p><h1>{menuItems.find(m=>m.route_key===activeModule)?.label??activeModuleObj.title}</h1><p className="muted">{activeModuleObj.description||"依部門分類瀏覽與搜尋內容。"}</p></div>{activePageConfig.allowCreate&&permissionFor(activeModule).can_create&&<button className="primary" onClick={()=>{setEditing(null);setShowForm(true);}}><Plus size={17}/> {activeModule==="links"?"新增連結":"新增內容"}</button>}</div>
        {activePageConfig.showSearch&&<div className="module-search"><Search size={16}/><input value={localQuery} onChange={e=>setLocalQuery(e.target.value)} placeholder={`搜尋${activeModuleObj.title}（含自訂欄位）…`} /></div>}
        {activePageConfig.layout==="steps"
          ?<OnboardingView items={visibleRows} canEdit={item=>activePageConfig.allowEdit&&canEditContent(item)} canDelete={item=>activePageConfig.allowDelete&&canDeleteContent(item)} onEdit={item=>{setEditing(item);setShowForm(true);}} onDelete={deleteContent} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} onOpenAttachment={openAttachment} fieldLabels={customFieldLabels}/>
          :activePageConfig.layout==="table"
          ?<ContentTable items={visibleRows} columns={activePageConfig.columns} fields={activeFields} canEdit={item=>activePageConfig.allowEdit&&canEditContent(item)} canDelete={item=>activePageConfig.allowDelete&&canDeleteContent(item)} onEdit={item=>{setEditing(item);setShowForm(true);}} onDelete={deleteContent} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark}/>
          :<ContentList items={visibleRows} canEdit={item=>activePageConfig.allowEdit&&canEditContent(item)} canDelete={item=>activePageConfig.allowDelete&&canDeleteContent(item)} onEdit={item=>{setEditing(item);setShowForm(true);}} onDelete={deleteContent} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} onOpenAttachment={openAttachment} fieldLabels={customFieldLabels} customKeys={activePageConfig.columns.length?activePageConfig.columns.filter(c=>!(c in builtinColumns)):null}/>}</>}
        {tab==="supervisor"&&isManager&&<><div className="page-heading"><div><p className="eyebrow">MANAGEMENT ONLY</p><h1>主管公告區</h1><p className="muted">僅處長與經理可以存取。</p></div><button className="primary" onClick={()=>{setEditing(null);setShowSupervisorForm(true);}}><Plus size={17}/> 新增主管公告</button></div><ContentList items={visibleRows} canEdit={canEditContent} canDelete={canDeleteContent} onEdit={item=>{setEditing(item);setShowSupervisorForm(true);}} onDelete={deleteContent} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} onOpenAttachment={openAttachment} fieldLabels={customFieldLabels}/></>}
        {tab==="favorites"&&<><div className="page-heading"><div><p className="eyebrow">BOOKMARKS</p><h1>我的收藏</h1><p className="muted">只顯示自己收藏的內容。</p></div></div><ContentList items={visibleRows} canEdit={canEditContent} canDelete={canDeleteContent} onEdit={item=>{setEditing(item);setTab(item.module as Tab);setShowForm(true);}} onDelete={deleteContent} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} onOpenAttachment={openAttachment} fieldLabels={customFieldLabels}/></>}
        {tab==="accounts"&&isManager&&<><div className="page-heading"><div><p className="eyebrow">ACCESS CONTROL</p><h1>帳號管理</h1><p className="muted">建立、調整、停用及恢復系統帳號。</p></div><button className="primary" onClick={()=>setAccountForm(true)}><Plus size={17}/> 新增帳號</button></div><div className="table-wrap"><table><thead><tr><th>同仁</th><th>登入帳號</th><th>部門</th><th>職務</th><th>狀態</th><th>管理</th></tr></thead><tbody>{accounts.map(a=><tr key={a.id}><td><strong>{a.chinese_name}({a.english_name})</strong></td><td>{a.username}</td><td>{a.department_id?deptLabels[a.department_id]:"跨部門"}</td><td>{roleLabels[a.role]}</td><td><span className={a.status==="active"?"status active":"status disabled"}>{a.status==="active"?"啟用":"停用"}</span></td><td><div className="row-actions"><button onClick={()=>setEditingAccount(a)}>編輯</button><button onClick={()=>setResetAccount(a)}>重設密碼</button>{a.status==="disabled"&&<button className="danger-text" onClick={()=>removeAccount(a)}>移除</button>}<button onClick={()=>changeStatus(a)}>{a.status==="active"?"停用":"恢復"}</button></div></td></tr>)}</tbody></table></div></>}
        {tab==="audit"&&isManager&&<><div className="page-heading"><div><p className="eyebrow">AUDIT TRAIL</p><h1>操作紀錄</h1><p className="muted">最近 100 筆異動。內容、主管公告、模組、選單、自訂欄位、權限與本人偏好可回溯；帳號異動僅記錄、不回溯。</p></div><button className="ghost" onClick={()=>loadAuditLogs()}>重新整理</button></div><div className="table-wrap"><table><thead><tr><th>時間</th><th>操作</th><th>資料表</th><th>目標 ID</th><th>操作者 ID</th><th>變更內容</th><th>回溯</th></tr></thead><tbody>{auditLogs.map(log=><tr key={log.id}><td>{new Date(log.changed_at).toLocaleString("zh-TW")}</td><td>{log.action}</td><td>{log.target_table}</td><td>{log.target_id}</td><td>{log.changed_by??"系統"}</td><td><details><summary>檢視</summary><pre className="audit-json">{JSON.stringify({before:log.before_json,after:log.after_json},null,2)}</pre></details></td><td>{(["content_items","supervisor_announcements","system_modules","system_menu_items","system_custom_fields","role_permissions"].includes(log.target_table)||(log.target_table==="user_preferences"&&log.changed_by===profile.id))&&["insert","update","delete"].includes(log.action)?<button className="danger-text" onClick={()=>rollbackAudit(log)}>回復</button>:<span className="muted">—</span>}</td></tr>)}</tbody></table></div></>}
        {tab==="system"&&isManager&&<><div className="page-heading"><div><p className="eyebrow">SYSTEM BUILDER</p><h1>系統控制台</h1><p className="muted">左側選單、模組、頁面版型、自訂欄位與權限都儲存在資料庫，調整後立即生效，不需修改程式碼。</p></div></div>

        <div className="panel"><h2>新增功能模組</h2><p className="muted">只要填功能名稱就好，代碼系統會自動產生（例如「報價管理」→ quotation_management）。建立後自動加入左側選單（可以選放在最上層，或放在某個區域底下成為支線）、套用預設權限與卡片版型，可立即新增內容；之後可在下方調整版型、欄位與權限。這裡是「蓋一間新房間」；下方「選單管理」只是調整左邊門牌的名稱、順序和誰看得到，不會新增功能。</p>
          <form className="form-grid" onSubmit={createSystemModule}>
            <label>功能名稱<Req/><input value={moduleTitle} onChange={e=>setModuleTitle(e.target.value)} placeholder="例如：報價管理" required/></label>
            <label>放在哪裡<Req/><select value={moduleParentId} onChange={e=>setModuleParentId(e.target.value)}>
              <option value="">最上層（左邊直接顯示）</option>
              {menuParentOptions().map(o=><option key={o.id} value={o.id}>放在「{o.label.trim().replace(/^└ /,"")}」底下（支線）</option>)}
            </select></label>
            <div className="wide icon-picker-field"><span>圖示（點選圖案）</span><IconPicker value={moduleIcon} onChange={setModuleIcon}/></div>
            <label className="wide">功能說明<input value={moduleDescription} onChange={e=>setModuleDescription(e.target.value)} placeholder="描述這個模組的用途"/></label>
            <button className="primary" type="submit" disabled={busy||!moduleTitle.trim()}><Plus size={16}/>建立模組並加入左側選單</button>
          </form>
        </div>

        <div className="section"><div className="section-title"><div><h2>選單管理</h2><p className="muted">新增功能請用上面的「新增功能模組」，會自動出現在左邊。這裡是調整左邊選單的名稱、順序、誰看得到；上面的表單是做群組標題，或幫同一個區域多掛一個入口。改現有項目請用下方清單的「編輯」。</p></div></div>
          <form className="form-grid" onSubmit={saveMenuItem}>
            <label>左邊顯示的名稱<Req/><input value={menuForm.label} onChange={e=>setMenuForm({...menuForm,label:e.target.value})} placeholder="例如：業務工具" required/></label>
            <label>點下去打開哪個區域<Req/><select value={builtinRoutes[menuForm.route_key]||systemModules.some(m=>m.module_key===menuForm.route_key)?menuForm.route_key:"__custom"} onChange={e=>setMenuForm({...menuForm,route_key:e.target.value})}>
              <option value="__custom">不打開任何區域，只做群組標題</option>
              {Object.entries(builtinRoutes).map(([key,label])=><option key={key} value={key}>{label}</option>)}
              {systemModules.map(m=><option key={m.id} value={m.module_key}>{m.title}</option>)}
            </select></label>
            <label>系統代碼（自動產生，不用填）<input value={menuForm.route_key&&menuForm.route_key!=="__custom"?menuForm.route_key:"儲存時依名稱自動產生"} readOnly disabled/></label>
            <div className="wide icon-picker-field"><span>圖示（點選圖案）</span><IconPicker value={menuForm.icon} onChange={name=>setMenuForm({...menuForm,icon:name})}/></div>
            <label>放在哪個區域／群組下面（支線）<select value={menuForm.parent_id} onChange={e=>setMenuForm({...menuForm,parent_id:e.target.value})}>
              <option value="">不放群組，直接顯示在左邊</option>
              {menuParentOptions(editingMenuId??undefined).map(o=><option key={o.id} value={o.id}>{o.label}</option>)}
            </select></label>
            <label>排列順序（數字越小越上面）<input type="number" value={menuForm.sort_order} onChange={e=>setMenuForm({...menuForm,sort_order:Number(e.target.value)})}/></label>
            <div className="check-group"><span>哪些人看得到</span>{allRoles.map(role=><label key={role} className="check-label"><input type="checkbox" checked={menuForm.visibility_roles.includes(role)} onChange={e=>setMenuForm({...menuForm,visibility_roles:e.target.checked?[...menuForm.visibility_roles,role]:menuForm.visibility_roles.filter(r=>r!==role)})}/> {roleLabels[role]}</label>)}</div>
            <label className="check-label"><input type="checkbox" checked={menuForm.is_enabled} onChange={e=>setMenuForm({...menuForm,is_enabled:e.target.checked})}/> 顯示在左邊選單</label>
            <button className="primary" type="submit" disabled={busy}>{editingMenuId?"儲存修改":"新增到左邊選單"}</button>
            {editingMenuId&&<button type="button" className="ghost" onClick={resetMenuForm}>取消編輯</button>}
          </form>
          <div className="table-wrap"><table><thead><tr><th>左邊顯示的名稱</th><th>系統代碼</th><th>圖示</th><th>哪些人看得到</th><th>排列順序</th><th>顯示</th><th>管理</th></tr></thead><tbody>
            {(()=>{const menuRows:ReactNode[]=[];const walk=(parentId:string|null,depth:number)=>{sortedMenuSiblings(parentId).forEach((item,index,siblings)=>{menuRows.push(<tr key={item.id}><td style={{paddingLeft:16+depth*22}}><strong>{item.label}</strong>{item.module_id&&<span className="muted">（模組）</span>}</td><td>{item.route_key}</td><td>{(()=>{const c=iconChoices.find(x=>x.name===item.icon);const I=c?.Icon??Folder;return <span className="icon-with-label"><I size={16}/>{c?.label??item.icon}</span>;})()}</td><td>{item.visibility_roles.map(r=>roleLabels[r]??r).join("、")}</td><td><div className="row-actions"><button type="button" disabled={index===0} onClick={()=>moveMenuItem(item,-1)}>↑</button><span>{item.sort_order}</span><button type="button" disabled={index===siblings.length-1} onClick={()=>moveMenuItem(item,1)}>↓</button></div></td><td><input type="checkbox" checked={item.is_enabled} onChange={e=>updateMenuItem(item.id,{is_enabled:e.target.checked})}/></td><td><div className="row-actions"><button type="button" onClick={()=>editMenuItem(item)}>編輯</button><button type="button" className="danger-text" onClick={()=>deleteMenuItem(item)}>刪除</button></div></td></tr>);walk(item.id,depth+1);});};walk(null,0);return menuRows;})()}
          </tbody></table>{menuItems.length===0&&<p className="muted">尚無選單項目，左側暫以預設選單顯示；新增後即改依此設定。</p>}</div>
        </div>

        <div className="section"><div className="section-title"><div><h2>模組設定</h2><p className="muted">選擇模組後設定頁面版型、表格欄位、按鈕開關、自訂欄位與角色權限。</p></div></div>
          <label>設定所屬模組<Req/><select value={configModuleId??""} onChange={e=>setSelectedConfigModuleId(e.target.value)}>{systemModules.map(m=><option key={m.id} value={m.id}>{m.title}（{m.module_key}）</option>)}</select></label>
          {configModule&&<div className="panel config-panel"><h2>頁面版型：{configModule.title}</h2>
            <div className="form-grid">
              <label>版型<Req/><select value={pageDraft.layout} onChange={e=>setPageDraft({...pageDraft,layout:e.target.value as PageConfig["layout"]})}><option value="cards">卡片</option><option value="table">表格</option><option value="steps">步驟導覽</option></select></label>
              <div className="check-group"><span>按鈕與搜尋</span>
                <label className="check-label"><input type="checkbox" checked={pageDraft.showSearch} onChange={e=>setPageDraft({...pageDraft,showSearch:e.target.checked})}/> 顯示模組搜尋</label>
                <label className="check-label"><input type="checkbox" checked={pageDraft.allowCreate} onChange={e=>setPageDraft({...pageDraft,allowCreate:e.target.checked})}/> 允許新增</label>
                <label className="check-label"><input type="checkbox" checked={pageDraft.allowEdit} onChange={e=>setPageDraft({...pageDraft,allowEdit:e.target.checked})}/> 允許編輯</label>
                <label className="check-label"><input type="checkbox" checked={pageDraft.allowDelete} onChange={e=>setPageDraft({...pageDraft,allowDelete:e.target.checked})}/> 允許刪除</label>
              </div>
              <div className="check-group wide"><span>表格欄位（卡片版型則決定顯示哪些自訂欄位；未勾選任何欄位時自動顯示預設欄位與全部自訂欄位）</span>
                {Object.entries(builtinColumns).map(([key,label])=><label key={key} className="check-label"><input type="checkbox" checked={pageDraft.columns.includes(key)} onChange={e=>setPageDraft({...pageDraft,columns:e.target.checked?[...pageDraft.columns,key]:pageDraft.columns.filter(c=>c!==key)})}/> {label}</label>)}
                {configFields.map(f=><label key={f.id} className="check-label"><input type="checkbox" checked={pageDraft.columns.includes(f.field_key)} onChange={e=>setPageDraft({...pageDraft,columns:e.target.checked?[...pageDraft.columns,f.field_key]:pageDraft.columns.filter(c=>c!==f.field_key)})}/> {f.label}（{f.field_key}）</label>)}
              </div>
            </div>
            <button className="primary" type="button" onClick={savePageConfig} disabled={busy}>儲存頁面版型</button>
          </div>}
          {configModule&&<div className="panel config-panel"><h2>角色權限：{configModule.title}</h2><p className="muted">處長／經理永遠全權（資料庫強制），下表調整業務／SDR；業務與 SDR 僅能修改／刪除自己部門的內容。</p>
            <div className="table-wrap"><table><thead><tr><th>角色</th><th>讀取</th><th>新增</th><th>編輯</th><th>刪除</th></tr></thead><tbody>
              {allRoles.map(role=>{const row=rolePermissions.find(p=>p.module===configModule.module_key&&p.role===role);const locked=role==="director"||role==="manager";return <tr key={role}><td>{roleLabels[role]}{locked&&<span className="muted">（全權）</span>}</td>{(["can_read","can_create","can_update","can_delete"] as const).map(field=><td key={field}><input type="checkbox" disabled={locked} checked={locked?true:(row?.[field]??false)} onChange={e=>updatePermission(role,field,e.target.checked)}/></td>)}</tr>;})}
            </tbody></table></div>
          </div>}
        </div>

        <div className="section"><div className="section-title"><div><h2>自訂欄位管理</h2><p className="muted">欄位會自動套用於「{configModule?.title??""}」的新增／編輯表單，值儲存在每筆內容的 custom_data。</p></div></div>
          <form className="form-grid" onSubmit={saveCustomField}>
            <label>欄位名稱<Req/><input value={fieldLabel} onChange={e=>setFieldLabel(e.target.value)} required placeholder="例如：客戶姓名"/></label>
            <label>欄位代碼<Req/><input value={fieldKey} onChange={e=>setFieldKey(e.target.value)} required placeholder="例如：customer_name"/></label>
            <label>欄位類型<Req/><select value={fieldType} onChange={e=>setFieldType(e.target.value as CustomField["field_type"])}><option value="text">文字</option><option value="textarea">多行文字</option><option value="number">數字</option><option value="date">日期</option><option value="select">下拉選項</option><option value="checkbox">勾選</option><option value="url">網址</option></select></label>
            {fieldType==="select"&&<label className="wide">選項（每行一個）<Req/><textarea required rows={4} value={fieldOptions} onChange={e=>setFieldOptions(e.target.value)}/></label>}
            <label className="check-label"><input type="checkbox" checked={fieldRequired} onChange={e=>setFieldRequired(e.target.checked)}/> 必填</label>
            <button className="primary" type="submit" disabled={busy||!fieldLabel.trim()||!fieldKey.trim()}>{editingFieldId?"儲存欄位修改":"新增欄位"}</button>
            {editingFieldId&&<button type="button" className="ghost" onClick={()=>{setEditingFieldId(null);setFieldLabel("");setFieldKey("");setFieldOptions("");setFieldRequired(false);setFieldType("text");}}>取消編輯</button>}
          </form>
          <div className="table-wrap"><table><thead><tr><th>欄位名稱</th><th>代碼</th><th>類型</th><th>必填</th><th>排序</th><th>啟用</th><th>管理</th></tr></thead><tbody>
            {configFields.map(f=><tr key={f.id}><td>{f.label}</td><td>{f.field_key}</td><td>{f.field_type}</td><td><input type="checkbox" checked={f.is_required} onChange={e=>updateCustomField(f.id,{is_required:e.target.checked})}/></td><td><input type="number" value={f.sort_order} onChange={e=>setCustomFields(prev=>prev.map(x=>x.id===f.id?{...x,sort_order:Number(e.target.value)}:x))} onBlur={e=>updateCustomField(f.id,{sort_order:Number(e.target.value)})}/></td><td><input type="checkbox" checked={f.is_enabled} onChange={e=>updateCustomField(f.id,{is_enabled:e.target.checked})}/></td><td><div className="row-actions"><button type="button" onClick={()=>{setEditingFieldId(f.id);setFieldLabel(f.label);setFieldKey(f.field_key);setFieldType(f.field_type);setFieldOptions((f.options??[]).join("\n"));setFieldRequired(f.is_required);}}>編輯</button><button type="button" className="danger-text" onClick={()=>deleteCustomField(f)}>刪除</button></div></td></tr>)}
          </tbody></table>{configFields.length===0&&<p className="muted">目前模組尚無自訂欄位。</p>}</div>
        </div>

        <div className="section"><div className="section-title"><div><h2>功能模組清單</h2><p className="muted">可改名、改圖示、調整說明與排序、啟用／停用；停用後左側選單與內容頁一併隱藏。自己新增的區域可以真的刪除（會連內容一起刪、無法復原）；系統內建區域不能刪除，只能停用。</p></div></div>
          <div className="table-wrap"><table><thead><tr><th>名稱</th><th>模組代碼</th><th>圖示</th><th>說明</th><th>版型</th><th>排序</th><th>啟用</th><th>刪除</th></tr></thead><tbody>
            {systemModules.map(m=><tr key={m.id}><td><input value={m.title} onChange={e=>setSystemModules(prev=>prev.map(x=>x.id===m.id?{...x,title:e.target.value}:x))} onBlur={e=>updateModule(m.id,{title:e.target.value})}/></td><td><small className="muted">{m.module_key}</small></td><td><IconPicker compact value={m.icon} onChange={name=>updateModule(m.id,{icon:name})}/></td><td><input value={m.description} onChange={e=>setSystemModules(prev=>prev.map(x=>x.id===m.id?{...x,description:e.target.value}:x))} onBlur={e=>updateModule(m.id,{description:e.target.value})}/></td><td>{normalizePageConfig(m.page_config).layout}</td><td><input type="number" value={m.sort_order} onChange={e=>setSystemModules(prev=>prev.map(x=>x.id===m.id?{...x,sort_order:Number(e.target.value)}:x))} onBlur={e=>updateModule(m.id,{sort_order:Number(e.target.value)})}/></td><td><input type="checkbox" checked={m.is_enabled} onChange={e=>updateModule(m.id,{is_enabled:e.target.checked})}/></td><td>{(m.is_system||coreModuleKeys.includes(m.module_key))?<span className="muted">系統內建，不能刪除，只能停用</span>:<button type="button" className="danger-text" onClick={()=>openDeleteModule(m)}>刪除</button>}</td></tr>)}
          </tbody></table></div>
        </div>
        </>}
 {tab==="settings"&&<><div className="page-heading"><div><p className="eyebrow">PREFERENCES</p><h1>個人設定</h1><p className="muted">設定只會套用於目前帳號。</p></div></div><div className="settings-grid"><div className="panel"><h2>顯示主題</h2><p className="muted">選擇工作中心的顯示方式。</p><div className="choice-row"><button className={!dark?"choice selected":"choice"} onClick={()=>{setDark(false);savePreferences({theme:"light"});}}><Sun/> 白底主題</button><button className={dark?"choice selected":"choice"} onClick={()=>{setDark(true);savePreferences({theme:"dark"});}}><Moon/> 黑底主題</button></div></div><div className="panel"><h2>全域字體大小</h2><p className="muted">調整 html 根字級，全站文字等比例縮放。</p><input type="range" min="0.8" max="1.4" step="0.05" value={fontScale} onChange={e=>setFontScale(Number(e.target.value))} onMouseUp={()=>savePreferences({font_scale:fontScale})} onTouchEnd={()=>savePreferences({font_scale:fontScale})} onBlur={()=>savePreferences({font_scale:fontScale})}/><strong>{Math.round(fontScale*100)}%</strong></div><div className="panel"><h2>資訊卡片密度</h2><p className="muted">設定卡片排列密度。</p><select value={grid} onChange={e=>{setGrid(e.target.value);savePreferences({card_grid:e.target.value});}}>{["2x2","3x3","4x4","5x5"].map(v=><option key={v}>{v}</option>)}</select></div><div className="panel"><h2>帳號資訊</h2><p>{profile.chinese_name}({profile.english_name})</p><p className="muted">登入帳號：{profile.username}</p><span className="status active">帳號啟用中</span></div>{isManager&&<div className="panel"><h2>附件儲存空間</h2><p className="muted">建立私有附件空間；允許圖片、PDF、Office 文件與文字檔，單檔上限 10 MB。不允許 MP3／MP4。</p><button className="primary" onClick={setupAttachmentStorage} disabled={storageSetupBusy}>{storageSetupBusy?"設定中…":"初始化附件儲存空間"}</button></div>}</div></>}
        {!activeModule&&!builtinRoutes[tab]&&<div className="empty"><CircleHelp size={26}/><strong>此選單尚未連結功能</strong><span>請主管至系統控制台的「選單管理」將此項目連結到模組或內建頁面，或在其下新增子項目。</span></div>}
        {!isManager&&["supervisor","accounts","audit","system"].includes(tab)&&<div className="empty"><Shield size={26}/><strong>此頁面僅限處長與經理</strong><span>如需存取請聯絡主管調整選單可見角色與權限。</span></div>}
      </div>
    </main>
    {showForm&&activeModule&&<div className="modal-backdrop"><form className="modal" onSubmit={saveContent}><div className="modal-head"><h2>{editing?"編輯內容":"新增內容"}</h2><button type="button" className="icon-btn" onClick={()=>setShowForm(false)}><X/></button></div><label>標題<Req/><input name="title" required defaultValue={editing?.title}/></label><label>部門<Req/><select name="department_id" defaultValue={editing?.department_id??profile.department_id??"dept_1"}>{(isManager?Object.entries(deptLabels):Object.entries(deptLabels).filter(([v])=>v===profile.department_id)).map(([v,l])=><option value={v} key={v}>{l}</option>)}</select></label><label>摘要<input name="summary" defaultValue={editing?.summary??""}/></label>{(activeModule==="onboarding"||activePageConfig.layout==="steps")&&<><label>步驟代碼<input name="step_code" placeholder="例如：01、02、03" defaultValue={editing?.step_code??""}/></label><label>步驟排序<input name="sort_order" type="number" min="1" step="1" defaultValue={editing?.sort_order??1}/></label></>}{activeModule==="sop"&&<><label>版本號<input name="version" placeholder="例如：v1.0" defaultValue={editing?.version??""}/></label><label>生效日期<input name="effective_date" type="date" defaultValue={editing?.effective_date??""}/></label><label>適用階段<input name="stage" placeholder="例如：成交 30 天內／網訊工單" defaultValue={editing?.stage??""}/></label></>}<label>內容摘要／純文字<textarea name="content" rows={4} defaultValue={editing?.content??""}/></label><BlockEditor initialValue={editing?.blocks??[]}/>{activeFields.map(field=><label key={field.id}>{field.label}{field.is_required?<Req/>:null}{field.field_type==="textarea"?<textarea name={"custom_"+field.field_key} rows={3} required={field.is_required} defaultValue={String(editing?.custom_data?.[field.field_key]??"")}/>:field.field_type==="select"?<select name={"custom_"+field.field_key} required={field.is_required} defaultValue={String(editing?.custom_data?.[field.field_key]??"")}><option value="">請選擇</option>{field.options.map(option=><option key={option} value={option}>{option}</option>)}</select>:field.field_type==="checkbox"?<input name={"custom_"+field.field_key} type="checkbox" required={field.is_required} defaultChecked={Boolean(editing?.custom_data?.[field.field_key])}/>:<input name={"custom_"+field.field_key} type={field.field_type==="number"?"number":field.field_type==="date"?"date":field.field_type==="url"?"url":"text"} required={field.is_required} defaultValue={String(editing?.custom_data?.[field.field_key]??"")}/>}</label>)}<label>標籤（以逗號分隔）<input name="tags" defaultValue={editing?.tags?.join(", ")}/></label><label>附件（圖片／PDF／Office／文字，單檔上限 10 MB）<input name="attachments" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"/></label><label>連結網址（Google 試算表／表單／外部參考）<input name="reference_url" type="url" placeholder="https://…" defaultValue={editing?.reference_url??""}/></label><label>分類／備註<input name="reference_note" placeholder="例如：業績表單、排班" defaultValue={editing?.reference_note??""}/></label>{activeModule==="announcement"&&<><label>開始日期<input name="start_date" type="date" defaultValue={editing?.start_date??""}/></label><label>結束日期<input name="end_date" type="date" defaultValue={editing?.end_date??""}/></label><label>會議日期（會議紀錄適用）<input name="meeting_date" type="date" defaultValue={editing?.meeting_date??""}/></label><label>決議摘要<textarea name="resolution_summary" rows={3} defaultValue={editing?.resolution_summary??""}/></label></>}<label>狀態<Req/><select name="status" defaultValue={editing?.status??"ongoing"}><option value="ongoing">進行中</option><option value="upcoming">尚未開始</option><option value="expired">已過期</option></select></label><label className="check-label"><input type="checkbox" name="is_pinned" defaultChecked={editing?.is_pinned}/> 置頂</label><div className="modal-actions"><button type="button" className="ghost" onClick={()=>setShowForm(false)}>取消</button><button className="primary" disabled={busy}>儲存</button></div></form></div>}
    {showSupervisorForm&&tab==="supervisor"&&<div className="modal-backdrop"><form className="modal" onSubmit={saveSupervisor}><div className="modal-head"><h2>{editing?"編輯主管公告":"新增主管公告"}</h2><button type="button" className="icon-btn" onClick={()=>setShowSupervisorForm(false)}><X/></button></div><label>標題<Req/><input name="title" required defaultValue={editing?.title}/></label><label>部門<Req/><select name="department_id" defaultValue={editing?.department_id??"dept_1"}>{Object.entries(deptLabels).map(([v,l])=><option value={v} key={v}>{l}</option>)}</select></label><label>公告內容<textarea name="content" rows={7} defaultValue={editing?.content??""}/></label><label>開始日期<input name="start_date" type="date" defaultValue={editing?.start_date??""}/></label><label>結束日期<input name="end_date" type="date" defaultValue={editing?.end_date??""}/></label><label>標籤（以逗號分隔）<input name="tags" defaultValue={editing?.tags?.join(", ")}/></label><label>附件（圖片／PDF／Office／文字，單檔上限 10 MB）<input name="attachments" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"/></label><div className="modal-actions"><button type="button" className="ghost" onClick={()=>setShowSupervisorForm(false)}>取消</button><button className="primary" disabled={busy}>儲存</button></div></form></div>}
    {deleteModuleTarget&&<div className="modal-backdrop"><div className="modal"><div className="modal-head"><h2>真的刪除「{deleteModuleTarget.module.title}」？</h2><button type="button" className="icon-btn" onClick={()=>setDeleteModuleTarget(null)}><X/></button></div><p className="muted">這是永久刪除，刪了就救不回來。會一併刪除：裡面 {deleteModuleTarget.contentCount} 筆內容、{deleteModuleTarget.fieldCount} 個自訂欄位、這個區域的權限設定、左邊 {deleteModuleTarget.menuCount} 個入口{deleteModuleTarget.childMenuCount?`和它底下 ${deleteModuleTarget.childMenuCount} 個支線入口`:""}。刪除紀錄會留在「操作紀錄」裡。如果只是暫時不想看到，取消後改用停用就好。</p><label>請輸入區域名稱「{deleteModuleTarget.module.title}」確認刪除<Req/><input value={deleteModuleConfirmName} onChange={e=>setDeleteModuleConfirmName(e.target.value)} placeholder={deleteModuleTarget.module.title}/></label><div className="modal-actions"><button type="button" className="ghost" onClick={()=>setDeleteModuleTarget(null)}>取消</button><button type="button" className="primary danger-btn" disabled={busy||deleteModuleConfirmName.trim()!==deleteModuleTarget.module.title} onClick={confirmDeleteModule}>永久刪除</button></div></div></div>}
    {accountForm&&<div className="modal-backdrop"><form className="modal" onSubmit={createAccount}><div className="modal-head"><h2>建立同仁帳號</h2><button type="button" className="icon-btn" onClick={()=>setAccountForm(false)}><X/></button></div><label>登入帳號（英文字母與數字）<Req/><input name="username" pattern="[A-Za-z0-9]+" autoComplete="off" required/></label><label>初始密碼（至少 6 碼）<Req/><input name="password" type="password" minLength={6} required/></label><label>中文姓名<Req/><input name="chinese_name" required/></label><label>英文姓名<Req/><input name="english_name" required/></label><label>職務<Req/><select name="role"><option value="business">業務</option><option value="sdr">SDR</option><option value="manager">經理</option><option value="director">處長</option></select></label><label>部門<Req/><select name="department_id"><option value="dept_1">業務一部</option><option value="dept_2">業務二部</option><option value="dept_6">業務六部</option></select></label><p className="muted tiny">處長帳號會自動設定為不隸屬單一部門。</p><div className="modal-actions"><button type="button" className="ghost" onClick={()=>setAccountForm(false)}>取消</button><button className="primary" disabled={busy}>建立帳號</button></div></form></div>}
    {editingAccount&&<div className="modal-backdrop"><form className="modal" onSubmit={submitEditAccount}><div className="modal-head"><h2>編輯帳號</h2><button type="button" className="icon-btn" onClick={()=>setEditingAccount(null)}><X/></button></div><label>登入帳號（英文字母與數字）<Req/><input name="username" pattern="[A-Za-z0-9]+" defaultValue={editingAccount.username} required/></label><label>中文姓名<Req/><input name="chinese_name" defaultValue={editingAccount.chinese_name} required/></label><label>英文姓名<Req/><input name="english_name" defaultValue={editingAccount.english_name} required/></label><label>職務<Req/><select name="role" defaultValue={editingAccount.role}><option value="business">業務</option><option value="sdr">SDR</option><option value="manager">經理</option><option value="director">處長</option></select></label><label>部門<Req/><select name="department_id" defaultValue={editingAccount.department_id??"dept_1"}><option value="dept_1">業務一部</option><option value="dept_2">業務二部</option><option value="dept_6">業務六部</option></select></label><p className="muted tiny">處長帳號會自動設定為不隸屬單一部門。</p><div className="modal-actions"><button type="button" className="ghost" onClick={()=>setEditingAccount(null)}>取消</button><button className="primary" disabled={busy}>儲存</button></div></form></div>}
    {resetAccount&&<div className="modal-backdrop"><form className="modal" onSubmit={submitResetPassword}><div className="modal-head"><h2>重設密碼</h2><button type="button" className="icon-btn" onClick={()=>setResetAccount(null)}><X/></button></div><p className="muted">{resetAccount.chinese_name}({resetAccount.english_name})</p><label>新密碼（至少 6 碼）<Req/><input name="password" type="password" minLength={6} autoComplete="new-password" required/></label><div className="modal-actions"><button type="button" className="ghost" onClick={()=>setResetAccount(null)}>取消</button><button className="primary" disabled={busy}>重設密碼</button></div></form></div>}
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

function OnboardingView({items,canEdit,canDelete,onEdit,onDelete,bookmarkedIds,onToggleBookmark,onOpenAttachment,fieldLabels={}}:{items:Content[];canEdit:(item:Content)=>boolean;canDelete:(item:Content)=>boolean;onEdit:(item:Content)=>void;onDelete:(item:Content)=>void;bookmarkedIds:string[];onToggleBookmark:(item:Content)=>void;onOpenAttachment:(file:Attachment)=>void;fieldLabels?:Record<string,string>}){
  const ordered=[...items].sort((a,b)=>(a.sort_order??0)-(b.sort_order??0));
  const [selectedId,setSelectedId]=useState<string|null>(ordered[0]?.id??null);
  useEffect(()=>{if(!ordered.some(item=>item.id===selectedId))setSelectedId(ordered[0]?.id??null);},[items,selectedId]);
  const selected=ordered.find(item=>item.id===selectedId)??ordered[0];
  if(!selected)return <div className="empty"><BookOpen size={26}/><strong>尚無步驟內容</strong><span>新增第一個步驟後，這裡就會顯示內容。</span></div>;
  return <div className="onboarding-layout"><aside className="step-nav"><div className="step-nav-title">教學步驟 <span>{ordered.length} 個</span></div>{ordered.map((item,index)=><button key={item.id} className={selected.id===item.id?"step-nav-item active":"step-nav-item"} onClick={()=>setSelectedId(item.id)}><span className="step-number">{String(index+1).padStart(2,"0")}</span><span>{item.title}</span></button>)}</aside><article className="step-detail"><div className="content-meta"><span className="dept-tag">{deptLabels[selected.department_id]}</span><span className={selected.status==="ongoing"?"status active":"status"}>{selected.status==="ongoing"?"進行中":selected.status==="upcoming"?"尚未開始":"已過期"}</span><span className="muted">步驟 {String(ordered.indexOf(selected)+1).padStart(2,"0")}／{ordered.length}</span></div><h2>{selected.title}</h2>{selected.summary&&<p className="summary">{selected.summary}</p>}{selected.content&&<p className="content-preview">{selected.content}</p>}{selected.custom_data&&Object.keys(selected.custom_data).length>0&&<div className="custom-data-preview">{Object.entries(selected.custom_data).map(([key,value])=><p key={key}><strong>{fieldLabels[`${selected.module}:${key}`]??key}：</strong>{formatCustomValue(value)}</p>)}</div>}{selected.blocks?.map(block=><section className={"block-preview-item "+block.type} key={block.id}>{block.title&&<strong>{block.title}</strong>}<p>{block.content}</p></section>)}{(selected.attachments??[]).map(file=><AttachmentItem key={file.path} file={file} onOpen={onOpenAttachment}/>)}<div className="tag-row">{(selected.tags??[]).map(tag=><span key={tag}>#{tag}</span>)}</div><div className="step-detail-actions"><button className="bookmark-action" onClick={()=>onToggleBookmark(selected)}><Bookmark size={14} fill={bookmarkedIds.includes(selected.id)?"currentColor":"none"}/>{bookmarkedIds.includes(selected.id)?"已收藏":"加入收藏"}</button>{canEdit(selected)&&<button onClick={()=>onEdit(selected)}>編輯步驟</button>}{canDelete(selected)&&<button className="danger-text" onClick={()=>onDelete(selected)}>刪除步驟</button>}</div><div className="step-pagination"><button className="ghost" disabled={ordered.indexOf(selected)===0} onClick={()=>setSelectedId(ordered[Math.max(0,ordered.indexOf(selected)-1)].id)}>上一步</button><button className="primary" disabled={ordered.indexOf(selected)===ordered.length-1} onClick={()=>setSelectedId(ordered[Math.min(ordered.length-1,ordered.indexOf(selected)+1)].id)}>下一步</button></div></article></div>;
}

function BlockEditor({initialValue}:{initialValue:ContentBlock[]}){
  const [blocks,setBlocks]=useState<ContentBlock[]>(initialValue);
  function update(index:number,patch:Partial<ContentBlock>){setBlocks(prev=>prev.map((block,i)=>i===index?{...block,...patch}:block));}
  function move(index:number,direction:number){setBlocks(prev=>{const next=[...prev];const target=index+direction;if(target<0||target>=next.length)return prev;[next[index],next[target]]=[next[target],next[index]];return next;});}
  return <section className="block-editor"><div className="block-editor-head"><strong>內容積木</strong><button type="button" className="ghost" onClick={()=>setBlocks(prev=>[...prev,{id:crypto.randomUUID(),type:"text",title:"",content:""}])}>＋ 新增積木</button></div><input type="hidden" name="blocks" value={JSON.stringify(blocks)}/>{blocks.length===0&&<p className="muted">尚未新增積木，可依序加入標題、文字、提醒或條列內容。</p>}{blocks.map((block,index)=><div className="block-editor-item" key={block.id}><div className="block-editor-tools"><select value={block.type} onChange={e=>update(index,{type:e.target.value as ContentBlock["type"]})}><option value="heading">標題</option><option value="text">文字</option><option value="callout">重點提醒</option><option value="list">條列內容</option></select><button type="button" className="ghost" onClick={()=>move(index,-1)} disabled={index===0}>↑</button><button type="button" className="ghost" onClick={()=>move(index,1)} disabled={index===blocks.length-1}>↓</button><button type="button" className="danger-text" onClick={()=>setBlocks(prev=>prev.filter((_,i)=>i!==index))}>移除</button></div><input value={block.title} onChange={e=>update(index,{title:e.target.value})} placeholder="積木標題（可留白）"/><textarea rows={block.type==="list"?5:3} value={block.content} onChange={e=>update(index,{content:e.target.value})} placeholder={block.type==="list"?"每一行會成為一個條列項目":"輸入這個積木的內容"}/></div>)}</section>;
}

function ContentList({items,canEdit,canDelete,onEdit,onDelete,bookmarkedIds,onToggleBookmark,onOpenAttachment,fieldLabels={},customKeys=null}:{items:Content[];canEdit:(item:Content)=>boolean;canDelete:(item:Content)=>boolean;customKeys?:string[]|null;onEdit:(item:Content)=>void;onDelete:(item:Content)=>void;bookmarkedIds:string[];onToggleBookmark:(item:Content)=>void;onOpenAttachment:(file:Attachment)=>void;fieldLabels?:Record<string,string>}){
  if(!items.length)return <div className="empty"><CircleHelp size={26}/><strong>目前沒有內容</strong><span>新增內容後，這裡就會顯示資料。</span></div>;
  return <div className="content-grid">{items.map(item=><article className="content-card" key={item.id}><div className="content-meta"><span className="dept-tag">{deptLabels[item.department_id]??"主管區"}</span><span className={item.status==="ongoing"?"status active":"status"}>{item.status==="ongoing"?"進行中":item.status==="upcoming"?"尚未開始":"已過期"}</span>{item.is_pinned&&<span className="pinned">置頂</span>}</div><h3>{item.title}</h3>{item.reference_url&&<p><a className="reference-link" href={item.reference_url} target="_blank" rel="noreferrer">{item.module==="links"?"開啟連結（新分頁）":"開啟外部參考資料"}</a></p>}{item.reference_note&&<p className="muted">{item.reference_note}</p>}{item.summary&&<p className="summary">{item.summary}</p>}{item.meeting_date&&<p className="muted">會議日期：{item.meeting_date}</p>}{(item.start_date||item.end_date)&&<p className="muted">公告期間：{item.start_date??"未設定"} ～ {item.end_date??"未設定"}</p>}{item.resolution_summary&&<p className="summary">決議摘要：{item.resolution_summary}</p>}<p className="content-preview">{item.content}</p>{item.custom_data&&Object.keys(item.custom_data).filter(key=>!customKeys||customKeys.includes(key)).length>0&&<div className="custom-data-preview">{Object.entries(item.custom_data).filter(([key])=>!customKeys||customKeys.includes(key)).map(([key,value])=><p key={key}><strong>{fieldLabels[`${item.module}:${key}`]??key}：</strong>{formatCustomValue(value)}</p>)}</div>}{item.blocks&&item.blocks.length>0&&<div className="block-preview">{item.blocks.map(block=><div className={"block-preview-item "+block.type} key={block.id}>{block.title&&<strong>{block.title}</strong>}<p>{block.content}</p></div>)}</div>}<div className="tag-row">{(item.attachments??[]).map(file=><AttachmentItem key={file.path} file={file} onOpen={onOpenAttachment}/>)}{item.module!=="supervisor"&&<button className="bookmark-action" onClick={()=>onToggleBookmark(item)} title={bookmarkedIds.includes(item.id)?"取消收藏":"加入收藏"}><Bookmark size={14} fill={bookmarkedIds.includes(item.id)?"currentColor":"none"}/>{bookmarkedIds.includes(item.id)?"已收藏":"收藏"}</button>}{item.step_code&&<span>步驟 {item.step_code}</span>}{item.version&&<span>{item.version}</span>}{item.stage&&<span>{item.stage}</span>}{item.effective_date&&<span>生效：{item.effective_date}</span>}{(item.tags??[]).map(t=><span key={t}>#{t}</span>)}</div>{(canEdit(item)||canDelete(item))&&<div className="card-actions">{canEdit(item)&&<button onClick={()=>onEdit(item)}>編輯</button>}{canDelete(item)&&<button className="danger-text" onClick={()=>onDelete(item)}>刪除</button>}</div>}</article>)}</div>;
}


function ContentTable({items,columns,fields,canEdit,canDelete,onEdit,onDelete,bookmarkedIds,onToggleBookmark}:{items:Content[];columns:string[];fields:CustomField[];canEdit:(item:Content)=>boolean;canDelete:(item:Content)=>boolean;onEdit:(item:Content)=>void;onDelete:(item:Content)=>void;bookmarkedIds:string[];onToggleBookmark:(item:Content)=>void}){
  const fieldByKey=new Map(fields.map(f=>[f.field_key,f]));
  const effectiveColumns=columns.length?columns:["title","status","department","updated_at",...fields.map(f=>f.field_key)];
  const headerFor=(column:string)=>builtinColumns[column]??fieldByKey.get(column)?.label??column;
  const cellFor=(item:Content,column:string)=>{
    if(column==="title")return <><strong>{item.title}</strong>{item.is_pinned&&<span className="pinned">置頂</span>}{item.reference_url&&<> <a className="reference-link" href={item.reference_url} target="_blank" rel="noreferrer">開啟連結</a></>}</>;
    if(column==="status")return <span className={item.status==="ongoing"?"status active":"status"}>{statusLabel(item.status)}</span>;
    if(column==="department")return deptLabels[item.department_id]??item.department_id;
    if(column==="updated_at")return new Date(item.updated_at).toLocaleString("zh-TW");
    if(column==="summary")return item.summary??"—";
    if(column==="tags")return (item.tags??[]).map(t=>"#"+t).join(" ")||"—";
    const value=item.custom_data?.[column];
    const field=fieldByKey.get(column);
    if(field?.field_type==="url"&&typeof value==="string"&&value)return <a className="reference-link" href={value} target="_blank" rel="noreferrer">{value}</a>;
    return formatCustomValue(value);
  };
  if(!items.length)return <div className="empty"><CircleHelp size={26}/><strong>目前沒有內容</strong><span>新增內容後，這裡就會以表格顯示資料。</span></div>;
  return <div className="table-wrap"><table><thead><tr>{effectiveColumns.map(column=><th key={column}>{headerFor(column)}</th>)}<th>收藏</th><th>管理</th></tr></thead><tbody>
    {items.map(item=><tr key={item.id}>{effectiveColumns.map(column=><td key={column}>{cellFor(item,column)}</td>)}
      <td><button className="bookmark-action" onClick={()=>onToggleBookmark(item)} title={bookmarkedIds.includes(item.id)?"取消收藏":"加入收藏"}><Bookmark size={14} fill={bookmarkedIds.includes(item.id)?"currentColor":"none"}/>{bookmarkedIds.includes(item.id)?"已收藏":"收藏"}</button></td>
      <td><div className="row-actions">{canEdit(item)&&<button onClick={()=>onEdit(item)}>編輯</button>}{canDelete(item)&&<button className="danger-text" onClick={()=>onDelete(item)}>刪除</button>}{!canEdit(item)&&!canDelete(item)&&<span className="muted">—</span>}</div></td>
    </tr>)}
  </tbody></table></div>;
}
