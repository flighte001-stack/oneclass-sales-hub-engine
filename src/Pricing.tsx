import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase";

// 報價試算：移植自使用者 OneClass.html（2026Q1）。價格/優惠/業權上限存雲端 pricing_settings，
// 只有處長/經理能改（RLS 把關），業務/SDR 只能試算。原前端密碼鎖已移除。
export type Promo = { id: string; name: string; startDate: string; endDate: string; amount: number; target: "both" | "new" | "renew"; grades: string[]; classes: number[]; enabled: boolean; reminder?: boolean; reminderText?: string };
export type Plan = { id: string; classes: number; label: string; subLabel: string; listPrice: number; basePrice: number; auth: number; term: string; newInst: number[]; renewInst: number[]; renewOnly?: boolean };
export type GradeInfo = { name: string; shortName: string; plans: Plan[] };
export type PricingSettings = { priceBook: Record<string, GradeInfo>; promos: Promo[]; authMax: { new: number; renew: number } };

export const ALL_GRADES = ["elem25", "jh25", "jh50"];
export const ALL_CLASSES = [8, 24, 48, 96, 144, 192, 240, 360];
const GRADE_SHORT: Record<string, string> = { elem25: "國小", jh25: "國中25分", jh50: "國中50分" };

export const DEFAULT_PRICE_BOOK: Record<string, GradeInfo> = {
  elem25: { name: "國小（25 分鐘／堂）", shortName: "國小", plans: [
    { id: "e8", classes: 8, label: "8 堂", subLabel: "特殊專案", listPrice: 6400, basePrice: 4800, auth: 0, term: "2 個月", newInst: [1], renewInst: [1] },
    { id: "e24", classes: 24, label: "24 堂", subLabel: "特殊專案", listPrice: 19200, basePrice: 14400, auth: 0, term: "3 個月", newInst: [1, 3], renewInst: [1, 3] },
    { id: "e48", classes: 48, label: "48 堂", subLabel: "", listPrice: 38400, basePrice: 28800, auth: 600, term: "6 個月", newInst: [1, 3, 6], renewInst: [1, 3, 6] },
    { id: "e96", classes: 96, label: "96 堂", subLabel: "12個月版", listPrice: 76800, basePrice: 57600, auth: 1440, term: "12 個月", newInst: [1, 3, 6, 12], renewInst: [1, 3, 6, 12] },
    { id: "e96r", classes: 96, label: "96 堂", subLabel: "24個月版", listPrice: 76800, basePrice: 57600, auth: 1440, term: "24 個月", newInst: [1, 3, 6, 12], renewInst: [1, 3, 6, 12, 24], renewOnly: true },
    { id: "e144", classes: 144, label: "144 堂", subLabel: "", listPrice: 115200, basePrice: 86400, auth: 2160, term: "24 個月", newInst: [1, 3, 6, 12, 18, 24], renewInst: [1, 3, 6, 12, 18, 24] },
    { id: "e192", classes: 192, label: "192 堂", subLabel: "", listPrice: 153600, basePrice: 115200, auth: 3600, term: "24 個月", newInst: [1, 3, 6, 12, 24], renewInst: [1, 3, 6, 12, 24] },
    { id: "e240", classes: 240, label: "240 堂", subLabel: "", listPrice: 192000, basePrice: 144000, auth: 5040, term: "24 個月", newInst: [1, 3, 6, 12, 24], renewInst: [1, 3, 6, 12, 24] },
    { id: "e360", classes: 360, label: "360 堂", subLabel: "", listPrice: 288000, basePrice: 216000, auth: 9360, term: "36 個月", newInst: [1, 3, 6, 12, 18, 24, 36], renewInst: [1, 3, 6, 12, 18, 24, 36] },
  ] },
  jh25: { name: "國中（25 分鐘／堂）", shortName: "國中(25分)", plans: [
    { id: "j8", classes: 8, label: "8 堂", subLabel: "特殊專案", listPrice: 7200, basePrice: 5600, auth: 0, term: "2 個月", newInst: [1], renewInst: [1] },
    { id: "j24", classes: 24, label: "24 堂", subLabel: "特殊專案", listPrice: 21600, basePrice: 16800, auth: 0, term: "3 個月", newInst: [1, 3], renewInst: [1, 3] },
    { id: "j48", classes: 48, label: "48 堂", subLabel: "", listPrice: 43200, basePrice: 33600, auth: 600, term: "6 個月", newInst: [1, 3, 6], renewInst: [1, 3, 6] },
    { id: "j96", classes: 96, label: "96 堂", subLabel: "12個月版", listPrice: 86400, basePrice: 67200, auth: 1440, term: "12 個月", newInst: [1, 3, 6, 12], renewInst: [1, 3, 6, 12] },
    { id: "j96r", classes: 96, label: "96 堂", subLabel: "24個月版", listPrice: 86400, basePrice: 67200, auth: 1440, term: "24 個月", newInst: [1, 3, 6, 12], renewInst: [1, 3, 6, 12, 24], renewOnly: true },
    { id: "j144", classes: 144, label: "144 堂", subLabel: "", listPrice: 129600, basePrice: 100800, auth: 2160, term: "24 個月", newInst: [1, 3, 6, 12, 18, 24], renewInst: [1, 3, 6, 12, 18, 24] },
    { id: "j192", classes: 192, label: "192 堂", subLabel: "", listPrice: 172800, basePrice: 134400, auth: 3600, term: "24 個月", newInst: [1, 3, 6, 12, 24], renewInst: [1, 3, 6, 12, 24] },
    { id: "j240", classes: 240, label: "240 堂", subLabel: "", listPrice: 216000, basePrice: 168000, auth: 5040, term: "24 個月", newInst: [1, 3, 6, 12, 24], renewInst: [1, 3, 6, 12, 24] },
    { id: "j360", classes: 360, label: "360 堂", subLabel: "", listPrice: 324000, basePrice: 252000, auth: 9360, term: "36 個月", newInst: [1, 3, 6, 12, 18, 24, 36], renewInst: [1, 3, 6, 12, 18, 24, 36] },
  ] },
  jh50: { name: "國中（50 分鐘／堂）", shortName: "國中(50分)", plans: [
    { id: "k8", classes: 8, label: "8 堂", subLabel: "特殊專案", listPrice: 12000, basePrice: 10400, auth: 0, term: "2 個月", newInst: [1], renewInst: [1] },
    { id: "k24", classes: 24, label: "24 堂", subLabel: "特殊專案", listPrice: 36000, basePrice: 31200, auth: 0, term: "3 個月", newInst: [1, 3], renewInst: [1, 3] },
    { id: "k48", classes: 48, label: "48 堂", subLabel: "", listPrice: 72000, basePrice: 62400, auth: 600, term: "6 個月", newInst: [1, 3, 6], renewInst: [1, 3, 6] },
    { id: "k96", classes: 96, label: "96 堂", subLabel: "12個月版", listPrice: 144000, basePrice: 124800, auth: 1440, term: "12 個月", newInst: [1, 3, 6, 12], renewInst: [1, 3, 6, 12] },
    { id: "k96r", classes: 96, label: "96 堂", subLabel: "24個月版", listPrice: 144000, basePrice: 124800, auth: 1440, term: "24 個月", newInst: [1, 3, 6, 12], renewInst: [1, 3, 6, 12, 24], renewOnly: true },
    { id: "k144", classes: 144, label: "144 堂", subLabel: "", listPrice: 216000, basePrice: 187200, auth: 2160, term: "24 個月", newInst: [1, 3, 6, 12, 18, 24], renewInst: [1, 3, 6, 12, 18, 24] },
    { id: "k192", classes: 192, label: "192 堂", subLabel: "", listPrice: 288000, basePrice: 249600, auth: 3600, term: "24 個月", newInst: [1, 3, 6, 12, 24], renewInst: [1, 3, 6, 12, 24] },
    { id: "k240", classes: 240, label: "240 堂", subLabel: "", listPrice: 360000, basePrice: 312000, auth: 5040, term: "24 個月", newInst: [1, 3, 6, 12, 24], renewInst: [1, 3, 6, 12, 24] },
    { id: "k360", classes: 360, label: "360 堂", subLabel: "", listPrice: 540000, basePrice: 468000, auth: 9360, term: "36 個月", newInst: [1, 3, 6, 12, 18, 24, 36], renewInst: [1, 3, 6, 12, 18, 24, 36] },
  ] },
};

const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export function defaultPromos(): Promo[] {
  const now = new Date(); const y = now.getFullYear(); const m = String(now.getMonth() + 1).padStart(2, "0");
  const lm = new Date(y, now.getMonth() - 1, 1); const lmY = lm.getFullYear(); const lmM = String(lm.getMonth() + 1).padStart(2, "0");
  return [
    { id: "promo_newyear_1", name: "元旦優惠", startDate: `${y}-${m}-01`, endDate: `${y}-${m}-31`, amount: 2000, target: "both", grades: [...ALL_GRADES], classes: [240, 360], enabled: true },
    { id: "promo_active_1", name: "跨年早鳥加碼折抵", startDate: `${y}-${m}-01`, endDate: `${y}-${m}-28`, amount: 1500, target: "both", grades: [...ALL_GRADES], classes: [...ALL_CLASSES], enabled: true },
    { id: "promo_expired_1", name: "雙 11 快閃回饋（過期範例）", startDate: `${lmY}-${lmM}-01`, endDate: `${lmY}-${lmM}-15`, amount: 2000, target: "new", grades: [...ALL_GRADES], classes: [144, 192, 240, 360], enabled: true },
  ];
}
export const defaultSettings = (): PricingSettings => ({ priceBook: structuredClone(DEFAULT_PRICE_BOOK), promos: defaultPromos(), authMax: { new: 1, renew: 1 } });

export const fmt = (n: number) => "$" + Number(n).toLocaleString("zh-TW");
export const fmtUnit = (n: number) => "$" + Number(n).toLocaleString("zh-TW", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export function getDiscountRate(classes: number, inst: number) {
  if (classes >= 144) { if (inst === 1) return 0.93; if (inst === 3) return 0.95; if (inst === 6) return 0.97; }
  return 1;
}
export function promoStatus(p: Promo) {
  const t = todayStr();
  if (t < p.startDate) return { code: "upcoming", label: "尚未開始" };
  if (t > p.endDate) return { code: "expired", label: "已過期" };
  return { code: "active", label: "進行中" };
}
export function calculateQuote(plan: Plan, inst: number, authCount: number, promos: Promo[]) {
  const rate = getDiscountRate(plan.classes, inst);
  const afterRate = Math.round(plan.basePrice * rate);
  const rateDiscount = plan.basePrice - afterRate;
  const authDiscount = plan.auth > 0 ? plan.auth * authCount : 0;
  const promoDiscount = promos.reduce((s, p) => s + p.amount, 0);
  const finalTotal = Math.max(0, afterRate - authDiscount - promoDiscount);
  const base = Math.floor(finalTotal / inst); const rem = finalTotal - base * inst;
  const origBase = Math.floor(plan.basePrice / inst); const origRem = plan.basePrice - origBase * inst;
  return { rate, rateDiscount, authDiscount, promoDiscount, finalTotal, savedTotal: plan.basePrice - finalTotal,
    monthly: { base, rem, first: base + rem }, origMonthly: { base: origBase, rem: origRem, first: origBase + origRem },
    origUnit: plan.basePrice / plan.classes, finalUnit: finalTotal / plan.classes,
    monthlyLimit: Math.round((plan.classes / inst) * 10) / 10 };
}
function promoScope(p: Promo) {
  const g = p.grades?.length ? p.grades : ALL_GRADES; const c = p.classes?.length ? p.classes : ALL_CLASSES;
  if (g.length === ALL_GRADES.length && c.length === ALL_CLASSES.length) return "全部方案";
  return `${g.length === ALL_GRADES.length ? "全學制" : g.map(k => GRADE_SHORT[k] || k).join(" / ")} · ${c.length === ALL_CLASSES.length ? "全堂數" : [...c].sort((a, b) => a - b).join("/") + " 堂"}`;
}
const targetLabel = (t: string) => t === "new" ? "新約限定" : t === "renew" ? "續約限定" : "全合約";

export default function Pricing({ isManager, profileId, setNotice }: { isManager: boolean; profileId: string; setNotice: (s: string) => void }) {
  const [settings, setSettings] = useState<PricingSettings>(defaultSettings);
  const [loaded, setLoaded] = useState(false);
  const [mode, setMode] = useState<"front" | "admin">("front");
  const [contract, setContract] = useState<"new" | "renew">("new");
  const [grade, setGrade] = useState("elem25");
  const [planId, setPlanId] = useState("e144");
  const [installment, setInstallment] = useState(12);
  const [authCount, setAuthCount] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [pendingReminder, setPendingReminder] = useState<Promo | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("pricing_settings").select("settings").eq("id", 1).maybeSingle();
    if (error) { setNotice("報價設定讀取失敗：" + error.message); return; }
    if (data?.settings) {
      const s = data.settings as PricingSettings;
      setSettings({ priceBook: s.priceBook ?? structuredClone(DEFAULT_PRICE_BOOK), promos: s.promos ?? [], authMax: s.authMax ?? { new: 1, renew: 1 } });
    }
    setLoaded(true);
  }, [setNotice]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const ch = supabase.channel("pricing-settings").on("postgres_changes", { event: "*", schema: "public", table: "pricing_settings" }, () => load()).subscribe();
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    return () => { supabase.removeChannel(ch); window.removeEventListener("focus", onFocus); };
  }, [load]);

  const gradeInfo = settings.priceBook[grade] ?? DEFAULT_PRICE_BOOK.elem25;
  const visiblePlans = gradeInfo.plans.filter(p => contract === "renew" || !p.renewOnly);
  const plan = visiblePlans.find(p => p.id === planId) ?? visiblePlans.find(p => p.classes === 144) ?? visiblePlans[0];
  const allowedInst = contract === "renew" ? plan.renewInst : plan.newInst;
  const inst = allowedInst.includes(installment) ? installment : allowedInst[0];
  const maxAuth = settings.authMax[contract] || 1;
  const effAuthCount = plan.auth > 0 ? Math.min(authCount, maxAuth) : 0;

  const promoEval = settings.promos.map(p => {
    const ds = promoStatus(p);
    const matchTarget = p.target === "both" || p.target === contract;
    const matchGrade = (p.grades?.length ? p.grades : ALL_GRADES).includes(grade);
    const matchClass = (p.classes?.length ? p.classes : ALL_CLASSES).includes(plan.classes);
    const canUse = p.enabled && ds.code === "active" && matchTarget && matchGrade && matchClass;
    const reasons: string[] = [];
    if (!p.enabled) reasons.push("後台已停用");
    else if (ds.code !== "active") reasons.push(ds.label);
    else { if (!matchTarget) reasons.push(`僅限${p.target === "new" ? "新約" : "續約"}`); if (!matchGrade) reasons.push("學制不符"); if (!matchClass) reasons.push("堂數不符"); }
    return { p, ds, canUse, reasons };
  });
  const applied = promoEval.filter(x => x.canUse && selected.has(x.p.id)).map(x => x.p);
  const q = calculateQuote(plan, inst, effAuthCount, applied);
  const activePromos = settings.promos.filter(p => p.enabled && promoStatus(p).code === "active");

  const save = async (next: PricingSettings, msg: string) => {
    setBusy(true);
    const { error } = await supabase.from("pricing_settings").upsert({ id: 1, settings: next, updated_by: profileId, updated_at: new Date().toISOString() });
    setBusy(false);
    if (error) { setNotice("儲存失敗（只有處長／經理能改後台設定）：" + error.message); load(); return false; }
    setSettings(next); setNotice(msg); return true;
  };

  const togglePromo = (p: Promo, canUse: boolean) => {
    if (!canUse) return;
    if (selected.has(p.id)) { setSelected(prev => { const n = new Set(prev); n.delete(p.id); return n; }); return; }
    if (p.reminder && p.reminderText?.trim()) { setPendingReminder(p); return; }
    setSelected(prev => new Set(prev).add(p.id));
  };

  const quoteText = useMemo(() => [
    "【OneClass 課程報價單】",
    `・合約類型：${contract === "new" ? "新約" : "續約"}`,
    `・方案內容：${gradeInfo.name}｜${plan.label}${plan.subLabel ? `(${plan.subLabel})` : ""}`,
    `・合約期限：${plan.term}（每月排課上限 ${q.monthlyLimit} 堂）`,
    `・繳費方式：${inst === 1 ? "一次付清" : `分 ${inst} 期`}`,
    `・定價參考：${fmt(plan.listPrice)}`, "--------------------",
    `・原始總價：${fmt(plan.basePrice)}（單堂 ${fmtUnit(q.origUnit)}）`,
    q.rate < 1 ? `・期數優惠（${Math.round(q.rate * 100)}折）：-${fmt(q.rateDiscount)}` : null,
    q.authDiscount > 0 ? `・專屬折抵（業權 ${effAuthCount} 筆）：-${fmt(q.authDiscount)}` : null,
    ...applied.map(p => `・${p.name}：-${fmt(p.amount)}`), "--------------------",
    `✨ 優惠後總價：${fmt(q.finalTotal)}（共省下 ${fmt(q.savedTotal)}）`,
    `✨ 優惠後單價：${fmtUnit(q.finalUnit)}／堂`,
    inst === 1 ? `✨ 一次付清金額：${fmt(q.finalTotal)}` : q.monthly.rem > 0 ? `✨ 每期應繳：第 1 期 ${fmt(q.monthly.first)}，第 2～${inst} 期 ${fmt(q.monthly.base)}` : `✨ 每期應繳：${fmt(q.monthly.base)} × ${inst} 期`,
  ].filter(Boolean).join("\n"), [contract, gradeInfo, plan, inst, q, effAuthCount, applied]);

  return <div className="pricing">
    <div className="page-heading"><div><p className="eyebrow">PRICING</p><h1>課程報價與優惠試算系統</h1>
      <p className="muted">2026Q1 價目。價格與優惠設定存在雲端，主管改完全員立即同步；{isManager ? "你是主管，可以進後台修改設定。" : "同仁只能試算，後台設定只有處長／經理能改。"}</p></div>
      {isManager && <div className="pricing-mode"><button className={mode === "front" ? "primary" : "ghost"} onClick={() => setMode("front")}>試算</button><button className={mode === "admin" ? "primary" : "ghost"} onClick={() => setMode("admin")}>優惠設定中心（後台）</button></div>}
    </div>
    {!loaded ? <div className="empty"><strong>讀取雲端設定中…</strong></div> : mode === "admin" && isManager
      ? <PricingAdmin settings={settings} busy={busy} save={save} />
      : <>
        <div className="pricing-banner"><strong>今日日期：{todayStr()}</strong>
          {activePromos.length ? activePromos.map(p => <span key={p.id} className="pricing-tag">{p.name} <b>-{fmt(p.amount)}</b>（{p.target === "new" ? "新約" : p.target === "renew" ? "續約" : "全合約"}）</span>) : <span>目前無進行中的非常態活動優惠</span>}
        </div>
        <div className="pricing-layout">
          <div className="pricing-steps">
            <section className="pricing-card"><h2>1. 選擇合約類型</h2><div className="pricing-grid2">
              {(["new", "renew"] as const).map(v => <button key={v} className={`pricing-opt${contract === v ? " active" : ""}`} onClick={() => { setContract(v); if (v === "new" && plan.renewOnly) setPlanId(gradeInfo.plans.find(p => p.classes === 96 && !p.renewOnly)?.id ?? planId); }}>{v === "new" ? "新約" : "續約"}</button>)}
            </div></section>
            <section className="pricing-card"><h2>2. 選擇學制與單堂時長</h2><div className="pricing-grid3">
              {ALL_GRADES.map(g => <button key={g} className={`pricing-opt${grade === g ? " active" : ""}`} onClick={() => { setGrade(g); const plans = settings.priceBook[g].plans; const m = plans.find(p => p.classes === plan.classes && (contract === "renew" || !p.renewOnly)) || plans.find(p => p.classes === 144) || plans[0]; setPlanId(m.id); }}>{settings.priceBook[g].name}</button>)}
            </div></section>
            <section className="pricing-card"><h2>3. 選擇方案堂數</h2><div className="pricing-grid3">
              {visiblePlans.map(p => <button key={p.id} className={`pricing-opt${p.id === plan.id ? " active" : ""}`} onClick={() => setPlanId(p.id)}><strong>{p.label}</strong>{p.subLabel && <span>{p.subLabel}</span>}<span>{fmt(p.basePrice)}｜{p.term}</span></button>)}
            </div></section>
            <section className="pricing-card"><h2>4. 選擇分期期數</h2><div className="pricing-grid3">
              {allowedInst.map(i => { const r = getDiscountRate(plan.classes, i); return <button key={i} className={`pricing-opt${i === inst ? " active" : ""}`} onClick={() => setInstallment(i)}>{r < 1 && <span className="pricing-badge">{Math.round(r * 100)}折</span>}{i === 1 ? "一次付清" : `分 ${i} 期`}</button>; })}
            </div></section>
            <section className="pricing-card"><h2>5. 勾選要給予的優惠</h2>
              <div className="pricing-auth"><div><strong>業務權限折抵</strong><span className="pricing-tag">{plan.auth > 0 ? `${contract === "new" ? "新約" : "續約"}上限 ${maxAuth} 筆` : "本方案無業權"}</span>
                <p className="muted tiny">{plan.auth > 0 ? `單筆 ${fmt(plan.auth)}，主管開放最多可給 ${maxAuth} 筆（${maxAuth} 倍）` : "8堂／24堂為特殊專案，無業務權限折抵"}</p></div>
                <strong>{plan.auth > 0 ? (q.authDiscount > 0 ? `-${fmt(q.authDiscount)}` : "$0") : "無業權"}</strong></div>
              {plan.auth > 0 && <div className="pricing-grid3">{Array.from({ length: maxAuth + 1 }, (_, i) => i).map(i => <button key={i} className={`pricing-opt${effAuthCount === i ? " active amber" : ""}`} onClick={() => setAuthCount(i)}>{i === 0 ? "不給" : `${i} 筆（${i}倍）`}<span>{i === 0 ? "$0" : `-${fmt(plan.auth * i)}`}</span></button>)}</div>}
              <h3>活動優惠（{promoEval.filter(x => x.canUse).length} 筆可用）</h3>
              {settings.promos.length === 0 ? <p className="muted">主管尚未新增任何活動優惠</p> : <div className="pricing-promos">{promoEval.map(({ p, canUse, reasons }) =>
                <label key={p.id} className={`pricing-promo${canUse ? "" : " disabled"}${canUse && selected.has(p.id) ? " checked" : ""}`}>
                  <input type="checkbox" disabled={!canUse} checked={canUse && selected.has(p.id)} onChange={() => togglePromo(p, canUse)} />
                  <span className="pricing-promo-main"><strong>{p.name}</strong>{p.reminder && <span className="pricing-tag pricing-reminder-tag">提醒優惠</span>}<span className="pricing-tag">{promoScope(p)}</span>
                    <small>{p.startDate} ~ {p.endDate}</small>{!canUse && <small className="pricing-reason">不可用：{reasons.join("、")}</small>}</span>
                  <strong className="pricing-off">-{fmt(p.amount)}</strong>
                </label>)}</div>}
            </section>
          </div>
          <aside className="pricing-result">
            <div className="pricing-tags"><span>{contract === "new" ? "新約" : "續約"}</span><span>{gradeInfo.name}</span><span>{inst === 1 ? "一次付清" : `分 ${inst} 期`}</span></div>
            <h2>{gradeInfo.shortName} {plan.label}{plan.subLabel ? `（${plan.subLabel}）` : ""}</h2>
            <p>定價參考 {fmt(plan.listPrice)}｜合約期限 {plan.term}｜每月上限 {q.monthlyLimit} 堂/月</p>
            <div className="pricing-save">{q.savedTotal > 0 ? `共省下 ${fmt(q.savedTotal)}` : "無套用折抵"}</div>
            <div className="pricing-zone orig">
              <h3>原始價格</h3>
              <div className="pricing-zone-row total"><span>原始總價</span><b>{fmt(plan.basePrice)}</b></div>
              <div className="pricing-zone-row"><span>原始每月費用{inst > 1 ? "（每期）" : ""}</span><b>{inst === 1 ? fmt(plan.basePrice) : fmt(q.origMonthly.base)}</b>
                <small>{inst === 1 ? "一次繳清" : q.origMonthly.rem > 0 ? `第 1 期 ${fmt(q.origMonthly.first)}，第 2~${inst} 期 ${fmt(q.origMonthly.base)}` : `共 ${inst} 期`}</small></div>
              <div className="pricing-zone-row"><span>原始單堂價格</span><b>{fmtUnit(q.origUnit)}</b></div>
            </div>
            <div className="pricing-zone final">
              <h3>優惠後價格</h3>
              <div className="pricing-zone-row total"><span>優惠後總價</span><b>{fmt(q.finalTotal)}</b></div>
              <div className="pricing-zone-row"><span>優惠後每月費用{inst > 1 ? "（每期）" : ""}</span><b>{inst === 1 ? fmt(q.finalTotal) : fmt(q.monthly.base)}</b>
                <small>{inst === 1 ? "一次繳清" : q.monthly.rem > 0 ? `第 1 期 ${fmt(q.monthly.first)}（含餘數 $${q.monthly.rem}），第 2~${inst} 期 ${fmt(q.monthly.base)}` : `共 ${inst} 期`}</small></div>
              <div className="pricing-zone-row"><span>優惠後單堂價格</span><b>{fmtUnit(q.finalUnit)}</b></div>
            </div>
            <div className="pricing-breakdown">
              <div><span>基準售價（不含優惠）</span><span>{fmt(plan.basePrice)}</span></div>
              {q.rate < 1 && <div className="green"><span>① 期數優惠（{Math.round(q.rate * 100)}折）</span><span>-{fmt(q.rateDiscount)}</span></div>}
              {q.authDiscount > 0 && <div className="amber"><span>② 業務權限（{effAuthCount} 筆 × {fmt(plan.auth)}）</span><span>-{fmt(q.authDiscount)}</span></div>}
              {applied.map(p => <div key={p.id} className="indigo"><span>③ {p.name}</span><span>-{fmt(p.amount)}</span></div>)}
              <div className="final"><span>優惠後總價</span><span>{fmt(q.finalTotal)}</span></div>
            </div>
            <button className="primary pricing-copy" onClick={async () => { try { await navigator.clipboard.writeText(quoteText); setNotice("已複製報價明細，可直接貼到 LINE！"); } catch { setNotice("複製失敗，請手動選取"); } }}>複製報價明細</button>
          </aside>
        </div>
        {pendingReminder && <div className="pricing-modal-backdrop" role="presentation" onClick={() => setPendingReminder(null)}>
          <div className="pricing-modal" role="alertdialog" aria-modal="true" aria-label="提醒優惠" onClick={e => e.stopPropagation()}>
            <h2>提醒優惠</h2>
            <p className="pricing-modal-promo">{pendingReminder.name}（-{fmt(pendingReminder.amount)}）</p>
            <p className="pricing-modal-text">{pendingReminder.reminderText}</p>
            <div className="pricing-actions">
              <button className="primary" autoFocus onClick={() => { setSelected(prev => new Set(prev).add(pendingReminder.id)); setPendingReminder(null); }}>確定</button>
              <button className="ghost" onClick={() => setPendingReminder(null)}>取消</button>
            </div>
          </div>
        </div>}
      </>}
  </div>;
}

function PricingAdmin({ settings, busy, save }: { settings: PricingSettings; busy: boolean; save: (s: PricingSettings, m: string) => Promise<boolean> }) {
  const [draft, setDraft] = useState<PricingSettings>(() => structuredClone(settings));
  const [editingId, setEditingId] = useState<string>("");
  const [form, setForm] = useState({ name: "", startDate: "", endDate: "", amount: "", target: "both" as Promo["target"], grades: [...ALL_GRADES], classes: [...ALL_CLASSES], reminder: false, reminderText: "" });
  const [error, setError] = useState("");
  useEffect(() => { setDraft(structuredClone(settings)); }, [settings]);

  const submitPromo = async () => {
    const amount = Number(form.amount);
    if (!form.name.trim()) return setError("請填寫優惠名稱！");
    if (!form.startDate || !form.endDate) return setError("請選擇完整的開始與結束日期！");
    if (form.endDate < form.startDate) return setError("結束日期不可早於開始日期！");
    if (!amount || amount <= 0) return setError("折抵金額必須大於 0！");
    if (!form.grades.length) return setError("請至少勾選 1 個適用學制！");
    if (!form.classes.length) return setError("請至少勾選 1 個適用堂數！");
    if (form.reminder && !form.reminderText.trim()) return setError("勾了「提醒優惠」，請填寫提醒內容！");
    setError("");
    const promos = editingId
      ? draft.promos.map(p => p.id === editingId ? { ...p, name: form.name.trim(), startDate: form.startDate, endDate: form.endDate, amount, target: form.target, grades: form.grades, classes: form.classes, reminder: form.reminder, reminderText: form.reminder ? form.reminderText.trim() : "" } : p)
      : [{ id: "promo_" + Date.now(), name: form.name.trim(), startDate: form.startDate, endDate: form.endDate, amount, target: form.target, grades: form.grades, classes: form.classes, enabled: true, reminder: form.reminder, reminderText: form.reminder ? form.reminderText.trim() : "" }, ...draft.promos];
    if (await save({ ...draft, promos }, editingId ? "已更新活動優惠，全員同步最新設定。" : "已新增活動優惠，全員同步最新設定。")) {
      setEditingId(""); setForm({ name: "", startDate: "", endDate: "", amount: "", target: "both", grades: [...ALL_GRADES], classes: [...ALL_CLASSES], reminder: false, reminderText: "" });
    }
  };
  const toggleIn = (list: string[], v: string) => list.includes(v) ? list.filter(x => x !== v) : [...list, v];
  const toggleClass = (list: number[], v: number) => list.includes(v) ? list.filter(x => x !== v) : [...list, v].sort((a, b) => a - b);

  return <div className="pricing-admin">
    <section className="pricing-card"><h2>業務權限上限</h2>
      <div className="pricing-grid2">
        {(["new", "renew"] as const).map(k => <label key={k}>{k === "new" ? "新約" : "續約"}業權上限（筆）
          <select value={draft.authMax[k]} onChange={e => setDraft({ ...draft, authMax: { ...draft.authMax, [k]: Number(e.target.value) } })}>{[1, 2, 3].map(n => <option key={n} value={n}>{n} 筆</option>)}</select></label>)}
      </div>
      <button className="primary" disabled={busy} onClick={() => save(draft, "業權上限已儲存，全員同步最新設定。")}>{busy ? "儲存中…" : "儲存業權上限"}</button>
    </section>
    <section className="pricing-card"><h2>{editingId ? "編輯活動優惠" : "新增活動優惠"}</h2>
      {error && <p className="pricing-error">⚠️ {error}</p>}
      <div className="pricing-form">
        <label>優惠名稱<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
        <label>折抵金額<input type="number" min="1" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} /></label>
        <label>開始日期<input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} /></label>
        <label>結束日期<input type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} /></label>
        <label>適用合約<select value={form.target} onChange={e => setForm({ ...form, target: e.target.value as Promo["target"] })}><option value="both">全合約</option><option value="new">新約限定</option><option value="renew">續約限定</option></select></label>
      </div>
      <div className="pricing-checks"><label><input type="checkbox" checked={form.reminder} onChange={e => setForm({ ...form, reminder: e.target.checked })} />提醒優惠</label></div>
      {form.reminder && <label className="pricing-reminder-input">提醒內容（同仁勾選此優惠時跳出，按確定才套用）
        <textarea rows={3} value={form.reminderText} onChange={e => setForm({ ...form, reminderText: e.target.value })} placeholder="例如：此優惠需確認家長符合資格，並完成指定流程後才可給予。" /></label>}
      <div className="pricing-checks"><strong>適用學制</strong>{ALL_GRADES.map(g => <label key={g}><input type="checkbox" checked={form.grades.includes(g)} onChange={() => setForm({ ...form, grades: toggleIn(form.grades, g) })} />{GRADE_SHORT[g]}</label>)}
        <button className="ghost" onClick={() => setForm({ ...form, grades: [...ALL_GRADES] })}>全選</button></div>
      <div className="pricing-checks"><strong>適用堂數</strong>{ALL_CLASSES.map(c => <label key={c}><input type="checkbox" checked={form.classes.includes(c)} onChange={() => setForm({ ...form, classes: toggleClass(form.classes, c) })} />{c} 堂</label>)}
        <button className="ghost" onClick={() => setForm({ ...form, classes: [...ALL_CLASSES] })}>全部</button>
        <button className="ghost" onClick={() => setForm({ ...form, classes: [240, 360] })}>240/360</button>
        <button className="ghost" onClick={() => setForm({ ...form, classes: ALL_CLASSES.filter(c => c >= 144) })}>144 以上</button>
        <button className="ghost" onClick={() => setForm({ ...form, classes: [] })}>清除</button></div>
      <div className="pricing-actions"><button className="primary" disabled={busy} onClick={submitPromo}>{busy ? "儲存中…" : editingId ? "更新" : "儲存"}</button>
        {editingId && <button className="ghost" onClick={() => { setEditingId(""); setForm({ name: "", startDate: "", endDate: "", amount: "", target: "both", grades: [...ALL_GRADES], classes: [...ALL_CLASSES], reminder: false, reminderText: "" }); }}>取消編輯</button>}
        <button className="ghost" disabled={busy} onClick={async () => { if (confirm("恢復原檔預設優惠與業權上限？價格表也會恢復原檔預設。")) await save(defaultSettings(), "已恢復預設設定，全員同步。"); }}>恢復預設</button></div>
    </section>
    <section className="pricing-card"><h2>活動優惠清單</h2>
      {draft.promos.length === 0 ? <p className="muted">目前沒有任何活動優惠，請由上方表單新增。</p> :
      <div className="table-wrap"><table><thead><tr><th>啟用</th><th>名稱</th><th>期間</th><th>狀態</th><th>折抵</th><th>合約</th><th>範圍</th><th>操作</th></tr></thead>
        <tbody>{draft.promos.map(p => <tr key={p.id}>
          <td><input type="checkbox" checked={p.enabled} disabled={busy} onChange={() => save({ ...draft, promos: draft.promos.map(x => x.id === p.id ? { ...x, enabled: !x.enabled } : x) }, p.enabled ? `已停用「${p.name}」，全員同步。` : `已啟用「${p.name}」，全員同步。`)} /></td>
          <td><strong>{p.name}</strong>{p.reminder && <span className="pricing-tag pricing-reminder-tag">提醒優惠</span>}</td><td>{p.startDate} ~ {p.endDate}</td><td>{promoStatus(p).label}</td>
          <td>-{fmt(p.amount)}</td><td>{targetLabel(p.target)}</td><td>{promoScope(p)}</td>
          <td><button className="ghost" onClick={() => { setEditingId(p.id); setForm({ name: p.name, startDate: p.startDate, endDate: p.endDate, amount: String(p.amount), target: p.target, grades: p.grades?.length ? p.grades : [...ALL_GRADES], classes: p.classes?.length ? p.classes : [...ALL_CLASSES], reminder: !!p.reminder, reminderText: p.reminderText ?? "" }); }}>編輯</button>
          <button className="danger-text" disabled={busy} onClick={() => { if (confirm(`確定刪除「${p.name}」？`)) save({ ...draft, promos: draft.promos.filter(x => x.id !== p.id) }, "已刪除該筆活動優惠，全員同步。"); }}>刪除</button></td>
        </tr>)}</tbody></table></div>}
    </section>
    <section className="pricing-card"><h2>價格表（定價／基準售價／單筆業權）</h2>
      <p className="muted tiny">改完按下方儲存，全員立即用新價格試算。堂數、期限、分期選項維持原檔。</p>
      {ALL_GRADES.map(g => <div key={g}><h3>{draft.priceBook[g].name}</h3>
        <div className="table-wrap"><table><thead><tr><th>方案</th><th>定價參考</th><th>基準售價</th><th>單筆業權</th></tr></thead>
        <tbody>{draft.priceBook[g].plans.map((p, i) => <tr key={p.id}><td>{p.label}{p.subLabel ? `（${p.subLabel}）` : ""}</td>
          {(["listPrice", "basePrice", "auth"] as const).map(f => <td key={f}><input className="pricing-num" type="number" min="0" value={p[f]} onChange={e => { const next = structuredClone(draft); next.priceBook[g].plans[i][f] = Number(e.target.value) || 0; setDraft(next); }} /></td>)}
        </tr>)}</tbody></table></div></div>)}
      <button className="primary" disabled={busy} onClick={() => save(draft, "價格表已儲存，全員同步最新價格。")}>{busy ? "儲存中…" : "儲存價格表"}</button>
    </section>
  </div>;
}
