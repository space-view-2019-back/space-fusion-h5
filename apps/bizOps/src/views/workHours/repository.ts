import { STORAGE_KEY_BATCHES, STORAGE_KEY_SHEETS } from './constants'
import type {
  WorkHoursBatch,
  WorkHoursEntry,
  WorkHoursProjectOption,
  WorkHoursQuery,
  WorkHoursSheet,
} from './types'
import {
  isPeriodInRange,
  readStorage,
  shortCategoryTitle,
  writeStorage,
} from './utils'

const MAX_BATCHES = 20

const listSheets = (): WorkHoursSheet[] =>
  readStorage<WorkHoursSheet[]>(STORAGE_KEY_SHEETS, [])

const saveSheets = (sheets: WorkHoursSheet[]): boolean =>
  writeStorage(STORAGE_KEY_SHEETS, sheets)

export const listBatches = (): WorkHoursBatch[] =>
  readStorage<WorkHoursBatch[]>(STORAGE_KEY_BATCHES, [])

const saveBatches = (batches: WorkHoursBatch[]): boolean =>
  writeStorage(STORAGE_KEY_BATCHES, batches.slice(0, MAX_BATCHES))

/**
 * 保存导入结果
 * 同一统计周期再次导入时覆盖旧数据，避免重复累加
 */
export const saveImport = (
  sheets: WorkHoursSheet[],
  batch: WorkHoursBatch
): boolean => {
  const periods = new Set(sheets.map((sheet) => sheet.period))
  const kept = listSheets().filter((sheet) => !periods.has(sheet.period))
  const okSheets = saveSheets([...kept, ...sheets])
  if (!okSheets) return false
  const batches = [
    batch,
    ...listBatches().filter((item) => item.id !== batch.id),
  ]
  return saveBatches(batches)
}

/** 删除导入批次（同时移除其统计周期数据） */
export const removeBatch = (batchId: string): boolean => {
  const batches = listBatches()
  const target = batches.find((item) => item.id === batchId)
  if (!target) return false
  const periods = new Set(target.periods)
  const okSheets = saveSheets(
    listSheets().filter((sheet) => !periods.has(sheet.period))
  )
  if (!okSheets) return false
  return saveBatches(batches.filter((item) => item.id !== batchId))
}

/** 项目选项（全部周期项目的并集） */
export const listProjects = (): WorkHoursProjectOption[] => {
  const map = new Map<string, WorkHoursProjectOption>()
  listSheets().forEach((sheet) => {
    sheet.columns.forEach((column) => {
      if (column.kind !== 'project') return
      if (!map.has(column.title)) {
        map.set(column.title, { code: column.title, name: column.desc || '' })
      }
    })
  })
  return Array.from(map.values()).sort((a, b) => a.code.localeCompare(b.code))
}

export const listDepts = (): string[] => {
  const set = new Set<string>()
  listSheets().forEach((sheet) => {
    sheet.rows.forEach((row) => {
      if (row.dept) set.add(row.dept)
    })
  })
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'zh-CN'))
}

/** 已导入的工时上报时间（按时间倒序） */
export const listImportedPeriods = (): { period: string; label: string }[] => {
  const map = new Map<string, string>()
  listSheets().forEach((sheet) => {
    if (!map.has(sheet.period)) map.set(sheet.period, sheet.periodLabel)
  })
  return Array.from(map.entries())
    .map(([period, label]) => ({ period, label }))
    .sort((a, b) => b.period.localeCompare(a.period))
}

/** 最近一次导入的工作表（生成导入模板的列结构来源） */
export const getLatestSheet = (): WorkHoursSheet | undefined => {
  const sheets = [...listSheets()].sort((a, b) =>
    (b.periodEnd || b.period).localeCompare(a.periodEnd || a.period)
  )
  return sheets[0]
}

const buildEntries = (sheets: WorkHoursSheet[]): WorkHoursEntry[] => {
  const entries: WorkHoursEntry[] = []
  sheets.forEach((sheet) => {
    const projectIndexes = sheet.columns
      .map((column, index) => (column.kind === 'project' ? index : -1))
      .filter((index) => index >= 0)
    const categoryIndexes = sheet.columns
      .map((column, index) => (column.kind === 'category' ? index : -1))
      .filter((index) => index >= 0)

    sheet.rows.forEach((row, rowIndex) => {
      const push = (
        index: number,
        itemType: 'project' | 'category',
        projectCode: string | undefined,
        itemName: string,
        itemDesc?: string
      ) => {
        const hours = row.hours[index]
        if (hours === null || hours === undefined || hours === 0) return
        entries.push({
          id: `${sheet.period}-${rowIndex}-${index}`,
          period: sheet.period,
          periodLabel: sheet.periodLabel,
          periodStart: sheet.periodStart,
          periodEnd: sheet.periodEnd,
          dept: row.dept,
          name: row.name,
          itemType,
          projectCode,
          itemName,
          itemDesc,
          hours,
        })
      }
      projectIndexes.forEach((index) =>
        push(
          index,
          'project',
          sheet.columns[index].title,
          sheet.columns[index].title,
          sheet.columns[index].desc
        )
      )
      categoryIndexes.forEach((index) =>
        push(
          index,
          'category',
          undefined,
          shortCategoryTitle(sheet.columns[index].title)
        )
      )
    })
  })
  return entries
}

/**
 * 查询工时明细
 * 按项目筛选时不含类别工时：类别工时不归属具体项目
 */
export const queryEntries = (query: WorkHoursQuery): WorkHoursEntry[] => {
  const sheets = listSheetsForRange(query.dateRange)
  const keyword = (query.name || '').trim()
  const projectSet = query.projectCodes?.length
    ? new Set(query.projectCodes)
    : null
  const deptSet = query.depts?.length ? new Set(query.depts) : null

  return buildEntries(sheets).filter((entry) => {
    if (deptSet && !deptSet.has(entry.dept)) return false
    if (projectSet) {
      if (entry.itemType === 'project') {
        if (!projectSet.has(entry.projectCode || '')) return false
      } else if (entry.itemType === 'category') {
        return false
      }
    }
    if (query.itemType && entry.itemType !== query.itemType) return false
    if (keyword && !entry.name.includes(keyword)) return false
    return true
  })
}

/**
 * 读取落在指定日期区间内的原始工作表
 * 未选统计周期时取最近 12 个统计周期（近一年）
 */
export const listSheetsForRange = (
  dateRange?: [string, string]
): WorkHoursSheet[] => {
  const sheets = listSheets()
  if (dateRange?.length) {
    return sheets.filter((sheet) =>
      isPeriodInRange(dateRange, sheet.periodStart, sheet.periodEnd)
    )
  }
  return [...sheets]
    .sort((a, b) =>
      (b.periodEnd || b.period).localeCompare(a.periodEnd || a.period)
    )
    .slice(0, 12)
}
