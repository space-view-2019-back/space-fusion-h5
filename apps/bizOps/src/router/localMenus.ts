import {
  LayoutTypeEnum,
  RelatedTypeEnum,
  ResourceType,
  SystemTypeEnum,
} from '@common/api/sat-basic/types/ResourceTypes'
import {
  AuthMenueEnum,
  AuthMenuItem,
  Resource,
} from '@common/api/sat-basic/types/UserModelTypes'

/** 经营总览大屏路由路径 */
export const BUSINESS_DASHBOARD_PATH = '/business-dashboard'

const odometerIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><path fill="currentColor" d="M512 896a384 384 0 1 0 0-768 384 384 0 0 0 0 768m0 64a448 448 0 1 1 0-896 448 448 0 0 1 0 896"/><path fill="currentColor" d="M192 512a320 320 0 1 1 640 0 32 32 0 1 1-64 0 256 256 0 1 0-512 0 32 32 0 0 1-64 0"/><path fill="currentColor" d="M570.432 627.84A96 96 0 1 1 509.568 608l60.992-187.776A32 32 0 1 1 631.424 440l-60.992 187.776zM502.08 734.464a32 32 0 1 0 19.84-60.928 32 32 0 0 0-19.84 60.928"/></svg>`

/**
 * 前端内置菜单：不依赖后端资源配置的页面。
 * 与后端菜单合并后，路由与侧边栏入口由同一份定义生成。
 */
export const localMenuGroups: AuthMenuItem[] = [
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
        id: 'local-business-dashboard',
        name: '公司经营总览',
        type: ResourceType.MENU,
        systemId: '',
        relatedType: RelatedTypeEnum.UN_RELATE,
        icon: '',
        path: BUSINESS_DASHBOARD_PATH,
        component: 'overviewDashboard/index',
        layoutType: LayoutTypeEnum.NORMAL_LAYOUT,
        buttons: {},
        pubFlag: false,
        systemType: SystemTypeEnum.SAT_MANGER,
      },
    ],
  },
]

/**
 * 合并前端内置菜单到后端菜单：
 * 优先挂到同名的后端菜单分组下；后端没有同名分组时新建分组，
 * 并沿用后端菜单的系统类型，保证侧边栏分组过滤条件一致。
 */
export function mergeLocalMenus(menus: AuthMenuItem[]) {
  localMenuGroups.forEach((local) => {
    const target = menus.find(
      (menu) =>
        menu.name === local.name &&
        menu.layoutType === LayoutTypeEnum.NORMAL_LAYOUT
    )
    if (target) {
      local.resources.forEach((resource) => {
        if (target.resources.some((item) => item.path === resource.path)) {
          return
        }
        target.resources.push({
          ...resource,
          systemType: target.systemType,
        })
      })
      return
    }
    const systemType = menus[0]?.systemType ?? local.systemType
    menus.push({
      ...local,
      systemType,
      resources: local.resources.map((resource) => ({
        ...resource,
        systemType,
      })),
    })
  })
}

/** 从菜单分组中收集可生成路由的资源 */
export function collectResources(menus: AuthMenuItem[]): Resource[] {
  const resources: Resource[] = []
  menus.forEach((menu) => {
    if (menu.layoutType === 1 && menu.resources.length > 0) {
      // Tab类型，只保留第一个子菜单，其他子菜单不加入到路由里面
      const firstChild = menu.resources[0]
      firstChild.systemType = menu.systemType
      resources.push(firstChild)
    } else {
      menu.resources.forEach((resource) => {
        if (!resource.pubFlag) {
          resource.systemType = menu.systemType
          resources.push(resource)
        }
      })
    }
  })
  return resources
}
