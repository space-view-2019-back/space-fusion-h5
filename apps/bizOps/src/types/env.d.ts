// https://cn.vitejs.dev/guide/env-and-mode

declare module '*.vue' {
  import { DefineComponent } from 'vue'
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/ban-types
  const component: DefineComponent<{}, {}, any>
  export default component
}

// TypeScript 类型提示都为 string： https://github.com/vitejs/vite/issues/6930
interface ImportMetaEnv {
  /** 应用端口 */
  VITE_APP_PORT: number
  /** API 基础路径(代理前缀) */
  VITE_APP_BASE_API: string
  /** API 地址 */
  VITE_APP_API_URL: string
  /** 认证中心地址 */
  VITE_AUTH_CENTER_URL: string
  /** 经营管理系统 AI 助手地址 */
  VITE_AI_ASSISTANT_BIZ_OPS_URL: string
  /** 经营管理系统 AI 助手地址（生产 + 商密网 / IP 访问） */
  VITE_AI_ASSISTANT_BIZ_OPS_SM_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/**
 * 平台的名称、版本、依赖、构建时间的类型提示
 */
declare const __APP_INFO__: {
  pkg: {
    name: string
    version: string
    dependencies?: Record<string, string>
  }
  buildTimestamp: number
  buildTime: string
  gitHash: string
}

declare global {
  interface Window {
    APP_V?: {
      name: string
      version: string
      buildTime: string
      buildTimestamp: number
      gitHash: string
    }
  }
}
