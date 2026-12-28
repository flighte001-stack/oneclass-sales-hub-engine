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
  const [remoteBuildId, setRemoteBuildId] = useState("");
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

  // 重新整理載入新版後，把網址上的版本參數拿掉，網址保持乾淨。
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has("__v")) {
      url.searchParams.delete("__v");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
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
        if (!data.buildId) return;
        if (data.buildId === __APP_BUILD_ID__) {
          // 已是最新版：提醒消失，也清掉先前按過重新整理的紀錄。
          setUpdateAvailable(false);
          try { sessionStorage.removeItem("kqu-update-attempted"); } catch { /* 忽略 */ }
          return;
        }
        // 新版還在部署切換中時，版本檔可能先變、首頁還是舊的，
        // 這時跳提醒只會讓使用者重整完又被判定舊版、一直跳。
        // 先確認用全新網址抓到的首頁真的已是新版程式，才跳提醒；
        // 還沒切換完成就先不吵，15 秒後再查。
        const indexResponse = await fetch(`/?__v=${encodeURIComponent(data.buildId)}`, {
          cache: "no-store",
          headers: { Accept: "text/html" },
        });
        if (!indexResponse.ok) return;
        const indexHtml = await indexResponse.text();
        const remoteAssets = Array.from(indexHtml.matchAll(/\/assets\/[^"'\s]+\.js/g)).map((m) => m[0]);
        const currentAssets = Array.from(document.scripts)
          .map((script) => {
            try { return new URL(script.src).pathname; } catch { return ""; }
          })
          .filter(Boolean);
        const indexIsNew = remoteAssets.length > 0 && remoteAssets.some((asset) => !currentAssets.includes(asset));
        if (!indexIsNew) {
          window.setTimeout(() => void check(), 15_000);
          return;
        }
        setRemoteBuildId(data.buildId);
        // 若使用者剛按過重新整理卻還是舊版，不要再跳大提醒擋畫面，
        // 收成右下角小按鈕就好，避免提醒一直跳出來的迴圈。
        let attempted = "";
        try { attempted = sessionStorage.getItem("kqu-update-attempted") || ""; } catch { /* 忽略 */ }
        if (attempted === data.buildId) setCollapsed(true);
        setUpdateAvailable(true);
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
    // 不要用一般重新整理（可能吃到舊首頁快取，載回舊版又跳提醒）；
    // 改用帶版本參數的全新網址載入，保證抓到新版首頁與程式。
    try { sessionStorage.setItem("kqu-update-attempted", remoteBuildId); } catch { /* 忽略 */ }
    const target = remoteBuildId || String(Date.now());
    window.location.replace(`${window.location.pathname}?__v=${encodeURIComponent(target)}`);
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
