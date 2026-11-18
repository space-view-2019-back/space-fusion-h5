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

/** 项目看板驾驶舱路径 */
const COCKPIT_PATH = '/cockpit'

const odometerIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><path fill="currentColor" d="M512 896a384 384 0 1 0 0-768 384 384 0 0 0 0 768m0 64a448 448 0 1 1 0-896 448 448 0 0 1 0 896m0-192a256 256 0 1 1 0-512 256 256 0 0 1 0 512m0 64a192 192 0 1 0 0-384 192 192 0 0 0 0 384m58-269a96 96 0 1 1 0-192 96 96 0 0 1 0 192m-16 152 188-104 32 58-188 104z"/></svg>`

const icon = (d: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="${d}"/></svg>`

const folderIcon = icon(
  'M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z'
)
const docIcon = icon(
  'M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 1.5V9h5.5L13 3.5z'
)
const chartIcon = icon(
  'M3 3h18v2H3V3zm2 4h3v12H5V7zm5 0h3v8h-3V7zm5 0h4v14h-4V7z'
)
const clockIcon = icon(
  'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5v5.6l4 2.4-1 1.6-5-3V7h2z'
)
const moneyIcon = icon(
  'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5h-2v1.2c-1.2.2-2.2 1-2.5 2.2l1.7.7c.2-.6.8-1 1.5-1 .9 0 1.4.4 1.4 1 0 .7-.6 1-1.7 1.3-1.6.4-2.9 1-2.9 2.7 0 1.3.9 2.3 2.5 2.6V19h2v-1.3c1.5-.2 2.6-1.1 2.9-2.5l-1.8-.5c-.2.7-.8 1.1-1.6 1.1-1 0-1.5-.4-1.5-1.1 0-.7.7-1 1.8-1.3 1.6-.4 2.8-1.1 2.8-2.7 0-1.3-1-2.2-2.6-2.5V7z'
)
const gearIcon = icon(
  'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm9.4 4c0 .5 0 1-.1 1.5l2 1.6-2 3.4-2.4-1a7.7 7.7 0 0 1-2.6 1.5L16 22h-4l-.4-2.9a7.7 7.7 0 0 1-2.6-1.5l-2.4 1-2-3.4 2-1.6a8 8 0 0 1 0-3L4.7 8.9l2-3.4 2.4 1a7.7 7.7 0 0 1 2.6-1.5L12 2h4l.4 2.9c.9.3 1.8.8 2.6 1.5l2.4-1 2 3.4-2 1.6c.1.5.1 1 .1 1.6z'
)
const boardIcon = icon(
  'M3 3h8v8H3V3zm10 0h8v5h-8V3zM3 13h8v8H3v-8zm10-3h8v11h-8V10z'
)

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

/** 已实现页面的预览路由（其余菜单项仅作占位，点进去仍可能 404） */
const previewPageRoutes = [
  {
    path: PREVIEW_PATH,
    name: '公司经营总览',
    component: () => import('@/views/overviewDashboard/index.vue'),
  },
  {
    path: COCKPIT_PATH,
    name: '项目看板驾驶舱',
    component: () => import('@/views/projectCockpit/index.vue'),
  },
  {
    path: '/workbench',
    name: '我的工作台',
    component: () => import('@/views/workbench/myWorkbench/index.vue'),
  },
  {
    path: '/ai-assistant',
    name: 'AI智能助手',
    component: () => import('@/views/workbench/aiAssistant/index.vue'),
  },
  {
    path: '/approvals',
    name: '审批中心',
    component: () => import('@/views/workbench/approvalCenter/index.vue'),
  },
] as const

const previewEntryPaths = new Set<string>(previewPageRoutes.map((r) => r.path))

/** 目标路径是否为可预览的页面（含已进入预览模式后的二次跳转） */
export const isPreviewPath = (path: string) =>
  enabled || previewEntryPaths.has(path) || path.startsWith(PREVIEW_PATH)

/** 预览用路由（仅开发环境注册） */
export const previewRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    component: Layout,
    children: previewPageRoutes.map((route) => ({
      ...route,
      meta: {
        title: route.name,
        systemType: SystemTypeEnum.SAT_MANGER,
      },
    })),
  },
]

const makeResource = (
  id: string,
  name: string,
  path: string,
  component = 'overviewDashboard/index'
) => ({
  id,
  name,
  type: 1,
  systemId: '',
  relatedType: RelatedTypeEnum.UN_RELATE,
  icon: '',
  path,
  component,
  layoutType: LayoutTypeEnum.NORMAL_LAYOUT,
  buttons: {},
  pubFlag: false,
  systemType: SystemTypeEnum.SAT_MANGER,
})

const makeMenu = (
  name: string,
  groupIcon: string,
  children: { id: string; name: string; path: string; component?: string }[]
): AuthMenuItem => ({
  name,
  type: AuthMenueEnum.Menu,
  systemId: '',
  relatedType: RelatedTypeEnum.UN_RELATE,
  icon: groupIcon,
  layoutType: LayoutTypeEnum.NORMAL_LAYOUT,
  pubFlag: false,
  systemType: SystemTypeEnum.SAT_MANGER,
  resources: children.map((c) =>
    makeResource(c.id, c.name, c.path, c.component)
  ),
})

/** 预览用侧边栏菜单（仅开发环境注入） */
export const previewMenus = (): AuthMenuItem[] => [
  makeMenu('我的工作台', boardIcon, [
    {
      id: 'preview-workbench',
      name: '我的工作台',
      path: '/workbench',
      component: 'workbench/myWorkbench/index',
    },
    {
      id: 'preview-ai',
      name: 'AI智能助手',
      path: '/ai-assistant',
      component: 'workbench/aiAssistant/index',
    },
    {
      id: 'preview-approvals',
      name: '审批中心',
      path: '/approvals',
      component: 'workbench/approvalCenter/index',
    },
  ]),
  makeMenu('经营看板', odometerIcon, [
    {
      id: 'preview-overview-dashboard',
      name: '公司经营总览',
      path: PREVIEW_PATH,
      component: 'overviewDashboard/index',
    },
    {
      id: 'preview-cockpit',
      name: '项目看板驾驶舱',
      path: COCKPIT_PATH,
      component: 'projectCockpit/index',
    },
  ]),
  makeMenu('项目与合同管理', docIcon, [
    { id: 'preview-projects', name: '项目管理', path: '/projects' },
    { id: 'preview-contracts', name: '合同与收付款管理', path: '/contracts' },
    {
      id: 'preview-contract-node',
      name: '合同节点调整履历',
      path: '/contract-node-history',
    },
    { id: 'preview-progress', name: '项目进展上报', path: '/progress' },
  ]),
  makeMenu('预算管理', chartIcon, [
    { id: 'preview-budget', name: '项目预算', path: '/budget/project' },
    {
      id: 'preview-budget-allocate',
      name: '调拨与履约',
      path: '/budget/allocate',
    },
  ]),
  makeMenu('工时管理', clockIcon, [
    { id: 'preview-hours-mine', name: '我的工时', path: '/hours/mine' },
    { id: 'preview-hours-query', name: '工时查询', path: '/hours/query' },
  ]),
  makeMenu('外部对接', moneyIcon, [
    { id: 'preview-finance', name: '财务支出', path: '/finance' },
    { id: 'preview-sync-log', name: '同步日志', path: '/sync-log' },
  ]),
  makeMenu('系统配置', gearIcon, [
    { id: 'preview-system-config', name: '基础配置', path: '/system/config' },
  ]),
]
