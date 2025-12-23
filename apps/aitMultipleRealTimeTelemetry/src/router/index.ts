import type { App } from 'vue'

import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router'

export const Layout = () => import('@common/layout/index.vue')

// 静态路由
export const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/404',
    component: () => import('@/views/error-page/404.vue'),
    meta: { hidden: true },
  },
  {
    path: '/aitMultipleRealTimeTelemetry',
    component: () => import('@/views/aitMultipleRealTimeTelemetry/index.vue'),
    meta: { title: 'AIT多星实时遥测' },
  },

  // 默认进入AIT多星实时遥测页面
  {
    path: '/',
    redirect: '/aitMultipleRealTimeTelemetry',
  },

  {
    path: '/:W+',
    component: () => import('@/views/error-page/404.vue'),
    meta: { hidden: true },
    children: [],
  },
]

/**
 * 创建路由
 */
const router = createRouter({
  history: createWebHashHistory(),
  routes: constantRoutes,
  // 刷新时，滚动条位置还原
  scrollBehavior: () => ({ left: 0, top: 0 }),
})

// 全局注册 router
export function setupRouter(app: App<Element>) {
  app.use(router)
}

/**
 * 重置路由
 */
export function resetRouter() {
  router.replace({ path: '/aitMultipleRealTimeTelemetry' })
}

export default router
