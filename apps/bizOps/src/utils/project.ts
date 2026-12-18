import type { ProjectItem } from '@/mock/projects'

/** 预算执行率（%），未编制预算时返回 null */
export const execRate = (p: ProjectItem): number | null => {
  if (p.budgetTotal == null || p.budgetTotal === 0) return null
  return Math.round((p.budgetUsed / p.budgetTotal) * 1000) / 10
}

/** 到款率（%） */
export const receiveRate = (p: ProjectItem): number => {
  if (!p.contractAmount) return 0
  return Math.round((p.receivedAmount / p.contractAmount) * 1000) / 10
}

/** 金额格式化：万元 / 亿元 */
export const formatWan = (n: number): string => {
  if (n >= 10000) return (n / 10000).toFixed(2) + ' 亿'
  return n.toLocaleString('zh-CN') + ' 万'
}

/** 金额格式化：千分位 + 两位小数 */
export const formatAmount = (n: number): string =>
  n.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

/** 金额格式化，空值显示占位符 */
export const formatAmountOrDash = (value?: number | string | null): string => {
  if (value === undefined || value === null || value === '') return '—'
  const num = Number(value)
  if (Number.isNaN(num)) return String(value)
  return formatAmount(num)
}

/** 文本格式化，空值显示占位符 */
export const textOrDash = (value?: string | null): string =>
  value === undefined || value === null || value === '' ? '—' : value
