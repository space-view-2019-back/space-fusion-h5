import { LayoutTypeEnum } from '@common/api/sat-basic/types/ResourceTypes'
import {
  AuthMenuItem,
  Resource,
} from '@common/api/sat-basic/types/UserModelTypes'
import { getAuthRouters } from '@common/api/sat-basic/UserModel'
import { ROUTES_KEY } from '@common/enums/CacheEnum'
import router, { constantRoutes } from '@planManage/router'
import { store, useAppStore } from '@planManage/store'
import { cloneDeep } from 'lodash-es'

import { RouteRecordRaw, RouteVO } from 'vue-router'

import { defineStore } from 'pinia'

const modules = import.meta.glob('../../views/**/**.vue')
const Layout = () => import('@common/layout/index.vue')

export const usePermissionStore = defineStore('permission', () => {
  /**
   * 应用中所有的路由列表，包括静态路由和动态路由
   */
  // const menus = ref<AuthMenuItem[]>([])
  const appStore = useAppStore()
  /**
   * 转换路由数据为组件
   */
  const transformRoutes = (routes: RouteVO[]) => {
    const asyncRoutes: RouteRecordRaw[] = []
    routes.forEach((route) => {
      const tmpRoute = { ...route } as RouteRecordRaw
      // 顶级目录，替换为 Layout 组件
      if (tmpRoute.component?.toString() == 'Layout') {
        tmpRoute.component = Layout
      } else {
        // 其他菜单，根据组件路径动态加载组件
        const component = modules[`../../views/${tmpRoute.component}.vue`]
        if (component) {
          tmpRoute.component = component
        } else {
          tmpRoute.component = modules[`../../views/error-page/404.vue`]
        }
      }

      if (tmpRoute.children) {
        tmpRoute.children = transformRoutes(route.children)
      }

      asyncRoutes.push(tmpRoute)
    })

    return asyncRoutes
  }

  const transformToRoutes = (menuData: Resource[]): RouteRecordRaw[] => {
    const layoutRoutes: RouteRecordRaw = {
      path: '/',
      name: 'layout',
      component: Layout,
      children: [],
    }
    const independentRoutes: RouteRecordRaw[] = []
    menuData.forEach((menuItem) => {
      const route: RouteRecordRaw = {
        path: menuItem.path!,
        name: menuItem.name,
        component: modules[`../../views/${menuItem.component}.vue`],
        meta: {
          ...menuItem,
          id: menuItem.id,
          buttons: menuItem.buttons,
          icon: menuItem.icon,
          pubFlag: menuItem.pubFlag,
          systemType: menuItem.systemType,
          relatedType: menuItem.relatedType,
        },
      }

      // 根据 layoutType 决定是否放在 Layout 内
      if (menuItem.layoutType === LayoutTypeEnum.NORMAL_LAYOUT) {
        layoutRoutes.children?.push(route)
      } else if (menuItem.layoutType === LayoutTypeEnum.CUSTOM_LAYOUT) {
        independentRoutes.push(route)
      }
    })

    // 如果有 layoutType === 1 的子路由，加入到根路径中
    return layoutRoutes.children?.length
      ? [layoutRoutes, ...independentRoutes]
      : independentRoutes
  }

  function generateRoutes(is404: boolean = false) {
    if (!appStore.systemId) {
      return Promise.resolve<RouteRecordRaw[]>([])
    }
    return new Promise<RouteRecordRaw[]>((resolve, reject) => {
      getAuthRouters(appStore.systemId as string)
        .then((response: any) => {
          if (!is404) {
            localStorage.setItem(ROUTES_KEY, JSON.stringify(response.info))
          }
          const routes: AuthMenuItem[] = JSON.parse(
            localStorage.getItem(ROUTES_KEY) || '[]'
          )

          appStore.menus = cloneDeep(routes).map((e) => {
            return {
              ...e,
              collapse: true,
            }
          })

          const allResources: Resource[] = []
          routes.forEach((e) => {
            if (e.layoutType == 1 && e.resources.length > 0) {
              // Tab类型，只保留第一个子菜单，其他子菜单不加入到路由里面
              const firstChild = e.resources[0]
              // @ts-ignore
              firstChild['isTabRouter'] = true
              e.resources.forEach((item: Resource) => {
                // @ts-ignore
                firstChild[item.path] = item
              })
              firstChild.systemType = e.systemType
              allResources.push(firstChild)
            } else {
              e.resources.forEach((v) => {
                if (!v.pubFlag) {
                  // pubFlag为true时，不是菜单，只是临时跳转
                  v.systemType = e.systemType
                  allResources.push(v)
                }
              })
            }
          })
          const transformRoutes = transformToRoutes(allResources)
          resolve(transformRoutes)
        })
        .catch((error: any) => {
          reject(error)
        })
    })
  }

  /**
   * 根据系统id更新路由，登录或系统切换时用
   */
  async function updateRoutes() {
    const dynamicRoutes = await generateRoutes()
    const oldRoutes = cloneDeep(router.getRoutes())
    oldRoutes.forEach((route) => {
      if (route.name && !constantRoutes.find((r) => r.name === route.name)) {
        router.removeRoute(route.name)
      }
    })

    dynamicRoutes.forEach((route: RouteRecordRaw) => {
      router.addRoute(route)
    })
  }

  return {
    transformRoutes,
    transformToRoutes,
    generateRoutes,
    updateRoutes,
  }
})

/**
 * 用于在组件外部（如在Pinia Store 中）使用 Pinia 提供的 store 实例。
 * 官方文档解释了如何在组件外部使用 Pinia Store：
 * https://pinia.vuejs.org/core-concepts/outside-component-usage.html#using-a-store-outside-of-a-component
 */
export function usePermissionStoreHook() {
  return usePermissionStore(store)
}
