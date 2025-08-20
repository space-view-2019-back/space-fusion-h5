import { Directive, DirectiveBinding } from 'vue'

import { RouteMeta, RouteRecordRaw } from 'vue-router'

import { RelatedTypeEnum } from '../api/sat-basic/types/ResourceTypes'

/**
 * 用法: v-auth="[code, useRoute(), satelliteId?]"
 * 例：v-auth="['删除', useRoute(), '1']"
 */
export const vAuth: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding) {
    const checkAuth = () => {
      const [code, route, satelliteId] = binding.value

      const hasPermission = hasAuth(code, route, satelliteId)

      if (!hasPermission) {
        // 如果没有权限，移除元素
        el.parentNode?.removeChild(el)
      }
    }

    checkAuth()
  },
}

/**
 * 权限判断
 */
export const hasAuth = (
  code: string,
  route: Omit<RouteRecordRaw, 'redirect'>,
  satelliteId?: string
) => {
  const { buttons: permissions, relatedType } = route.meta as RouteMeta

  let hasPermission = false
  if (relatedType === RelatedTypeEnum.SATELLITE) {
    hasPermission = Boolean(
      satelliteId &&
        Object.prototype.hasOwnProperty.call(
          permissions,
          `${code}:${satelliteId}`
        )
    )
  } else {
    hasPermission = Boolean(
      Object.prototype.hasOwnProperty.call(permissions, code)
    )
  }

  return hasPermission
}
