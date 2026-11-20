import type { BudgetStatus, RunStatus } from '../types'
import { BUDGET_STATUS_META, RUN_STATUS_META } from '../constants'

/** 元 → 万元展示 */
export const formatAmount = (val: number | null | undefined, digits = 2) => {
  if (val === null || val === undefined) return '—'
  return (val / 1e4).toLocaleString('zh-CN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

export const formatRate = (val: number | null | undefined, digits = 2) => {
  if (val === null || val === undefined) return '—'
  return `${(val * 100).toFixed(digits)}%`
}

export const ratePercent = (val: number | null | undefined) => {
  if (val === null || val === undefined) return 0
  return Math.min(Math.round(val * 100), 100)
}

export const budgetStatusLabel = (status: BudgetStatus) =>
  BUDGET_STATUS_META[status].label

export const budgetStatusTagType = (status: BudgetStatus) =>
  BUDGET_STATUS_META[status].tagType

export const budgetStatusColor = (status: BudgetStatus) =>
  BUDGET_STATUS_META[status].color

export const runStatusLabel = (status: RunStatus) =>
  RUN_STATUS_META[status].label

export const runStatusTagType = (status: RunStatus) =>
  RUN_STATUS_META[status].tagType

export const escapeCsvCell = (val: unknown) => {
  const text = String(val ?? '')
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}
