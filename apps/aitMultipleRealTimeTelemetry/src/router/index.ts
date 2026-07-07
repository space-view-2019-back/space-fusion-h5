import { SystemTypeEnum } from '@common/api/sat-basic/types/ResourceTypes'

import type { App } from 'vue'

import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router'

export const Layout = () => import('@/layout/index.vue')

// 静态路由
export const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/404',
    component: () => import('@/views/error-page/404.vue'),
    meta: { hidden: true },
  },
  {
    path: '/',
    component: Layout,
    redirect: '/aitMultipleRealTimeTelemetry',
    children: [
      // AIT多星遥测
      {
        path: '/aitMultipleRealTimeTelemetry',
        name: 'AIT多星遥测',
        component: () =>
          import('@/views/aitMultipleRealTimeTelemetry/index.vue'),
        meta: {
          title: 'AIT多星遥测',
          systemType: SystemTypeEnum.SAT_MANGER,
          affix: true,
          keepAlive: true,
        },
      },
      // 遥测帧监视
      {
        path: '/telemetryFrameMonitor',
        name: '遥测帧监视',
        component: () => import('@/views/telemetryFrameMonitor/index.vue'),
        meta: {
          title: '遥测帧监视',
          systemType: SystemTypeEnum.SAT_MANGER,
          keepAlive: true,
        },
      },
      // 遥测分包监视
      {
        path: '/telemetrySubpackageMonitor',
        name: '遥测监视',
        component: () => import('@/views/telemetrySubpackageMonitor/index.vue'),
        meta: {
          title: '遥测包监视',
          systemType: SystemTypeEnum.SAT_MANGER,
          keepAlive: true,
        },
      },
      // 自定义参数监视
      {
        path: '/telemetryCustomParamMonitor',
        name: '自定义参数监视',
        component: () =>
          import('@/views/telemetryCustomParamMonitor/index.vue'),
        meta: {
          title: '自定义参数监视',
          systemType: SystemTypeEnum.SAT_MANGER,
          keepAlive: true,
        },
      },
      // 实时/历史曲线
      // {
      //   path: '/telemetryRealtimeHistoryCurve',
      //   name: '实时/历史曲线',
      //   component: () =>
      //     import('@/views/telemetryRealtimeHistoryCurve/index.vue'),
      //   meta: {
      //     title: '实时/历史曲线',
      //     systemType: SystemTypeEnum.SAT_MANGER,
      //   },
      // },
    ],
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
