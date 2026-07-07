import type { Component } from 'vue'

import type { RouteRecordNormalized } from 'vue-router'

import router from '@/router'

export interface ResolvedRouteView {
  name: string
  component: Component
  keepAlive: boolean
}

const normalizePath = (path: string) => {
  if (path.length > 1 && path.endsWith('/')) {
    return path.slice(0, -1)
  }
  return path
}

const findLayoutChildRoute = (
  routes: RouteRecordNormalized[],
  path: string
): RouteRecordNormalized | undefined => {
  const targetPath = normalizePath(path)

  for (const route of routes) {
    if (normalizePath(route.path) === targetPath && route.name) {
      return route
    }

    if (route.children?.length) {
      const child = findLayoutChildRoute(route.children, path)
      if (child) {
        return child
      }
    }
  }

  return undefined
}

export const resolveRouteByPath = (
  path: string
): ResolvedRouteView | null => {
  const matched = findLayoutChildRoute(router.getRoutes(), path)
  if (!matched?.name) {
    return null
  }

  const component =
    matched.components?.default || (matched as { component?: Component }).component

  if (!component) {
    return null
  }

  return {
    name: String(matched.name),
    component: component as Component,
    keepAlive: matched.meta?.keepAlive !== false,
  }
}
