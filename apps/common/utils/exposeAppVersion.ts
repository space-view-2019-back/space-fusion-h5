/**
 * 将构建版本信息挂到 window，便于线上在 DevTools 中查看：
 * 输入 `APP_V` 即可（不依赖 console.log）
 */
export interface AppVersionInfo {
  name: string
  version: string
  buildTime: string
  buildTimestamp: number
  gitHash: string
}

declare global {
  interface Window {
    APP_V?: AppVersionInfo
  }
}

export function exposeAppVersion() {
  window.APP_V = {
    name: __APP_INFO__.pkg.name,
    version: __APP_INFO__.pkg.version,
    buildTime: __APP_INFO__.buildTime,
    buildTimestamp: __APP_INFO__.buildTimestamp,
    gitHash: __APP_INFO__.gitHash,
  }
}
