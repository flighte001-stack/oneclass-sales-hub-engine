// 開機保險：新版部署切換瞬間，若首頁載到已被換掉的舊程式檔，
// 畫面會一片空白。這支小程式在主程式載入前先掛好：
// 主程式沒成功畫出畫面時，自動用全新網址重新載入一次；
// 再不行就顯示白話說明與重新整理按鈕，不讓使用者對著空白頁猜。
(function () {
  var KEY = "kqu-boot-retry-at";
  function retryOrShow() {
    var root = document.getElementById("root");
    if (root && root.childElementCount > 0) return;
    var last = 0;
    try { last = Number(sessionStorage.getItem(KEY) || 0); } catch (e) {}
    if (Date.now() - last > 60000) {
      try { sessionStorage.setItem(KEY, String(Date.now())); } catch (e) {}
      window.location.replace("/?__v=boot-" + Date.now());
      return;
    }
    if (root && !root.childElementCount) {
      root.innerHTML =
        '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#101827;color:#e5edf7;font-family:sans-serif;padding:24px;text-align:center">' +
        '<div><h1 style="font-size:22px;margin:0 0 12px">畫面載入不完整</h1>' +
        '<p style="margin:0 0 20px;line-height:1.7">系統剛更新，舊畫面跟新版接不上。<br>按下面按鈕重新整理就會回到系統。</p>' +
        '<button id="kqu-boot-reload" style="background:#10b981;color:#fff;border:0;border-radius:10px;padding:12px 28px;font-size:16px;cursor:pointer">重新整理回到系統</button></div></div>';
      var btn = document.getElementById("kqu-boot-reload");
      if (btn) btn.addEventListener("click", function () {
        try { sessionStorage.removeItem(KEY); } catch (e) {}
        window.location.replace("/?__v=boot-" + Date.now());
      });
    }
  }
  window.addEventListener("error", function (event) {
    var t = event && event.target;
    if (t && (t.tagName === "SCRIPT" || t.tagName === "LINK")) {
      window.setTimeout(retryOrShow, 500);
    }
  }, true);
  window.setTimeout(retryOrShow, 12000);
})();
