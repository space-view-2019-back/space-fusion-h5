import {
  LayoutTypeEnum,
  RelatedTypeEnum,
  SystemTypeEnum,
} from '@common/api/sat-basic/types/ResourceTypes'
import {
  AuthMenueEnum,
  AuthMenuItem,
} from '@common/api/sat-basic/types/UserModelTypes'

import { RouteRecordRaw } from 'vue-router'

import { Layout } from '@/router'

/** 预览页面路径 */
const PREVIEW_PATH = '/business-dashboard'

const odometerIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><path fill="currentColor" d="M512 896a384 384 0 1 0 0-768 384 384 0 0 0 0 768m0 64a448 448 0 1 1 0-896 448 448 0 0 1 0 896"/><path fill="currentColor" d="M192 512a320 320 0 1 1 640 0 32 32 0 1 1-64 0 256 256 0 1 0-512 0 32 32 0 0 1-64 0"/><path fill="currentColor" d="M570.432 627.84A96 96 0 1 1 509.568 608l60.992-187.776A32 32 0 1 1 631.424 440l-60.992 187.776zM502.08 734.464a32 32 0 1 0 19.84-60.928 32 32 0 0 0-19.84 60.928"/></svg>`

/**
 * 开发环境预览脚手架：让尚未接入后端菜单的页面可以在 dev 下免鉴权预览。
 * 仅在 vite dev（import.meta.env.DEV）下生效，调用方需用 import.meta.env.DEV
 * 显式守卫，生产构建会整段剔除；正式环境的页面入口统一由后端「菜单管理」下发。
 */
let enabled = false

/** 是否处于预览模式 */
export const isPreviewMode = () => enabled

/** 开启预览模式 */
export const enablePreviewMode = () => {
  enabled = true
}

/** 目标路径是否为可预览的页面 */
export const isPreviewPath = (path: string) => path.startsWith(PREVIEW_PATH)

/** 预览用路由（仅开发环境注册） */
export const previewRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    component: Layout,
    children: [
      {
        path: PREVIEW_PATH,
        name: '公司经营总览',
        component: () => import('@/views/overviewDashboard/index.vue'),
        meta: {
          title: '公司经营总览',
          systemType: SystemTypeEnum.SAT_MANGER,
        },
      },
    ],
  },
]

/** 预览用侧边栏菜单（仅开发环境注入） */
export const previewMenus = (): AuthMenuItem[] => [
  {
    name: '经营看板',
    type: AuthMenueEnum.Menu,
    systemId: '',
    relatedType: RelatedTypeEnum.UN_RELATE,
    icon: odometerIcon,
    layoutType: LayoutTypeEnum.NORMAL_LAYOUT,
    pubFlag: false,
    systemType: SystemTypeEnum.SAT_MANGER,
    resources: [
      {
        id: 'preview-overview-dashboard',
        name: '公司经营总览',
        type: 1,
        systemId: '',
        relatedType: RelatedTypeEnum.UN_RELATE,
        icon: '',
        path: PREVIEW_PATH,
        component: 'overviewDashboard/index',
        layoutType: LayoutTypeEnum.NORMAL_LAYOUT,
        buttons: {},
        pubFlag: false,
        systemType: SystemTypeEnum.SAT_MANGER,
      },
    ],
  },
]
