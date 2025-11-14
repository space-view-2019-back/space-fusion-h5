import type { App } from 'vue'

import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router'

export const Layout = () => import('@common/layout/index.vue')

// 静态路由
export const constantRoutes: RouteRecordRaw[] = [
  // 预览文件
  {
    path: '/web/preview/file',
    component: () => import('@oa/views/WebPreviewFile/index.vue'),
    meta: { hidden: true },
  },
  // 手机H5中转页面
  {
    path: '/phone/documentManage/:processId/:sysId?',
    component: () => import('@oa/views/H5/index.vue'),
    meta: { hidden: true },
    children: [],
  },
  {
    path: '/LowCodeDetails/:processId/:sysId?',
    component: () => import('@oa/views/lowCodeH5/index.vue'),
    meta: { hidden: true },
    children: [],
  },
  // 白名单Ai会议详情
  {
    name: 'Ai会议详情',
    path: '/meetingSystem/aiMeetingDetail',
    component: () => import('@oa/views/meetingSystem/aiMeetingDetail.vue'),
    meta: { hidden: true },
  },
  // {
  //   name: '考试',
  //   path: '/exam',
  //   component: Layout,
  //   redirect: '/exam/index/:systemId?/:taskId?',
  //   meta: { hidden: true },
  //   children: [
  //     {
  //       path: 'index/:systemId?/:taskId?',
  //       component: () => import('@oa/views/exam/index.vue'),
  //     },
  //   ],
  // },
  // {
  //   path: '/login',
  //   component: () => import('@oa/views/system/login/index.vue'),
  //   // component: () => import('@oa/views/meetingSystem/index.vue'),
  //   meta: { hidden: true },
  // },
  // {
  //   path: '/systemSelect',
  //   component: () => import('@oa/views/system/systemSelect/index.vue'),
  //   meta: { hidden: true },
  // },
  {
    path: '/404',
    component: () => import('@oa/views/error-page/404.vue'),
    meta: { hidden: true },
  },
  {
    path: '/:W+',
    component: () => import('@oa/views/error-page/404.vue'),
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
  router.replace({ path: '/login' })
}

export default router
