import {
  RelatedTypeEnum,
  SystemTypeEnum,
} from '@common/api/sat-basic/types/ResourceTypes'

import 'vue-router'

declare module 'vue-router' {
  // https://router.vuejs.org/zh/guide/advanced/meta.html#typescript
  // 可以通过扩展 RouteMeta 接口来输入 meta 字段
  interface RouteMeta {
    id?: string
    buttons?: Record<string, string>
    pubFlag?: boolean
    systemId?: string
    systemType?: SystemTypeEnum
    relatedType?: RelatedTypeEnum
    /**
     * 菜单名称
     * @example 'Dashboard'
     */
    title?: string

    /**
     * 菜单图标
     * @example 'el-icon-edit'
     */
    icon?: string

    /**
     * 是否隐藏菜单项
     * true 隐藏, false 显示
     * @default false
     */
    hidden?: boolean

    /**
     * 始终显示父级菜单，即使只有一个子菜单
     * true 显示父级菜单, false 隐藏父级菜单，显示唯一子节点
     * @default false
     */
    alwaysShow?: boolean

    /**
     * 是否固定在页签上
     * true 固定, false 不固定
     * @default false
     */
    affix?: boolean

    /**
     * 是否缓存页面
     * true 缓存, false 不缓存
     * @default false
     */
    keepAlive?: boolean
  }

  interface MenuVO {
    /** 子菜单 */
    children?: MenuVO[]
    /** 组件路径 */
    component?: string
    /** ICON */
    icon?: string
    /** 菜单ID */
    id?: number
    /** 菜单名称 */
    name?: string
    /** 父菜单ID */
    parentId?: number
    /** 按钮权限标识 */
    perm?: string
    /** 跳转路径 */
    redirect?: string
    /** 路由名称 */
    routeName?: string
    /** 路由相对路径 */
    routePath?: string
    /** 菜单排序(数字越小排名越靠前) */
    sort?: number
    /** 菜单 */
    type?: MenuTypeEnum
    /** 菜单是否可见(1:显示;0:隐藏) */
    visible?: number
  }
  interface Meta {
    /** 【目录】只有一个子路由是否始终显示 */
    alwaysShow?: boolean
    /** 是否隐藏(true-是 false-否) */
    hidden?: boolean
    /** ICON */
    icon?: string
    /** 【菜单】是否开启页面缓存 */
    keepAlive?: boolean
    /** 路由title */
    title?: string
  }
  interface RouteVO {
    /** 子路由列表 */
    children: RouteVO[]
    /** 组件路径 */
    component?: string
    /** 路由属性 */
    meta?: Meta
    /** 路由名称 */
    name?: string
    /** 路由路径 */
    path?: string
    /** 跳转链接 */
    redirect?: string
  }
}
