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
