import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router'

import { getToken } from '@monorepo/auth'

import router from '@/router'
import { useUserStore } from '@/store'

/**
 * 执行跨域重定向跳转
 * @description 解析重定向URL，拼接token和systemId参数，执行window.location.href跳转到目标系统
 * @param redirectUrl 编码后的重定向目标URL
 * @param systemId 目标系统的ID标识
 */
export function handleRedirect(redirectUrl: string, systemId: string) {
  const token = getToken()
  if (!token) return

  try {
    const targetUrl = new URL(decodeURIComponent(redirectUrl))
    const separator = targetUrl.href.includes('?') ? '&' : '?'

    window.location.href =
      `${targetUrl.href}${separator}token=${encodeURIComponent(token)}` +
      (systemId ? `&systemId=${systemId}` : '')
  } catch (error) {
    console.error('重定向URL无效:', error)
  }
}

/**
 * 根据登录状态处理用户路由
 * @description 检查token有效性，获取用户信息，根据权限状态决定跳转到启动器页面或登录页面
 */
export async function handleUserRouting() {
  if (getToken()) {
    const userStore = useUserStore()
    const code = await userStore.getUserInfo()

    if (code === 404) {
      // 如果没有任何权限路由，清除token并重定向到登录页
      await userStore.resetToken()
      await router.push({ path: '/login' })
    } else {
      await router.push({ path: '/launcher' })
    }
  } else {
    await router.push({ path: '/login' })
  }
}

/**
 * 重定向到登录页
 * @description 构建登录页URL，保留当前路由信息作为重定向参数
 * @param to 当前路由信息
 * @param next 路由导航函数
 */
export function redirectToLogin(
  to: RouteLocationNormalized,
  next: NavigationGuardNext
) {
  const params = new URLSearchParams(to.query as Record<string, string>)
  const queryString = params.toString()
  const redirect = queryString ? `${to.path}?${queryString}` : to.path
  next(`/login?redirect=${encodeURIComponent(redirect)}`)
}
