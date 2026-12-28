import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// 每次部署（build）產生一組新的版本編號：
// - 寫進程式裡（__APP_BUILD_ID__），代表「這個畫面載入的是哪一版」
// - 同時輸出 dist/version.json，讓已開啟的舊畫面輪詢比對，
//   發現編號不同就跳「系統已更新，請重新整理」提醒。
const buildId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

function versionFilePlugin(): Plugin {
  return {
    name: "version-file",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "version.json",
        source: JSON.stringify({ buildId }),
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), versionFilePlugin()],
  define: {
    __APP_BUILD_ID__: JSON.stringify(buildId),
  },
});
