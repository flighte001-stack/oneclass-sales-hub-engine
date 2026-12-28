import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";

// 系統版本更新提醒：
// 每次部署（vite build）都會產生一組新的版本編號，寫進程式裡，
// 同時輸出 /version.json。已登入的畫面每分鐘（以及切回分頁時）
// 去查 /version.json，編號跟自己載入的不同，就代表後台已部署新版，
// 跳出白話提醒讓使用者按「立即重新整理」載入最新版。
// 按「稍後」會收成右下角小按鈕持續提示，不會消失。
const CHECK_INTERVAL_MS = 60_000;

function hasOpenEditForm() {
  return Boolean(document.querySelector(".modal form, form.modal"));
}

export default function VersionUpdateNotice() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [dirty, setDirty] = useState(false);
  const checkingRef = useRef(false);

  // 偵測未儲存的編輯：彈窗表單、系統控制台、文字框裡有輸入就記下來；
  // 編輯視窗關掉（儲存或取消）後自動解除。
  useEffect(() => {
    const onEdit = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (!target || !("closest" in target)) return;
      if (target.closest(".version-update-notice, .version-update-pill")) return;
      const tag = target.tagName;
      if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") return;
      if (target.closest(".searchbox, .module-search")) return;
      if (target.closest(".modal, .console-section") || tag === "TEXTAREA") {
        setDirty(true);
      }
    };
    document.addEventListener("input", onEdit, true);
    document.addEventListener("change", onEdit, true);
    const timer = window.setInterval(() => {
      if (!hasOpenEditForm() && !document.querySelector(".console-section")) {
        setDirty(false);
      }
    }, 2000);
    return () => {
      document.removeEventListener("input", onEdit, true);
      document.removeEventListener("change", onEdit, true);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (import.meta.env.DEV) return;
    let stopped = false;
    const check = async () => {
      if (stopped || checkingRef.current || document.visibilityState === "hidden") return;
      checkingRef.current = true;
      try {
        const response = await fetch(`/version.json?t=${Date.now()}`, {
          cache: "no-store",
          headers: { Accept: "application/json" },
        });
        if (!response.ok) return;
        const data = (await response.json()) as { buildId?: string };
        if (data.buildId && data.buildId !== __APP_BUILD_ID__) {
          setUpdateAvailable(true);
        }
      } catch {
        // 網路暫時不通就下次再查，不打擾使用者。
      } finally {
        checkingRef.current = false;
      }
    };
    void check();
    const timer = window.setInterval(check, CHECK_INTERVAL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", check);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", check);
    };
  }, []);

  if (!updateAvailable) return null;

  const editing = dirty || hasOpenEditForm();
  const reload = () => {
    if (editing) {
      const ok = window.confirm(
        "你正在編輯，還有內容沒有儲存。\n\n現在重新整理，未儲存的內容會不見。\n建議先按「稍後」，把內容儲存好再重新整理。\n\n確定要現在重新整理嗎？",
      );
      if (!ok) return;
    }
    window.location.reload();
  };

  if (collapsed) {
    return (
      <button
        type="button"
        className="version-update-pill"
        onClick={() => setCollapsed(false)}
        title="系統已更新，點此重新整理載入最新版"
      >
        <RefreshCw size={15} /> 系統已更新，點此重新整理
      </button>
    );
  }

  return (
    <div className="version-update-notice" role="alertdialog" aria-live="polite" aria-label="系統已更新">
      <div className="version-update-text">
        <strong>系統已更新</strong>
        <span>
          {editing
            ? "後台已部署新版。你正在編輯，請先把內容儲存好，再重新整理載入最新版，未儲存的內容重新整理後會不見。"
            : "後台已部署新版，請重新整理載入最新版畫面。"}
        </span>
      </div>
      <div className="version-update-actions">
        <button type="button" className="ghost" onClick={() => setCollapsed(true)}>
          稍後
        </button>
        <button type="button" className="primary" onClick={reload}>
          <RefreshCw size={15} /> 立即重新整理
        </button>
      </div>
    </div>
  );
}
