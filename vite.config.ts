import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// 每次部署（build）產生一組新的版本編號：
// - 寫進程式裡（__APP_BUILD_ID__），代表「這個畫面載入的是哪一版」
// - 同時輸出 dist/version.json，讓已開啟的舊畫面輪詢比對，
//   發現編號不同就跳「系統已更新，請重新整理」提醒。
// 版本編號改由程式內容算出來（不是每次建置隨機產生）：
// 只改文件、重新部署但程式沒變時，編號不變，不會一直跳更新提醒；
// 程式真的改了，編號才會變。
function collectFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) collectFiles(full, out);
    else out.push(full);
  }
  return out;
}
const hash = createHash("sha256");
for (const file of [
  "index.html",
  "package.json",
  ...collectFiles("src"),
  ...collectFiles("public"),
]) {
  hash.update(file);
  hash.update(readFileSync(file));
}
const buildId = hash.digest("hex").slice(0, 16);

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
