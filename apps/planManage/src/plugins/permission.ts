import * as DD from 'dingtalk-jsapi'
import { getSendDetailApi } from '@oa/api/space-cloud-office-platform/documentManage'
import router from '@planManage/router'
import {
  useAppStore,
  useBaseStore,
  usePermissionStore,
  useUserStore,
} from '@planManage/store'

import { RouteRecordRaw } from 'vue-router'

import { ElMessage } from 'element-plus'

import {
  isAuthenticated,
  redirectToAuthCenter,
  saveToken,
} from '@monorepo/auth'
import { getToken } from '@monorepo/auth'
import { isMobileDevice, NProgress } from '@monorepo/utils'

// 动态参数独特的获取方式
const dynamicsPaths = ['/contract/']

const routerMap = {
  CONTRACT: '/contract',
  ANNUAL: '/year',
  MONTHLY: '/monthly',
  AEROSPACE: '/capacityConstruct',
  DEPARTMENT: '/department',
}

const setExamParams = async (url: string) => {
  if (!dynamicsPaths.some((path) => url.includes(path))) {
    return {}
  }

  const appStore = useAppStore()
  const params = url.split('?')[0].split('/')

  if (params.length > 3) {
    const data = {
      systemId: params[params.length - 2],
      planId: params[params.length - 1],
    }
    appStore.setSystemId(data.systemId as string)

    const res = await getSendDetailApi(data.planId)

    // 根据条件决定是否需要跳转
    if (res.status) {
      const targetPath =
        routerMap[res.info.obj.planType as keyof typeof routerMap]
      const baseStore = useBaseStore()
      baseStore.setPreviewPlan(res.info)
      return {
        shouldRedirect: true,
        redirectPath: targetPath,
        params: data.planId,
      }
    }
  }
  return {}
}

export function setupPermission() {
  // 白名单路由
  const whiteList = [
    '/phone/documentManage',
    '/web/preview/file',
    '/meetingSystem/aiMeetingDetail',
  ]

  const appStore = useAppStore()

  /**
   * 开发环境centerUrl为import.meta.env.VITE_AUTH_CENTER_URL
   * 生产环境centerUrl为window.location.origin
   */
  const centerUrl = import.meta.env.PROD
    ? window.location.origin
    : import.meta.env.VITE_AUTH_CENTER_URL

  router.beforeEach(async (to, from, next) => {
    NProgress.start()
    let hasToken = getToken()

    // 处理钉钉环境下的自动登录
    const isDingTalk = DD.env.platform !== 'notInDingTalk'

    if (!hasToken && isDingTalk) {
      try {
        await appStore.DDLogin()
        hasToken = getToken()
        const examResult = await setExamParams(to.path)

        // 处理跳转
        if (examResult.shouldRedirect) {
          next({ path: examResult.redirectPath, replace: true })
          return
        }
      } catch (error) {
        console.error('钉钉自动登录失败:', error)
        // 如果钉钉登录失败，继续走正常流程
      }
    }

    if (isMobileDevice()) {
      if (to.path.includes('/phone/documentManage')) {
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

    if (whiteList.includes(to.path)) {
      next() // 在白名单，直接进入
      return
    }

    // 检查URL中是否有token参数，如果是，则保存token，并清除URL中的token参数
    const hash = window.location.hash.substring(1) // 移除#号
    const searchParams = new URLSearchParams(hash.substring(hash.indexOf('?')))
    const token = searchParams.get('token')
    if (token) {
      saveToken(token)
      const systemId = searchParams.get('systemId')
      appStore.setSystemId(systemId as string)
      const cleanUrl =
        window.location.pathname + window.location.hash.split('?')[0]
      window.history.replaceState({}, document.title, cleanUrl)

      // 使用replace模式并指定不带参数的目标路由
      next({ path: to.path, replace: true })
      return // 添加return避免继续执行后面的导航逻辑
    }

    if (!isAuthenticated()) {
      // 重定向到认证中心，并传递当前URL作为重定向目标
      redirectToAuthCenter(window.location.href, {
        centerUrl,
        isLogout: false,
        systemId: appStore.systemId,
      })
      NProgress.done()
      return
    }
    const userStore = useUserStore()
    let is404 = false
    if (!userStore.userInfo) {
      const code = await userStore.getUserInfo()
      is404 = code == 404
    }

    if (is404) {
      // 如果用户信息获取失败，重定向到认证中心
      redirectToAuthCenter(window.location.href, {
        centerUrl,
        isLogout: false,
        systemId: appStore.systemId,
      })
      NProgress.done()
      return
    }

    const permissionStore = usePermissionStore()
    appStore.setConstellationPageHeaderVisible(false)

    if (userStore.userInfo && appStore.menus.length > 0) {
      // 如果path为/，则跳转到第一个子菜单中
      if (to.path === '/') {
        const firstPath = appStore.menus[0]?.resources[0]?.path
        if (!firstPath) {
          next({ path: '/404' })
        } else {
          next({ path: firstPath })
        }
        return
      }
      // 正常的页面跳转，菜单切换
      if (to.matched.length === 0) {
        next(from.name ? { name: from.name } : '/404')
      } else {
        // 如果路由参数中有 title，覆盖路由元信息中的 title
        to.meta.title = to.name as string
        document.title = to.name as string
        next()
      }
    } else {
      // 页面刷新时，走这里
      try {
        const dynamicRoutes = await permissionStore.generateRoutes(is404)
        // 检查动态路由是否为空数组
        if (!dynamicRoutes || dynamicRoutes.length === 0) {
          if (is404) {
            // 如果没有任何权限路由，清除token并重定向到登录页
            await userStore.resetToken()
            // redirectToLogin(to, next)
            // next({ path: '/login' })
            redirectToAuthCenter(window.location.href, {
              centerUrl,
              isLogout: false,
              systemId: appStore.systemId,
            })
            NProgress.done()
            ElMessage.error('您没有访问权限，请联系管理员')
            return
          } else {
            // next({ path: '/systemSelect' })
            NProgress.done()
            if (location.href.includes('/phone/documentManage')) {
              return
            }
            return
          }
        }
        // 添加动态路由
        dynamicRoutes.forEach((route: RouteRecordRaw) => router.addRoute(route))
        next({ ...to, replace: true })
      } catch (error) {
        // 移除 token 并重定向到登录页，携带当前页面路由作为跳转参数
        // 情况一(情况一目前不会走catch这里了)：token不失效，后端服务关闭，状态码404时，不希望重定向到登录页；
        // 情况二：token失效时，需要清除 token，考虑在响应拦截里边去做
        await userStore.resetToken()
        redirectToAuthCenter(window.location.href, {
          centerUrl,
          isLogout: false,
          systemId: appStore.systemId,
        })
        NProgress.done()
      }
    }
  })

  router.afterEach(() => {
    NProgress.done()
  })
}
