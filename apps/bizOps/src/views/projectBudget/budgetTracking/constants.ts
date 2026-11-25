import type { BudgetStatus, RunStatus, SelectOption } from './types'

export const BUDGET_YEAR = 2026
export const DEPARTMENT = '市场经营部'
/** 金额单位（接口已返回万元） */
export const CURRENCY_UNIT = '万元'
/** 进度落后阈值（仅 mock/tree 兼容） */
export const DELAY_THRESHOLD = 0.2

/** 项目类型：与 /budget-execution/list 的 projectType 对齐 */
export const PROJECT_TYPE = {
  PRE_RESEARCH: 1,
  MODEL: 2,
} as const

export const CATEGORY_OPTIONS: SelectOption[] = [
  { label: '市场开拓', value: String(PROJECT_TYPE.PRE_RESEARCH) },
  { label: '签约转换', value: String(PROJECT_TYPE.MODEL) },
]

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

/** 执行状态：1-未开始，2-未执行，3-执行中，4-已完成 */
export const RUN_STATUS_META: Record<
  RunStatus,
  {
    label: string
    tagType: 'info' | 'primary' | 'success' | 'warning' | 'danger'
  }
> = {
  'not-started': { label: '未开始', tagType: 'info' },
  'not-executed': { label: '未执行', tagType: 'warning' },
  running: { label: '执行中', tagType: 'primary' },
  completed: { label: '已完成', tagType: 'success' },
}

export const BUDGET_STATUS_OPTIONS: SelectOption[] = [
  { label: '全部', value: 'all' },
  { label: '超支', value: 'overspend' },
  { label: '无预算', value: 'no-budget' },
  { label: '结余', value: 'surplus' },
]

export const RUN_STATUS_OPTIONS: SelectOption[] = [
  { label: '全部', value: 'all' },
  { label: '未开始', value: 'not-started' },
  { label: '未执行', value: 'not-executed' },
  { label: '执行中', value: 'running' },
  { label: '已完成', value: 'completed' },
]

/** 接口 execStatus → 页面 RunStatus */
export const EXEC_STATUS_MAP: Record<number, RunStatus> = {
  1: 'not-started',
  2: 'not-executed',
  3: 'running',
  4: 'completed',
}
