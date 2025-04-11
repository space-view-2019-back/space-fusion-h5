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
    if (!hasToken) {
      if (DD.env.platform !== 'notInDingTalk') {
        // 如果在钉钉内 直接登录
        const appStore = useAppStore()
        console.log(1)

        await appStore.DDLogin()
        hasToken = getToken()
      }
    }
    if (hasToken) {
      if (to.path === '/login') {
        // 如果已登录，跳转到系统选择页
        next({ path: '/launcher' })
        NProgress.done()
      } else {
        const userStore = useUserStore()
        if (userStore.userInfo && to.path.includes('launcher')) {
          next()
          NProgress.done()
        } else {
          // 页面刷新时，走这里
          try {
            // 获取用户信息
            const code = await userStore.getUserInfo()
            const is404 = code == 404
            if (is404) {
              // 如果没有任何权限路由，清除token并重定向到登录页
              await userStore.resetToken()
              next({ path: '/login' })
              NProgress.done()
              ElMessage.error('您没有访问权限，请联系管理员')
              return
            } else {
              next({
                path: to.path.includes('launcher') ? to.path : '/launcher',
              })
              NProgress.done()
              if (!to.path.includes('launcher/oa')) {
                ElMessage.info('请选择平台')
              }

              return
            }
          } catch (error) {
            // 移除 token 并重定向到登录页，携带当前页面路由作为跳转参数
            // 情况一(情况一目前不会走catch这里了)：token不失效，后端服务关闭，状态码404时，不希望重定向到登录页；
            // 情况二：token失效时，需要清除 token，考虑在响应拦截里边去做
            await userStore.resetToken()
            next({ path: '/login' })
            NProgress.done()
          }
        }
      }
    } else {
      // 未登录
      if (whiteList.includes(to.path)) {
        next() // 在白名单，直接进入
      } else {
        // 不在白名单，重定向到登录页
        // redirectToLogin(to, next)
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
