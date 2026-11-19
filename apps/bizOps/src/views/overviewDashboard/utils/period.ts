/** 统计周期的定义与区间计算 */

/** 周期筛选项，顺序即展示顺序 */
export const PERIOD_OPTIONS = [
  { value: 'all', label: '全部' },
  { value: 'month', label: '本月' },
  { value: 'quarter', label: '本季' },
  { value: 'year', label: '本年' },
  { value: 'lastYear', label: '上一年' },
] as const

/** 统计周期 */
export type PeriodKey = (typeof PERIOD_OPTIONS)[number]['value']

/** 闭区间，日期格式 YYYY-MM-DD */
export interface DateRange {
  start: string
  end: string
}

/** 周期名称 */
export const periodLabel = (period: PeriodKey): string => {
  const option = PERIOD_OPTIONS.find((o) => o.value === period)
  if (!option) throw new Error(`未知统计周期：${period}`)
  return option.label
}

const pad = (n: number) => String(n).padStart(2, '0')

const daysOfMonth = (year: number, month: number) =>
  new Date(year, month, 0).getDate()

const capEnd = (end: string, baseDate: string) =>
  end > baseDate ? baseDate : end

/** 计算周期相对基准日的区间 */
export const periodRange = (
  period: PeriodKey,
  baseDate: string,
  historyStart: string
): DateRange => {
  const [year, month] = baseDate.split('-').map(Number)
  const quarterStartMonth = Math.floor((month - 1) / 3) * 3 + 1

  switch (period) {
    case 'month':
      return {
        start: `${year}-${pad(month)}-01`,
        end: capEnd(
          `${year}-${pad(month)}-${pad(daysOfMonth(year, month))}`,
          baseDate
        ),
      }
    case 'quarter':
      return {
        start: `${year}-${pad(quarterStartMonth)}-01`,
        end: capEnd(
          `${year}-${pad(quarterStartMonth + 2)}-${pad(
            daysOfMonth(year, quarterStartMonth + 2)
          )}`,
          baseDate
        ),
      }
    case 'year':
      return {
        start: `${year}-01-01`,
        end: capEnd(`${year}-12-31`, baseDate),
      }
    case 'lastYear':
      return {
        start: `${year - 1}-01-01`,
        end: `${year - 1}-12-31`,
      }
    case 'all':
      return { start: historyStart, end: baseDate }
  }
}

/** 日期是否落在区间内 */
export const isInRange = (date: string, range: DateRange): boolean =>
  date >= range.start && date <= range.end

/** 月份坐标轴标签，跨年序列带上年份 */
export const monthLabel = (date: string, multiYear: boolean): string => {
  const [year, month] = date.split('-')
  return multiYear
    ? `${year.slice(2)}/${Number(month)}月`
    : `${Number(month)}月`
}
