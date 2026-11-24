/** 区间统计的聚合口径 */
import type {
  CashflowPoint,
  CategoryItem,
  ExploreStats,
  FormalStats,
  MonthStats,
  RangeStats,
} from '../hooks/types'
import { EXPLORE_CATEGORIES, FORMAL_CATEGORIES } from '../hooks/types'
import { monthInRange } from './period'
import type { DateRange } from './period'

/** 分类构成按名称累加，零值分类不进环形图 */
const toCategory = <T extends string>(
  names: readonly T[],
  sources: Record<T, number>[]
): CategoryItem[] =>
  names
    .map((name) => ({
      name,
      value: sources.reduce((sum, row) => sum + row[name], 0),
    }))
    .filter((item) => item.value > 0)

/** 区间统计：月度明细与现金流按月份累加 */
export const rangeStats = (
  months: Record<string, MonthStats>,
  cashflow: CashflowPoint[],
  range: DateRange
): RangeStats => {
  const rows = Object.entries(months)
    .filter(([month]) => monthInRange(month, range))
    .map(([, stats]) => stats)

  const formal = rows.reduce<FormalStats>(
    (acc, row) => ({
      total: acc.total + row.formal.total,
      active: acc.active + row.formal.active,
      paused: acc.paused + row.formal.paused,
      terminated: acc.terminated + row.formal.terminated,
      finished: acc.finished + row.formal.finished,
    }),
    { total: 0, active: 0, paused: 0, terminated: 0, finished: 0 }
  )

  const explore = rows.reduce<ExploreStats>(
    (acc, row) => ({
      total: acc.total + row.explore.total,
      converted: acc.converted + row.explore.converted,
      running: acc.running + row.explore.running,
      paused: acc.paused + row.explore.paused,
      terminated: acc.terminated + row.explore.terminated,
      preliminary: acc.preliminary + row.explore.preliminary,
    }),
    {
      total: 0,
      converted: 0,
      running: 0,
      paused: 0,
      terminated: 0,
      preliminary: 0,
    }
  )

  const cash = cashflow.filter((point) =>
    monthInRange(point.date.slice(0, 7), range)
  )

  return {
    formal,
    explore,
    formalCategory: toCategory(
      FORMAL_CATEGORIES,
      rows.map((row) => row.formalCategory)
    ),
    exploreCategory: toCategory(
      EXPLORE_CATEGORIES,
      rows.map((row) => row.exploreCategory)
    ),
    contractTotal: rows.reduce((sum, row) => sum + row.contractTotal, 0),
    planReceive: rows.reduce((sum, row) => sum + row.planReceive, 0),
    receivedTotal: cash.reduce((sum, point) => sum + point.receive, 0),
    financeExpenseTotal: cash.reduce((sum, point) => sum + point.expense, 0),
  }
}
