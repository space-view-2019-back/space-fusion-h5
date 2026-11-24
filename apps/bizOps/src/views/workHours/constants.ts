/** 工时数据的本地存储键前缀 */
export const STORAGE_KEY_PREFIX = 'bizops.work-hours'

export const STORAGE_KEY_SHEETS = `${STORAGE_KEY_PREFIX}.sheets.v1`
export const STORAGE_KEY_BATCHES = `${STORAGE_KEY_PREFIX}.batches.v1`
export const STORAGE_KEY_EXPORT_PREFS = `${STORAGE_KEY_PREFIX}.export-prefs.v1`
export const STORAGE_KEY_TEMPLATE_PROJECTS = `${STORAGE_KEY_PREFIX}.template-projects.v1`

/** 人员月度工时上限（小时），超过则给出警告 */
export const MONTH_HOURS_LIMIT = 250

/** 合计校验容差（小时） */
export const TOTAL_TOLERANCE = 0.05

export const HEADER_SEQ = '序号'
export const HEADER_DEPT = '部门/项目办'
export const HEADER_NAME = '姓名'
export const HEADER_TOTAL = '合计'
/** 非项目工时列的定位文案，实际表头为「其他-非项目工时」，按包含关系匹配 */
export const HEADER_NON_PROJECT = '非项目'

/** 工时表标题中的周期格式：2026年10月16日-2026年11月15日 */
export const PERIOD_TITLE_PATTERN =
  /(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日\s*[-~－—]\s*(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/

/** 工作表名中的周期格式：2026.11工时表 */
export const PERIOD_SHEET_PATTERN = /(\d{4})[.\-/年](\d{1,2})/
