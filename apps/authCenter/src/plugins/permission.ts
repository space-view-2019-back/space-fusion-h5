import * as DD from 'dingtalk-jsapi'

import { NavigationGuardNext, RouteLocationNormalized } from 'vue-router'

import { ElMessage } from 'element-plus'

import { getToken } from '@monorepo/auth'
import { NProgress } from '@monorepo/utils'

import router from '@/router'
import { useAppStore, useUserStore } from '@/store'

export function setupPermission() {
  // 白名单路由
  const whiteList = ['/login']

  router.beforeEach(async (to, _, next) => {
    NProgress.start()
    let hasToken = getToken()

    const userStore = useUserStore()
    // 处理钉钉环境下的自动登录
    if (!userStore.isDDLogin && DD.env.platform !== 'notInDingTalk') {
      try {
        const appStore = useAppStore()
        await appStore.DDLogin()
        hasToken = getToken()
        if (hasToken) {
          userStore.setIsDDLogin(true)
        }
      } catch (error) {
        console.error('钉钉自动登录失败:', error)
        // 如果钉钉登录失败，继续走正常流程
      }
    }

    if (hasToken) {
      // 已登录用户访问登录页，重定向到启动器
      if (to.path === '/login') {
        next({ path: '/launcher' })
        NProgress.done()
        return
      }

      // 如果已有用户信息且访问启动器，直接通过
      if (userStore.userInfo && to.path.includes('launcher')) {
        next()
        NProgress.done()
        return
      }

      // 获取用户信息
      try {
        const code = await userStore.getUserInfo()

        if (code === 404) {
          // 没有权限，清除token并跳转登录
          await userStore.resetToken()
          next({ path: '/login' })
          NProgress.done()
          ElMessage.error('您没有访问权限，请联系管理员')
          return
        }

        // 成功获取用户信息，跳转到启动器或目标页面
        const targetPath = to.path.includes('launcher') ? to.path : '/launcher'
        next({ path: targetPath })
        NProgress.done()
      } catch (error) {
        console.error('获取用户信息失败:', error)
        // 获取用户信息失败，清除token并跳转登录
        await userStore.resetToken()
        next({ path: '/login' })
        NProgress.done()
      }
    } else {
      // 未登录状态
      if (whiteList.includes(to.path)) {
        // 在白名单中，直接通过
        next()
      } else {
        // 不在白名单，跳转到登录页
        next({ path: '/login' })
        NProgress.done()
      }
    }
  })

  router.afterEach(() => {
    NProgress.done()
  })
}

/** 重定向到登录页 */
function redirectToLogin(
  to: RouteLocationNormalized,
  next: NavigationGuardNext
) {
  const params = new URLSearchParams(to.query as Record<string, string>)
  const queryString = params.toString()
  const redirect = queryString ? `${to.path}?${queryString}` : to.path
  next(`/login?redirect=${encodeURIComponent(redirect)}`)
}
