import type { Router } from 'vue-router'

/**
 * 按后台菜单名取路由地址。动态路由的路由名即后台菜单名，
 * 后台未下发该菜单时返回 undefined。
 */
export const getMenuPathByName = (
  router: Router,
  menuName: string
): string | undefined =>
  router.getRoutes().find((route) => route.name === menuName)?.path
