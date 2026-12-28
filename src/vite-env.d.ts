/// <reference types="vite/client" />

// vite build 時注入的版本編號（見 vite.config.ts），用來偵測系統是否已部署新版。
declare const __APP_BUILD_ID__: string;
