import type { BudgetStatus, RunStatus, SelectOption } from './types'

export const BUDGET_YEAR = 2026
export const DEPARTMENT = '市场经营部'
/** 原始金额单位 */
export const CURRENCY_UNIT = '元'
/** 项目节点深度（相对根企业节点） */
export const PROJECT_DEPTH = 3
/** 进度落后阈值 */
export const DELAY_THRESHOLD = 0.2

export const BUDGET_STATUS_META: Record<
  BudgetStatus,
  { label: string; tagType: 'info' | 'danger' | 'success'; color: string }
> = {
  'no-budget': {
    label: '无预算',
    tagType: 'info',
    color: 'var(--text-placeholder)',
  },
  overspend: {
    label: '超支',
    tagType: 'danger',
    color: 'var(--error-color)',
  },
  surplus: {
    label: '结余',
    tagType: 'success',
    color: 'var(--success-color)',
  },
}

export const RUN_STATUS_META: Record<
  RunStatus,
  { label: string; tagType: 'info' | 'primary' | 'success' | 'warning' | 'danger' }
> = {
  'not-started': { label: '未启动', tagType: 'info' },
  running: { label: '执行中', tagType: 'primary' },
  completed: { label: '已完成', tagType: 'success' },
  paused: { label: '已暂停', tagType: 'warning' },
  delayed: { label: '已延期', tagType: 'danger' },
}

export const BUDGET_STATUS_OPTIONS: SelectOption[] = [
  { label: '全部', value: 'all' },
  { label: '超支', value: 'overspend' },
  { label: '无预算', value: 'no-budget' },
  { label: '结余', value: 'surplus' },
]

export const RUN_STATUS_OPTIONS: SelectOption[] = [
  { label: '全部', value: 'all' },
  { label: '执行中', value: 'running' },
  { label: '已完成', value: 'completed' },
  { label: '未启动', value: 'not-started' },
  { label: '已暂停', value: 'paused' },
  { label: '已延期', value: 'delayed' },
]
