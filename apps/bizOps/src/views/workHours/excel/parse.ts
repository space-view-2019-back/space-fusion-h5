import * as XLSX from 'xlsx'

import {
  HEADER_DEPT,
  HEADER_NAME,
  HEADER_NON_PROJECT,
  HEADER_SEQ,
  HEADER_TOTAL,
} from '../constants'
import type {
  GrandTotalRow,
  SubtotalRow,
  WorkHoursColumn,
  WorkHoursIssue,
  WorkHoursParseResult,
  WorkHoursRow,
  WorkHoursSheet,
} from '../types'
import {
  parseHoursCell,
  parsePeriodFromSheetName,
  parsePeriodFromTitle,
  periodMonthRange,
  trimText,
} from '../utils'
import { validateSheet } from './validate'

const cellText = (
  ws: XLSX.WorkSheet,
  rowIdx: number,
  colIdx: number
): string => {
  const cell = ws[XLSX.utils.encode_cell({ r: rowIdx, c: colIdx })]
  if (!cell || cell.v === undefined || cell.v === null) return ''
  if (cell.t === 'n') return String(cell.v)
  if (cell.v instanceof Date) return cell.v.toISOString().slice(0, 10)
  return trimText(cell.v)
}

const isHiddenSheet = (workbook: XLSX.WorkBook, index: number): boolean => {
  const meta = workbook.Workbook?.Sheets?.[index]
  return Boolean(meta && meta.Hidden)
}

interface SheetParseOutput {
  sheet?: WorkHoursSheet
  issues: WorkHoursIssue[]
  subtotals: SubtotalRow[]
  grandTotal?: GrandTotalRow
  /** 是否识别到表头（用于区分「文件格式不对」与「空表」） */
  headerFound: boolean
}

const parseSheet = (
  sheetName: string,
  ws: XLSX.WorkSheet
): SheetParseOutput => {
  const issues: WorkHoursIssue[] = []
  const subtotals: SubtotalRow[] = []
  const ref = ws['!ref']
  if (!ref) return { issues, subtotals, headerFound: false }

  const range = XLSX.utils.decode_range(ref)

  let headerRowIdx = -1
  const headerScanLimit = Math.min(range.e.r, range.s.r + 10)
  for (let r = range.s.r; r <= headerScanLimit && headerRowIdx < 0; r++) {
    for (let c = range.s.c; c <= Math.min(range.e.c, range.s.c + 5); c++) {
      if (cellText(ws, r, c).includes(HEADER_DEPT)) {
        headerRowIdx = r
        break
      }
    }
  }
  if (headerRowIdx < 0) {
    issues.push({
      level: 'error',
      code: 'SHEET_HEADER_MISSING',
      sheetName,
      rowNo: 0,
      message: `工作表「${sheetName}」未找到表头行（缺少「${HEADER_DEPT}」列），已跳过该表。`,
    })
    return { issues, subtotals, headerFound: false }
  }

  const titles: string[] = []
  for (let c = range.s.c; c <= range.e.c; c++) {
    titles.push(cellText(ws, headerRowIdx, c))
  }
  const indexOfTitle = (matcher: (t: string) => boolean): number =>
    titles.findIndex((t) => t && matcher(t))

  const seqIdx = indexOfTitle((t) => t === HEADER_SEQ)
  const deptIdx = indexOfTitle((t) => t.includes(HEADER_DEPT))
  const nameIdx = indexOfTitle((t) => t === HEADER_NAME)
  const totalIdx = indexOfTitle((t) => t === HEADER_TOTAL)
  const nonProjectIdx = indexOfTitle((t) => t.includes(HEADER_NON_PROJECT))

  if (deptIdx < 0 || nameIdx < 0) {
    issues.push({
      level: 'error',
      code: 'SHEET_HEADER_MISSING',
      sheetName,
      rowNo: headerRowIdx + 1,
      message: `工作表「${sheetName}」表头缺少「${HEADER_DEPT}」或「${HEADER_NAME}」列，无法解析。`,
    })
    return { issues, subtotals, headerFound: false }
  }

  const descRowIdx = headerRowIdx + 1
  const columns: WorkHoursColumn[] = []
  let detailParentCol = ''

  for (let c = range.s.c; c <= range.e.c; c++) {
    const title = titles[c - range.s.c]
    if (!title) continue

    const col = XLSX.utils.encode_col(c)
    let kind: WorkHoursColumn['kind']

    if (c === seqIdx) kind = 'seq'
    else if (c === deptIdx) kind = 'dept'
    else if (c === nameIdx) kind = 'name'
    else if (c === totalIdx) kind = 'total'
    else if (c === nonProjectIdx) kind = 'nonProjectTotal'
    else if (totalIdx >= 0 && c > totalIdx) {
      if (title.includes('说明')) {
        kind = 'note'
      } else if (title.startsWith('其他：')) {
        kind = 'category'
      } else if (detailParentCol) {
        kind = 'detail'
      } else {
        kind = 'note'
      }
    } else {
      kind = 'project'
    }

    if (kind === 'category') {
      // 「……（在右侧列出具体项目）」的类别列，其右侧列均为该类别的明细
      detailParentCol = title.includes('在右侧') ? col : ''
    }

    const desc = cellText(ws, descRowIdx, c)
    columns.push({
      col,
      title,
      kind,
      desc: kind === 'project' && desc ? desc : undefined,
    })
  }

  const colIndexOf = (col: string) =>
    columns.findIndex((item) => item.col === col)
  const totalColIdx =
    totalIdx >= 0 ? colIndexOf(XLSX.utils.encode_col(totalIdx)) : -1
  const nonProjectColIdx =
    nonProjectIdx >= 0 ? colIndexOf(XLSX.utils.encode_col(nonProjectIdx)) : -1

  const rows: WorkHoursRow[] = []
  let currentDept = ''
  let grandTotal: GrandTotalRow | undefined

  for (let r = headerRowIdx + 2; r <= range.e.r; r++) {
    const seqText = cellText(ws, r, seqIdx >= 0 ? seqIdx : range.s.c)
    const nameText = cellText(ws, r, nameIdx)
    const deptText = cellText(ws, r, deptIdx)
    if (deptText) currentDept = deptText

    const hours: (number | null)[] = []
    let hasValue = false
    for (const column of columns) {
      if (
        column.kind === 'seq' ||
        column.kind === 'dept' ||
        column.kind === 'name' ||
        column.kind === 'note'
      ) {
        hours.push(null)
        continue
      }
      const cell =
        ws[
          XLSX.utils.encode_cell({
            r,
            c: XLSX.utils.decode_col(column.col),
          })
        ]
      const parsed = parseHoursCell(cell?.v)
      if (parsed === null && cell?.f) {
        issues.push({
          level: 'error',
          code: 'FORMULA_NO_CACHE',
          sheetName,
          rowNo: r + 1,
          dept: currentDept,
          name: nameText,
          col: column.col,
          columnTitle: column.title,
          message: `第 ${r + 1} 行「${column.title}」是公式且没有计算结果，请用 Excel 打开并重新保存后再导入。`,
        })
      }
      if (parsed === undefined) {
        hours.push(null)
        if (cell && cell.v !== undefined && trimText(cell.v) !== '') {
          issues.push({
            level: 'error',
            code: 'CELL_NOT_NUMBER',
            sheetName,
            rowNo: r + 1,
            dept: currentDept,
            name: nameText,
            col: column.col,
            columnTitle: column.title,
            message: `第 ${r + 1} 行「${column.title}」的取值「${trimText(cell.v)}」不是数字，请修正后重新导入。`,
          })
        }
        continue
      }
      if (parsed !== null) hasValue = true
      hours.push(parsed)
    }

    if (seqText === HEADER_TOTAL) {
      grandTotal = {
        rowNo: r + 1,
        total: totalColIdx >= 0 ? (hours[totalColIdx] ?? null) : null,
        nonProject:
          nonProjectColIdx >= 0 ? (hours[nonProjectColIdx] ?? null) : null,
      }
      break
    }
    if (seqText === '百分比') break

    if (seqText.endsWith('小计')) {
      subtotals.push({
        rowNo: r + 1,
        dept: seqText.replace(/小计$/, '').trim(),
        total: totalColIdx >= 0 ? (hours[totalColIdx] ?? null) : null,
        nonProject:
          nonProjectColIdx >= 0 ? (hours[nonProjectColIdx] ?? null) : null,
      })
      continue
    }

    const isBlank = !nameText && !deptText && !hasValue
    if (isBlank) continue

    if (!nameText) {
      issues.push({
        level: 'error',
        code: 'ROW_NAME_MISSING',
        sheetName,
        rowNo: r + 1,
        dept: currentDept,
        message: `第 ${r + 1} 行缺少姓名，请补全人员姓名后重新导入。`,
      })
    }
    if (!currentDept) {
      issues.push({
        level: 'error',
        code: 'ROW_DEPT_MISSING',
        sheetName,
        rowNo: r + 1,
        name: nameText,
        message: `第 ${r + 1} 行缺少「${HEADER_DEPT}」，请补全后重新导入。`,
      })
    }

    const noteColumn = columns.find((item) => item.kind === 'note')
    const noteText = noteColumn
      ? cellText(ws, r, XLSX.utils.decode_col(noteColumn.col))
      : ''

    rows.push({
      rowNo: r + 1,
      seq:
        seqText && !Number.isNaN(Number(seqText)) ? Number(seqText) : undefined,
      dept: currentDept,
      name: nameText,
      hours,
      note: noteText || undefined,
    })
  }

  if (!rows.length) {
    issues.push({
      level: 'warning',
      code: 'SHEET_NO_DATA',
      sheetName,
      rowNo: 0,
      message: `工作表「${sheetName}」没有人员工时数据。`,
    })
  }

  let period = ''
  let periodLabel = ''
  let periodStart = ''
  let periodEnd = ''
  for (let r = range.s.r; r < headerRowIdx; r++) {
    for (let c = range.s.c; c <= Math.min(range.e.c, range.s.c + 5); c++) {
      const parsed = parsePeriodFromTitle(cellText(ws, r, c))
      if (parsed) {
        period = parsed.period
        periodLabel = parsed.periodLabel
        periodStart = parsed.periodStart
        periodEnd = parsed.periodEnd
        break
      }
    }
    if (period) break
  }
  if (!period) {
    period = parsePeriodFromSheetName(sheetName) ?? '未知周期'
    periodLabel = period
  }
  if (!periodStart) {
    const monthRange = periodMonthRange(period)
    periodStart = monthRange?.[0] ?? ''
    periodEnd = monthRange?.[1] ?? ''
  }

  return {
    sheet: {
      sheetName,
      period,
      periodLabel,
      periodStart,
      periodEnd,
      columns,
      rows,
    },
    issues,
    subtotals,
    grandTotal,
    headerFound: true,
  }
}

/** 解析工时表文件 */
export const parseWorkHoursFile = async (
  file: File,
  options?: { period?: string }
): Promise<WorkHoursParseResult> => {
  let workbook: XLSX.WorkBook
  try {
    const buffer = await file.arrayBuffer()
    workbook = XLSX.read(buffer, { type: 'array', cellDates: true })
  } catch {
    return {
      sheets: [],
      issues: [],
      fatal: '文件解析失败，请确认上传的是 .xlsx 格式的工时统计表。',
    }
  }

  if (!workbook.SheetNames?.length) {
    return { sheets: [], issues: [], fatal: '文件中没有任何工作表。' }
  }

  // 优先解析可见工作表；全部隐藏时解析全部
  const visibleIndexes = workbook.SheetNames.map((_, index) =>
    isHiddenSheet(workbook, index) ? -1 : index
  ).filter((index) => index >= 0)
  const targetIndexes = visibleIndexes.length
    ? visibleIndexes
    : workbook.SheetNames.map((_, index) => index)

  const sheets: WorkHoursSheet[] = []
  const issues: WorkHoursIssue[] = []
  let headerFound = false
  for (const index of targetIndexes) {
    const sheetName = workbook.SheetNames[index]
    const ws = workbook.Sheets[sheetName]
    if (!ws) continue
    const output = parseSheet(sheetName, ws)
    issues.push(...output.issues)
    headerFound = headerFound || output.headerFound
    if (output.sheet) {
      issues.push(
        ...validateSheet(output.sheet, output.subtotals, output.grandTotal)
      )
      sheets.push(output.sheet)
    }
  }

  if (!sheets.length || !headerFound) {
    return {
      sheets,
      issues,
      fatal:
        '未在文件中找到可识别的工时统计表（需包含「部门/项目办」与「姓名」表头）。',
    }
  }

  return { sheets, issues: applyPeriod(sheets, issues, options?.period) }
}

/** 按导入时选择的统计周期归一：覆盖周期标识与起止日期，标题周期不一致时给出警告 */
const applyPeriod = (
  sheets: WorkHoursSheet[],
  issues: WorkHoursIssue[],
  period?: string
): WorkHoursIssue[] => {
  if (!period) return issues
  const range = periodMonthRange(period)
  const result = [...issues]
  sheets.forEach((sheet) => {
    if (sheet.period && sheet.period !== period) {
      result.push({
        level: 'warning',
        code: 'PERIOD_MISMATCH',
        sheetName: sheet.sheetName,
        rowNo: 0,
        message: `工作表「${sheet.sheetName}」自带周期 ${sheet.period}，已按所选工时上报时间 ${period} 导入。`,
      })
    }
    sheet.period = period
    sheet.periodLabel = period
    sheet.periodStart = range?.[0]
    sheet.periodEnd = range?.[1]
  })
  return result
}
