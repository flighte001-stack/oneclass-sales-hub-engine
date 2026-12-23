// 模組代碼自動生成：使用者只填中文功能名稱，系統翻成英文代碼。
// 內建常見工作詞彙中英對照，逐詞（最長優先）翻譯組裝；
// 認不得的字略過，全部認不得時用 module；重複時自動加 _001、_002…
const WORDS: Record<string, string> = {
  // 業務核心
  報價: "quotation", 客戶: "customer", 續約: "renewal", 合約: "contract", 訂單: "order",
  業務: "sales", 行銷: "marketing", 招生: "enrollment", 諮詢: "consultation", 開發: "development",
  拜訪: "visit", 跟進: "follow_up", 追蹤: "tracking", 名單: "leads", 潛在: "potential",
  成交: "deal", 簽約: "signing", 退費: "refund", 收費: "billing", 收款: "payment",
  發票: "invoice", 折扣: "discount", 優惠: "promotion", 活動: "campaign", 廣告: "ads",
  業績: "performance", 目標: "target", 排行: "ranking", 佣金: "commission", 獎金: "bonus",
  // 教學與課程
  新人: "onboarding", 教學: "training", 培訓: "training", 課程: "course", 學員: "student",
  學生: "student", 老師: "teacher", 講師: "instructor", 上課: "class", 班表: "schedule",
  排班: "shift", 排課: "course_schedule", 課表: "timetable", 教材: "materials", 講義: "handout",
  考試: "exam", 測驗: "quiz", 作業: "homework", 成績: "grades", 出席: "attendance",
  請假: "leave", 補課: "makeup_class", 試聽: "trial", 體驗: "trial", 講座: "seminar",
  // 行政與文件
  公告: "announcement", 會議: "meeting", 紀錄: "records", 記錄: "records", 檔案: "files",
  文件: "documents", 表單: "forms", 連結: "links", 常用: "common", 資料: "data",
  守則: "rules", 規章: "regulations", 流程: "process", 作業流程: "workflow", 標準: "standard",
  通知: "notice", 備忘: "memo", 筆記: "notes", 日誌: "log", 報告: "report",
  報表: "reports", 統計: "statistics", 分析: "analysis", 查詢: "search", 清單: "list",
  // 人事與管理
  管理: "management", 人事: "hr", 員工: "staff", 同仁: "colleagues", 主管: "supervisor",
  部門: "department", 帳號: "accounts", 權限: "permissions", 考核: "evaluation", 績效: "performance",
  考勤: "attendance", 打卡: "clock_in", 加班: "overtime", 休假: "vacation", 離職: "resignation",
  面試: "interview", 招募: "recruitment", 徵才: "recruitment",
  // 財務與後勤
  財務: "finance", 會計: "accounting", 預算: "budget", 支出: "expense", 費用: "expenses",
  請款: "reimbursement", 核銷: "reimbursement", 採購: "purchasing", 庫存: "inventory", 設備: "equipment",
  維修: "maintenance", 借用: "borrowing", 歸還: "return", 場地: "venue", 教室: "classroom",
  會議室: "meeting_room", 預約: "booking", 訂位: "reservation",
  // 服務與其他
  客服: "support", 服務: "service", 客訴: "complaint", 意見: "feedback", 回饋: "feedback",
  問卷: "survey", 調查: "survey", 滿意度: "satisfaction", 問題: "issues", 工單: "tickets",
  專案: "project", 任務: "tasks", 待辦: "todo", 行程: "calendar", 日曆: "calendar",
  提醒: "reminders", 收藏: "favorites", 工具: "tools", 系統: "system", 設定: "settings",
  總覽: "overview", 首頁: "home", 專區: "zone", 區域: "area", 中心: "center",
  平台: "platform", 入口: "portal", 指南: "guide", 手冊: "handbook", 常見: "faq",
  問題集: "faq", 知識: "knowledge", 資訊: "info", 消息: "news", 最新: "latest",
  重要: "important", 緊急: "urgent", 每日: "daily", 每週: "weekly", 每月: "monthly",
  年度: "annual", 季度: "quarterly", 週報: "weekly_report", 月報: "monthly_report",
  // 單字（組裝用）
  新: "new", 舊: "old", 大: "big", 小: "small", 全: "all", 總: "total",
  表: "table", 區: "area", 頁: "page", 庫: "library", 冊: "book",
  單: "form", 案: "case", 件: "items", 項: "items", 類: "category",
};
const MAX_WORD_LEN = Math.max(...Object.keys(WORDS).map((w) => w.length));

export function titleToModuleKeyBase(title: string): string {
  const clean = title.trim();
  const parts: string[] = [];
  let i = 0;
  while (i < clean.length) {
    const ch = clean[i];
    // 英數字直接保留（連續英數串成一段）
    if (/[A-Za-z0-9]/.test(ch)) {
      let j = i;
      while (j < clean.length && /[A-Za-z0-9]/.test(clean[j])) j++;
      parts.push(clean.slice(i, j).toLowerCase());
      i = j;
      continue;
    }
    // 中文：最長詞優先比對
    let matched = "";
    for (let len = Math.min(MAX_WORD_LEN, clean.length - i); len >= 1; len--) {
      const seg = clean.slice(i, i + len);
      if (WORDS[seg]) { matched = seg; break; }
    }
    if (matched) {
      parts.push(WORDS[matched]);
      i += matched.length;
    } else {
      i++; // 認不得的字（標點、冷門字）略過
    }
  }
  let base = parts.join("_").replace(/_+/g, "_").replace(/^_+|_+$/g, "");
  if (!base) base = "module";
  if (/^[0-9]/.test(base)) base = `module_${base}`;
  if (base.length < 2) base = `${base}_module`;
  return base.slice(0, 44).replace(/_+$/g, "");
}

export function uniqueModuleKey(title: string, taken: Set<string>): string {
  const base = titleToModuleKeyBase(title);
  if (!taken.has(base)) return base;
  for (let n = 1; n <= 999; n++) {
    const candidate = `${base}_${String(n).padStart(3, "0")}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${base}_${Date.now() % 100000}`;
}
