import { Directive, DirectiveBinding } from 'vue'

import { RouteMeta, RouteRecordRaw } from 'vue-router'

import { RelatedTypeEnum } from '../api/sat-basic/types/ResourceTypes'

/**
 * 用法: v-auth="[code, useRoute(), satelliteId?]"
 * 例：v-auth="['删除', useRoute(), '1']"
 */
export const vAuth: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding) {
    checkAuthAndHandle(el, binding)
  },
  updated(el: HTMLElement, binding: DirectiveBinding) {
    // 当绑定值更新时重新检查权限
    checkAuthAndHandle(el, binding)
  },
}

/**
 * 检查权限并处理元素显示/隐藏
 */
function checkAuthAndHandle(el: HTMLElement, binding: DirectiveBinding) {
  const [code, route, satelliteId, tabName] = binding.value
  const hasPermission = hasAuth(code, route, satelliteId, tabName)

  if (!hasPermission) {
    // 如果没有权限，隐藏元素（而不是移除）
    el.style.display = 'none'
  } else {
    // 有权限则显示元素
    el.style.display = ''
  }
}

/**
 * 权限判断
 */
export const hasAuth = (
  code: string,
  route: Omit<RouteRecordRaw, 'redirect'>,
  satelliteId?: string,
  tabName?: string
) => {
  // if (code === '新增或编辑指令分组') {
  //   debugger
  //   console.log(route, 'route')
  // }
  let { buttons: permissions } = route.meta as RouteMeta

  const { relatedType } = route.meta as RouteMeta
  if (route?.meta?.isTabRouter) {
    if (tabName) {
      permissions = (route.meta as any)[tabName]?.buttons || {}
    } else {
      // @ts-ignore
      permissions = route.meta[satelliteId || '']?.buttons || {}
    }
  }

  let hasPermission = false
  if (relatedType === RelatedTypeEnum.SATELLITE && satelliteId) {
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
