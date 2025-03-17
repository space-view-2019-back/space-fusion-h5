import {
  NavigationGuardNext,
  RouteLocationNormalized,
  RouteRecordRaw,
} from 'vue-router'

import { ElMessage } from 'element-plus'

import {
  isMobileDevice,
  NProgress,
  removeRecaptchaScript,
} from '@monorepo/utils'

import { TOKEN_KEY } from '@/enums/CacheEnum'
import router from '@/router'
import { useAppStore, usePermissionStore, useUserStore } from '@/store'

export function setupPermission() {
  // 白名单路由
  const whiteList = ['/login', '/phone/documentManage', '/web/preview/file']

  router.beforeEach(async (to, from, next) => {
    NProgress.start()
    if (isMobileDevice()) {
      if (to.path.includes('/phone/documentManage')) {
        removeRecaptchaScript() // 调用移除脚本函数
        next()
        NProgress.done()
        return
      }
    }
    if (to.path.includes('/web/preview/file')) {
      next()
      NProgress.done()
      return
    }

    const hasToken = localStorage.getItem(TOKEN_KEY)
    const permissionStore = usePermissionStore()
    const appStore = useAppStore()
    appStore.setConstellationPageHeaderVisible(false)

    if (hasToken) {
      if (to.path === '/login') {
        // 如果已登录，跳转到首页
        next({ path: '/' })
        NProgress.done()
      } else {
        const userStore = useUserStore()
        if (userStore.userInfo && to.path === '/systemSelect') {
          next()
          NProgress.done()
        } else if (userStore.userInfo && permissionStore.menus.length > 0) {
          // 正常的页面跳转，菜单切换
          if (to.matched.length === 0) {
            next(from.name ? { name: from.name } : '/404')
          } else {
            // 如果路由参数中有 title，覆盖路由元信息中的 title
            const title =
              (to.params.title as string) || (to.query.title as string)
            if (title) {
              to.meta.title = title
            }
            next()
          }
        } else {
          // 页面刷新时，走这里
          try {
            // 获取用户信息
            const code = await userStore.getUserInfo()
            const is404 = code == 404
            const dynamicRoutes = await permissionStore.generateRoutes(is404)
            // 检查动态路由是否为空数组
            if (!dynamicRoutes || dynamicRoutes.length === 0) {
              if (is404) {
                // 如果没有任何权限路由，清除token并重定向到登录页
                await userStore.resetToken()
                // redirectToLogin(to, next)
                next({ path: '/login' })
                NProgress.done()
                ElMessage.error('您没有访问权限，请联系管理员')
                return
              } else {
                next({ path: '/systemSelect' })
                NProgress.done()
                if (location.href.includes('/phone/documentManage')) {
                  return
                }
                ElMessage.info('请选择系统')
                return
              }
            }
            // 添加动态路由
            dynamicRoutes.forEach((route: RouteRecordRaw) =>
              router.addRoute(route)
            )
            next({ ...to, replace: true })
          } catch (error) {
            // 移除 token 并重定向到登录页，携带当前页面路由作为跳转参数
            // 情况一(情况一目前不会走catch这里了)：token不失效，后端服务关闭，状态码404时，不希望重定向到登录页；
            // 情况二：token失效时，需要清除 token，考虑在响应拦截里边去做
            await userStore.resetToken()
            // redirectToLogin(to, next)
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
