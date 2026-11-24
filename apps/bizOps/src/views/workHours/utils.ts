import {
  PERIOD_SHEET_PATTERN,
  PERIOD_TITLE_PATTERN,
  STORAGE_KEY_EXPORT_PREFS,
  STORAGE_KEY_TEMPLATE_PROJECTS,
} from './constants'
import type {
  WorkHoursEntry,
  WorkHoursExportPrefs,
  WorkHoursSummary,
} from './types'

/** 去除首尾空白与全角空格 */
export const trimText = (value: unknown): string => {
  if (value === null || value === undefined) return ''
  return String(value)
    .replace(/\u3000/g, ' ')
    .trim()
}

/**
 * 工时类别标题简化：去掉「其他：」前缀与括号说明
 * 如「其他：部门行政工作（如考勤、报销…）」→「部门行政工作」
 */
export const shortCategoryTitle = (title: string): string => {
  const withoutPrefix = title.replace(/^其他[:：]/, '')
  const withoutBracket = withoutPrefix.replace(/[（(][^）)]*[）)]\s*$/, '')
  return withoutBracket.trim() || title
}

/** 数值格式化：保留最多两位小数，整数不带小数 */
export const formatHours = (value: number | null | undefined): string => {
  if (value === null || value === undefined || Number.isNaN(value)) return '-'
  const rounded = Math.round(value * 100) / 100
  return rounded.toLocaleString('zh-CN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
}

/**
 * 解析工时单元格文本为数值
 * @returns 数值；单元格为空返回 null；内容不是合法数值返回 undefined
 */
export const parseHoursCell = (raw: unknown): number | null | undefined => {
  if (raw === null || raw === undefined) return null
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : undefined
  }
  if (raw instanceof Date) return undefined

  const text = trimText(raw)
  if (!text) return null

  const normalized = text.replace(/,/g, '').replace(/，/g, '')
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return undefined

  const num = Number(normalized)
  return Number.isFinite(num) ? num : undefined
}

/** 从工时表标题解析统计周期（以结束月份作为统计月份，与工作表名一致） */
export const parsePeriodFromTitle = (
  title: string
): {
  period: string
  periodLabel: string
  periodStart: string
  periodEnd: string
} | null => {
  const matched = PERIOD_TITLE_PATTERN.exec(title)
  if (!matched) return null
  const [, y1, m1, d1, y2, m2, d2] = matched
  const period = `${y2}-${String(Number(m2)).padStart(2, '0')}`
  return {
    period,
    periodLabel: `${y1}年${Number(m1)}月${Number(d1)}日-${y2}年${Number(m2)}月${Number(d2)}日`,
    periodStart: `${y1}-${String(Number(m1)).padStart(2, '0')}-${String(
      Number(d1)
    ).padStart(2, '0')}`,
    periodEnd: `${y2}-${String(Number(m2)).padStart(2, '0')}-${String(
      Number(d2)
    ).padStart(2, '0')}`,
  }
}

/** 从工作表名解析统计周期，如 2026.11工时表 */
export const parsePeriodFromSheetName = (sheetName: string): string | null => {
  const matched = PERIOD_SHEET_PATTERN.exec(sheetName)
  if (!matched) return null
  return `${matched[1]}-${String(Number(matched[2])).padStart(2, '0')}`
}

/** 统计周期标识对应的自然月起止日期，如 2026-11 -> 2026-11-01 ~ 2026-11-30 */
export const periodMonthRange = (period: string): [string, string] | null => {
  const matched = /^(\d{4})-(\d{1,2})$/.exec(period)
  if (!matched) return null
  const year = matched[1]
  const month = String(Number(matched[2])).padStart(2, '0')
  const lastDay = new Date(Number(year), Number(month), 0).getDate()
  return [`${year}-${month}-01`, `${year}-${month}-${lastDay}`]
}

/** 统计周期与所选日期区间是否相交（区间两端都闭区间） */
export const isPeriodInRange = (
  range: [string, string] | undefined,
  periodStart?: string,
  periodEnd?: string
): boolean => {
  if (!range?.length) return true
  if (!periodStart || !periodEnd) return false
  return periodStart <= range[1] && periodEnd >= range[0]
}

/** 读取本地存储 JSON */
export const readStorage = <T>(key: string, fallback: T): T => {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

/** 写入本地存储 JSON */
export const writeStorage = (key: string, value: unknown): boolean => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export const readExportPrefs = (): WorkHoursExportPrefs =>
  readStorage<WorkHoursExportPrefs>(STORAGE_KEY_EXPORT_PREFS, {})

export const writeExportPrefs = (prefs: WorkHoursExportPrefs): void => {
  writeStorage(STORAGE_KEY_EXPORT_PREFS, prefs)
}

export const readTemplateProjects = (): string[] =>
  readStorage<string[]>(STORAGE_KEY_TEMPLATE_PROJECTS, [])

export const writeTemplateProjects = (projectCodes: string[]): void => {
  writeStorage(STORAGE_KEY_TEMPLATE_PROJECTS, projectCodes)
}

/** 下载静态工时表模板 */
export const downloadTemplateFile = (): void => {
  const link = document.createElement('a')
  link.href = `${import.meta.env.BASE_URL}templates/work-hours-template.xlsx`
  link.download = '项目工时表模板.xlsx'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/** 汇总统计 */
export const summarize = (entries: WorkHoursEntry[]): WorkHoursSummary => {
  const persons = new Set<string>()
  const projects = new Set<string>()
  let total = 0
  entries.forEach((entry) => {
    if (entry.name) persons.add(JSON.stringify([entry.dept, entry.name]))
    if (entry.projectCode) projects.add(entry.projectCode)
    total += entry.hours
  })
  return {
    count: entries.length,
    totalHours: Math.round(total * 100) / 100,
    personCount: persons.size,
    projectCount: projects.size,
  }
}
