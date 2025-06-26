import type { App } from 'vue'

import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router'

export const Layout = () => import('@/layout/index.vue')

// 静态路由
export const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    component: Layout,
    redirect: '/meetingSystem',
    children: [],
  },
  {
    path: '/redirect',
    component: Layout,
    meta: { hidden: true },
    children: [
      {
        path: '/redirect/:path(.*)',
        component: () => import('@/views/system/redirect/index.vue'),
      },
    ],
  },
  // 预览文件
  {
    path: '/web/preview/file',
    component: () => import('@/views/WebPreviewFile/index.vue'),
    meta: { hidden: true },
  },
  // 手机H5中转页面
  {
    path: '/phone/documentManage/:processId/:sysId?',
    component: () => import('@/views/H5/index.vue'),
    meta: { hidden: true },
    children: [],
  },
  // 手机H5考试
  {
    path: '/phone/exam',
    component: () => import('@/views/HumanResources/exam/H5.vue'),
    meta: { hidden: true },
    children: [],
  },
  // 白名单Ai会议详情
  {
    name: 'Ai会议详情',
    path: '/meetingSystem/aiMeetingDetail',
    component: () => import('@/views/meetingSystem/aiMeetingDetail.vue'),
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
  //       component: () => import('@/views/exam/index.vue'),
  //     },
  //   ],
  // },
  // {
  //   path: '/login',
  //   component: () => import('@/views/system/login/index.vue'),
  //   // component: () => import('@/views/meetingSystem/index.vue'),
  //   meta: { hidden: true },
  // },
  // {
  //   path: '/systemSelect',
  //   component: () => import('@/views/system/systemSelect/index.vue'),
  //   meta: { hidden: true },
  // },
  {
    path: '/404',
    component: () => import('@/views/error-page/404.vue'),
    meta: { hidden: true },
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
  router.replace({ path: '/login' })
}

export default router
