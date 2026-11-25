import type { BudgetExecutionRowVO } from '@/api/budget-execution'

import { EXEC_STATUS_MAP } from '../constants'
import type { BudgetStatus, ProjectRow, RunStatus } from '../types'

export const resolveBudgetStatus = (
  budget: number | null,
  executed: number | null
): BudgetStatus => {
  if (!budget) return 'no-budget'
  return (executed ?? 0) > budget ? 'overspend' : 'surplus'
}

export const mapExecStatus = (execStatus?: number): RunStatus | undefined => {
  if (execStatus == null) return undefined
  return EXEC_STATUS_MAP[execStatus]
}

/** 接口行 → 页面行 */
export const mapExecutionRow = (row: BudgetExecutionRowVO): ProjectRow => {
  const budget = row.budgetAmount ?? null
  const executed = row.execAmount ?? null
  const year = row.budgetYear ?? 0
  const code =
    row.projectId != null
      ? `${row.projectId}_${year}`
      : `${row.projectNumber ?? row.index ?? ''}_${year}`

  return {
    code,
    name: row.projectName ?? '',
    displayName: row.projectFullName || row.projectName || '',
    year,
    fullName: row.projectFullName || row.projectName || '',
    ownerPath: row.projectTypeLabel ?? '',
    projectType: row.projectType,
    projectNumber: row.projectNumber,
    budget,
    executed,
    variance: row.balanceAmount ?? null,
    rate: row.execRate ?? null,
    budgetStatus: resolveBudgetStatus(budget, executed),
    runStatus: mapExecStatus(row.execStatus),
    children: [],
  }
}
