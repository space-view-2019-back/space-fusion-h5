import {
  Aim,
  Avatar,
  ChatDotRound,
  Checked,
  Clock,
  Collection,
  Compass,
  DataAnalysis,
  DataBoard,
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
  Postcard,
  Refresh,
  RefreshRight,
  Setting,
  Tickets,
  Tools,
  TrendCharts,
  User,
  UserFilled,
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
  项目运行概览: DataLine,
  收入计划与执行跟踪: Tickets,
  收付款计划报表: DataAnalysis,
  收入计划: Tickets,
  执行跟踪: Aim,
  经营管理大屏: DataBoard,
  大屏: DataBoard,
  项目管理: Document,
  市场开拓: Compass,
  在研项目: Collection,
  合同节点: List,
  合同: Medal,
  进展: Flag,
  预算: Notebook,
  调拨: Refresh,
  工时查询: TrendCharts,
  工时导入: Clock,
  工时: Clock,
  支出: Money,
  同步: RefreshRight,
  配置: Setting,
  系统配置: Setting,
  系统管理: Tools,
  角色管理: User,
  用户管理: UserFilled,
  用户档案: Postcard,
  团队管理: Avatar,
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

/** 需要保留原意的颜色值：none 表示不填充，currentColor 表示跟随文字色 */
const isSemanticColor = (value: string) => {
  const normalized = value.trim().toLowerCase()
  return (
    normalized === 'none' ||
    normalized === 'currentcolor' ||
    normalized === 'transparent' ||
    normalized.startsWith('url(')
  )
}

/**
 * 归一化后端下发的菜单图标 SVG：
 * - 硬编码颜色统一替换为 currentColor，图标跟随菜单项文字色，避免白底白图标
 * - 去掉根节点上的宽高，图标尺寸由样式统一控制
 */
export const normalizeMenuIconSvg = (svg: string): string => {
  if (!svg) {
    return ''
  }

  const recolored = svg
    .replace(
      /(^|[\s;])(fill|stroke)\s*=\s*(["'])([^"']*)\3/gi,
      (matched, prefix: string, attr: string, _quote: string, value: string) =>
        isSemanticColor(value) ? matched : `${prefix}${attr}="currentColor"`
    )
    .replace(
      /(^|[\s;"'{])(fill|stroke)\s*:\s*([^;"'}]+)/gi,
      (matched, prefix: string, attr: string, value: string) =>
        isSemanticColor(value) ? matched : `${prefix}${attr}:currentColor`
    )

  return recolored.replace(/<svg\b[^>]*>/i, (tag) =>
    tag
      .replace(/\s(?:width|height)\s*=\s*(["'])[^"']*\1/gi, '')
      .replace(/(?:width|height)\s*:\s*[^;"']+/gi, '')
  )
}
