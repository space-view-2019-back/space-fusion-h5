import ExcelJS from 'exceljs'

import {
  HEADER_DEPT,
  HEADER_NAME,
  HEADER_SEQ,
  HEADER_TOTAL,
} from '../constants'
import type { WorkHoursColumn, WorkHoursRow } from '../types'

const HEADER_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFEDF1F7' },
}
const TITLE_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFF5F7FA' },
}
const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FFBFC7D1' } },
  left: { style: 'thin', color: { argb: 'FFBFC7D1' } },
  bottom: { style: 'thin', color: { argb: 'FFBFC7D1' } },
  right: { style: 'thin', color: { argb: 'FFBFC7D1' } },
}

/** 导出列定义 */
export interface ExportColumn {
  /** 表头文案 */
  title: string
  /** 说明行文案 */
  desc?: string
  /** 列宽 */
  width: number
}

/** 导出数据行 */
export interface ExportRow {
  values: (number | string | null)[]
}

const columnWidth = (kind: WorkHoursColumn['kind']): number => {
  if (kind === 'seq') return 6
  if (kind === 'dept') return 22
  if (kind === 'name') return 12
  if (kind === 'note') return 26
  if (kind === 'detail') return 20
  if (kind === 'category') return 20
  return 16
}

const buildWorkbook = (
  title: string,
  columns: ExportColumn[],
  rows: ExportRow[]
): ExcelJS.Workbook => {
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet('工时统计表', {
    views: [{ state: 'frozen', xSplit: 3, ySplit: 3 }],
  })

  const lastCol = columns.length
  sheet.mergeCells(1, 1, 1, lastCol)
  const titleCell = sheet.getCell(1, 1)
  titleCell.value = title
  titleCell.font = { bold: true, size: 14 }
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' }
  titleCell.fill = TITLE_FILL
  sheet.getRow(1).height = 26

  columns.forEach((column, index) => {
    const headerCell = sheet.getCell(2, index + 1)
    headerCell.value = column.title
    headerCell.font = { bold: true, size: 11 }
    headerCell.alignment = {
      horizontal: 'center',
      vertical: 'middle',
      wrapText: true,
    }
    headerCell.fill = HEADER_FILL
    headerCell.border = THIN_BORDER

    const descCell = sheet.getCell(3, index + 1)
    if (column.desc) {
      descCell.value = column.desc
      descCell.alignment = {
        horizontal: 'center',
        vertical: 'middle',
        wrapText: true,
      }
      descCell.font = { size: 10, color: { argb: 'FF5A6472' } }
    }
    descCell.border = THIN_BORDER

    sheet.getColumn(index + 1).width = column.width
  })
  sheet.getRow(2).height = 34
  sheet.getRow(3).height = 26

  rows.forEach((row, rowIndex) => {
    const excelRow = sheet.getRow(4 + rowIndex)
    row.values.forEach((value, colIndex) => {
      const cell = excelRow.getCell(colIndex + 1)
      cell.value = value
      cell.border = THIN_BORDER
      cell.alignment = { horizontal: 'center', vertical: 'middle' }
    })
  })

  sheet.autoFilter = {
    from: { row: 2, column: 1 },
    to: { row: 2, column: lastCol },
  }

  return workbook
}

export const downloadWorkbook = async (
  workbook: ExcelJS.Workbook,
  fileName: string
): Promise<void> => {
  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * 按所选项目导出工时数据
 * @param sheetColumns 源工作表列定义
 * @param rows 源人员工时行
 * @param projectCodes 所选项目编号；为空表示导出全部项目
 * @param title 标题行文案
 */
export const buildExportWorkbook = (
  sheetColumns: WorkHoursColumn[],
  rows: WorkHoursRow[],
  projectCodes: string[],
  title: string
): ExcelJS.Workbook => {
  const selected = new Set(projectCodes)
  const projectIndexes = sheetColumns
    .map((column, index) => (column.kind === 'project' ? index : -1))
    .filter((index) => index >= 0)
    .filter(
      (index) => !selected.size || selected.has(sheetColumns[index].title)
    )

  const seqIdx = sheetColumns.findIndex((column) => column.kind === 'seq')
  const deptIdx = sheetColumns.findIndex((column) => column.kind === 'dept')
  const nameIdx = sheetColumns.findIndex((column) => column.kind === 'name')
  const nonProjectIdx = sheetColumns.findIndex(
    (column) => column.kind === 'nonProjectTotal'
  )
  const noteIdx = sheetColumns.findIndex((column) => column.kind === 'note')
  const categoryIndexes = sheetColumns
    .map((column, index) => (column.kind === 'category' ? index : -1))
    .filter((index) => index >= 0)
  const detailIndexes = sheetColumns
    .map((column, index) => (column.kind === 'detail' ? index : -1))
    .filter((index) => index >= 0)

  const exportColumns: ExportColumn[] = []
  const exportRows: ExportRow[] = []

  exportColumns.push({
    title: sheetColumns[seqIdx]?.title ?? HEADER_SEQ,
    width: columnWidth('seq'),
  })
  exportColumns.push({
    title: sheetColumns[deptIdx]?.title ?? HEADER_DEPT,
    width: columnWidth('dept'),
  })
  exportColumns.push({
    title: sheetColumns[nameIdx]?.title ?? HEADER_NAME,
    width: columnWidth('name'),
  })
  projectIndexes.forEach((index) =>
    exportColumns.push({
      title: sheetColumns[index].title,
      desc: sheetColumns[index].desc,
      width: columnWidth('project'),
    })
  )
  if (nonProjectIdx >= 0) {
    exportColumns.push({
      title: sheetColumns[nonProjectIdx].title,
      width: columnWidth('nonProjectTotal'),
    })
  }
  exportColumns.push({ title: HEADER_TOTAL, width: 14 })
  categoryIndexes.forEach((index) =>
    exportColumns.push({
      title: sheetColumns[index].title,
      width: columnWidth('category'),
    })
  )
  detailIndexes.forEach((index) =>
    exportColumns.push({
      title: sheetColumns[index].title,
      width: columnWidth('detail'),
    })
  )
  if (noteIdx >= 0) {
    exportColumns.push({
      title: sheetColumns[noteIdx].title,
      width: columnWidth('note'),
    })
  }

  rows.forEach((row, rowIndex) => {
    const values: (number | string | null)[] = []
    values.push(row.seq ?? rowIndex + 1)
    values.push(row.dept)
    values.push(row.name)
    let projectSum = 0
    projectIndexes.forEach((index) => {
      const value = row.hours[index] ?? null
      projectSum += value ?? 0
      values.push(value)
    })
    const nonProject = nonProjectIdx >= 0 ? (row.hours[nonProjectIdx] ?? 0) : 0
    if (nonProjectIdx >= 0) values.push(nonProject)
    values.push(Math.round((projectSum + nonProject) * 100) / 100)
    categoryIndexes.forEach((index) => values.push(row.hours[index] ?? null))
    detailIndexes.forEach((index) => values.push(row.hours[index] ?? null))
    if (noteIdx >= 0) values.push(row.note ?? '')
    exportRows.push({ values })
  })

  return buildWorkbook(title, exportColumns, exportRows)
}
