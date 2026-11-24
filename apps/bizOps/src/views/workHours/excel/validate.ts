import { MONTH_HOURS_LIMIT, TOTAL_TOLERANCE } from '../constants'
import type {
  GrandTotalRow,
  SubtotalRow,
  WorkHoursColumn,
  WorkHoursIssue,
  WorkHoursRow,
  WorkHoursSheet,
} from '../types'
import { formatHours } from '../utils'

const columnIndexes = (columns: WorkHoursColumn[]) => ({
  projects: columns
    .map((c, i) => (c.kind === 'project' ? i : -1))
    .filter((i) => i >= 0),
  categories: columns
    .map((c, i) => (c.kind === 'category' ? i : -1))
    .filter((i) => i >= 0),
  nonProject: columns.findIndex((c) => c.kind === 'nonProjectTotal'),
  total: columns.findIndex((c) => c.kind === 'total'),
})

const sumOf = (row: WorkHoursRow, indexes: number[]): number =>
  indexes.reduce((acc, i) => acc + (row.hours[i] ?? 0), 0)

const isClose = (a: number, b: number): boolean =>
  Math.abs(a - b) <= TOTAL_TOLERANCE

/** 校验单个工作表 */
export const validateSheet = (
  sheet: WorkHoursSheet,
  subtotals: SubtotalRow[],
  grandTotal?: GrandTotalRow
): WorkHoursIssue[] => {
  const issues: WorkHoursIssue[] = []
  const { projects, categories, nonProject, total } = columnIndexes(
    sheet.columns
  )
  const base = { sheetName: sheet.sheetName }

  const seenTitles = new Map<string, number>()
  sheet.columns.forEach((column, index) => {
    const key = column.title.replace(/\s+/g, '')
    const count = seenTitles.get(key) ?? 0
    seenTitles.set(key, count + 1)
    if (count === 1) {
      issues.push({
        ...base,
        level: 'warning',
        code: 'COLUMN_TITLE_DUPLICATED',
        rowNo: 0,
        col: column.col,
        columnTitle: column.title,
        message: `列「${column.title}」在表头中出现多次，导出时将无法区分，请确认列名是否写错。`,
      })
    }
  })

  const nameCount = new Map<string, number>()
  sheet.rows.forEach((row) => {
    const rowBase = {
      ...base,
      rowNo: row.rowNo,
      dept: row.dept,
      name: row.name,
    }

    sheet.columns.forEach((column, index) => {
      const value = row.hours[index]
      if (value !== null && value !== undefined && value < 0) {
        issues.push({
          ...rowBase,
          level: 'error',
          code: 'CELL_NEGATIVE',
          col: column.col,
          columnTitle: column.title,
          message: `第 ${row.rowNo} 行「${column.title}」的工时为负数（${formatHours(value)}），工时不能为负，请修正后重新导入。`,
        })
      }
    })

    const categorySum = sumOf(row, categories)
    const nonProjectValue = nonProject >= 0 ? row.hours[nonProject] : null
    if (
      nonProjectValue !== null &&
      nonProjectValue !== undefined &&
      categories.length > 0 &&
      !isClose(categorySum, nonProjectValue)
    ) {
      issues.push({
        ...rowBase,
        level: 'error',
        code: 'NON_PROJECT_MISMATCH',
        columnTitle: sheet.columns[nonProject]?.title,
        message: `第 ${row.rowNo} 行非项目工时合计为 ${formatHours(nonProjectValue)}，但各类别工时相加为 ${formatHours(categorySum)}，请核对后重新导入。`,
      })
    }

    const totalValue = total >= 0 ? row.hours[total] : null
    if (totalValue !== null && totalValue !== undefined) {
      const projectSum = sumOf(row, projects)
      const expected =
        projectSum +
        (nonProjectValue !== null && nonProjectValue !== undefined
          ? nonProjectValue
          : categorySum)
      if (!isClose(expected, totalValue)) {
        issues.push({
          ...rowBase,
          level: 'error',
          code: 'TOTAL_MISMATCH',
          columnTitle: sheet.columns[total]?.title,
          message: `第 ${row.rowNo} 行合计为 ${formatHours(totalValue)}，但各项工时相加为 ${formatHours(expected)}，请核对后重新导入。`,
        })
      }
      if (totalValue > MONTH_HOURS_LIMIT) {
        issues.push({
          ...rowBase,
          level: 'warning',
          code: 'HOURS_OVER_LIMIT',
          columnTitle: sheet.columns[total]?.title,
          message: `第 ${row.rowNo} 行合计 ${formatHours(totalValue)} 小时，超过月度上限 ${MONTH_HOURS_LIMIT} 小时，请确认是否重复填报。`,
        })
      }
    }

    if (row.dept && row.name) {
      const key = JSON.stringify([row.dept, row.name])
      const count = nameCount.get(key) ?? 0
      nameCount.set(key, count + 1)
      if (count === 1) {
        issues.push({
          ...rowBase,
          level: 'warning',
          code: 'NAME_DUPLICATED',
          message: `「${row.dept}」中「${row.name}」重复出现，请确认是否为同一条记录。`,
        })
      }
    }
  })

  subtotals.forEach((subtotal) => {
    const deptRows = sheet.rows.filter((row) => row.dept === subtotal.dept)
    if (!deptRows.length) return
    if (subtotal.total !== null && subtotal.total !== undefined && total >= 0) {
      const expected = deptRows.reduce(
        (acc, row) => acc + (row.hours[total] ?? 0),
        0
      )
      if (!isClose(expected, subtotal.total)) {
        issues.push({
          ...base,
          level: 'error',
          code: 'SUBTOTAL_MISMATCH',
          rowNo: subtotal.rowNo,
          dept: subtotal.dept,
          message: `第 ${subtotal.rowNo} 行「${subtotal.dept}小计」为 ${formatHours(subtotal.total)}，但该部门明细相加为 ${formatHours(expected)}，请核对后重新导入。`,
        })
      }
    }
  })

  if (
    grandTotal &&
    total >= 0 &&
    grandTotal.total !== null &&
    grandTotal.total !== undefined
  ) {
    const expected = sheet.rows.reduce(
      (acc, row) => acc + (row.hours[total] ?? 0),
      0
    )
    if (!isClose(expected, grandTotal.total)) {
      issues.push({
        ...base,
        level: 'error',
        code: 'GRAND_TOTAL_MISMATCH',
        rowNo: grandTotal.rowNo,
        message: `第 ${grandTotal.rowNo} 行「合计」为 ${formatHours(grandTotal.total)}，但全部人员工时相加为 ${formatHours(expected)}，请核对后重新导入。`,
      })
    }
  }

  return issues
}
