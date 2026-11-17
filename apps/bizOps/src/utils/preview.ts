import { BUSINESS_DASHBOARD_PATH } from '@/router/localMenus'

/**
 * 开发环境预览旁路：允许免鉴权访问前端内置页面。
 * 仅在 vite dev（import.meta.env.DEV）下生效，生产构建不会进入该分支。
 */
let enabled = false

/** 是否处于预览模式 */
export const isPreviewMode = () => import.meta.env.DEV && enabled

/** 开启预览模式 */
export const enablePreviewMode = () => {
  enabled = import.meta.env.DEV
}

/** 目标路径是否为可预览的内置页面 */
export const isPreviewPath = (path: string) =>
  import.meta.env.DEV && path.startsWith(BUSINESS_DASHBOARD_PATH)
