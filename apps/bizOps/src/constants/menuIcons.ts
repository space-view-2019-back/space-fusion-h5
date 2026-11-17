import {
  ChatDotRound,
  Checked,
  Clock,
  DataLine,
  Document,
  Flag,
  List,
  Medal,
  Menu,
  Money,
  Monitor,
  Notebook,
  Odometer,
  Refresh,
  RefreshRight,
  Setting,
  TrendCharts,
  User,
  Wallet,
} from '@element-plus/icons-vue'

import type { Component } from 'vue'

/**
 * 菜单图标映射：后端菜单未给子项配置图标时，按菜单名匹配，
 * 保证同一分组内各项图标语义对应、彼此不同。
 */
const menuIcons: Record<string, Component> = {
  工作台: Monitor,
  AI智能助手: ChatDotRound,
  审批中心: Checked,
  总览: Odometer,
  驾驶舱: DataLine,
  项目管理: Document,
  合同节点: List,
  合同: Medal,
  进展: Flag,
  预算: Notebook,
  调拨: Refresh,
  工时查询: TrendCharts,
  工时: Clock,
  支出: Money,
  同步: RefreshRight,
  配置: Setting,
  角色管理: User,
  用户管理: User,
  菜单管理: Menu,
  收款: Wallet,
  到款: Wallet,
}

/**
 * 按菜单名取图标：先精确匹配，再取最长关键词包含匹配
 * （如「合同节点调整履历」命中「合同节点」而非「合同」）
 */
export const resolveMenuIcon = (name: string): Component | undefined => {
  const exact = menuIcons[name]
  if (exact) {
    return exact
  }

  const keyword = Object.keys(menuIcons)
    .filter((key) => name.includes(key))
    .sort((a, b) => b.length - a.length)[0]

  return keyword ? menuIcons[keyword] : undefined
}
