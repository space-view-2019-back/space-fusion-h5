/** 列语义分类 */
export type WorkHoursColumnKind =
  /** 序号 */
  | 'seq'
  /** 部门/项目办 */
  | 'dept'
  /** 姓名 */
  | 'name'
  /** 项目工时 */
  | 'project'
  /** 其他-非项目工时（各类别工时之和） */
  | 'nonProjectTotal'
  /** 行合计 */
  | 'total'
  /** 工时类别（如「其他：部门行政工作」） */
  | 'category'
  /** 类别明细（如「临时性项目论证」下的具体项目） */
  | 'detail'
  /** 备注/说明 */
  | 'note'

/** 表头列定义 */
export interface WorkHoursColumn {
  /** Excel 列标，如 D */
  col: string
  /** 表头文案 */
  title: string
  kind: WorkHoursColumnKind
  /** 表头下一行的项目说明 */
  desc?: string
}

/** 人员工时行 */
export interface WorkHoursRow {
  /** Excel 行号（1 起） */
  rowNo: number
  seq?: number
  dept: string
  name: string
  /** 与 columns 对齐的工时值；非数值单元格为 null */
  hours: (number | null)[]
  /** 备注列文本 */
  note?: string
}

/** 单个统计周期的工时数据 */
export interface WorkHoursSheet {
  /** 工作表名 */
  sheetName: string
  /** 统计周期标识，如 2026-11 */
  period: string
  /** 统计周期描述，如 2026年10月16日-2026年11月15日 */
  periodLabel: string
  /** 统计周期起始日期，YYYY-MM-DD */
  periodStart?: string
  /** 统计周期结束日期，YYYY-MM-DD */
  periodEnd?: string
  columns: WorkHoursColumn[]
  rows: WorkHoursRow[]
}

/** 部门小计行 */
export interface SubtotalRow {
  rowNo: number
  /** 小计所属部门（由「XX部小计」文案推出） */
  dept: string
  total: number | null
  nonProject: number | null
}

/** 合计行 */
export interface GrandTotalRow {
  rowNo: number
  total: number | null
  nonProject: number | null
}

/** 校验问题级别 */
export type WorkHoursIssueLevel = 'error' | 'warning'

/** 校验问题编码 */
export type WorkHoursIssueCode =
  | 'SHEET_HEADER_MISSING'
  | 'SHEET_NO_DATA'
  | 'COLUMN_TITLE_DUPLICATED'
  | 'ROW_NAME_MISSING'
  | 'ROW_DEPT_MISSING'
  | 'CELL_NOT_NUMBER'
  | 'CELL_NEGATIVE'
  | 'FORMULA_NO_CACHE'
  | 'TOTAL_MISMATCH'
  | 'NON_PROJECT_MISMATCH'
  | 'SUBTOTAL_MISMATCH'
  | 'GRAND_TOTAL_MISMATCH'
  | 'HOURS_OVER_LIMIT'
  | 'NAME_DUPLICATED'
  | 'PERIOD_MISMATCH'

/** 校验问题 */
export interface WorkHoursIssue {
  level: WorkHoursIssueLevel
  code: WorkHoursIssueCode
  /** 工作表名 */
  sheetName: string
  /** Excel 行号，表级问题为 0 */
  rowNo: number
  dept?: string
  name?: string
  /** Excel 列标 */
  col?: string
  columnTitle?: string
  /** 问题描述（含处理建议） */
  message: string
}

/** 解析结果 */
export interface WorkHoursParseResult {
  sheets: WorkHoursSheet[]
  issues: WorkHoursIssue[]
  /** 文件级致命错误 */
  fatal?: string
}

/** 导入批次 */
export interface WorkHoursBatch {
  id: string
  fileName: string
  importedAt: string
  /** 导入的统计周期 */
  periods: string[]
  /** 导入的工作表 */
  sheetNames: string[]
  /** 导入的人员行数 */
  rowCount: number
  errorCount: number
  warningCount: number
}

/** 工时明细项（查询页长表的一行） */
export interface WorkHoursEntry {
  id: string
  /** 统计周期标识 */
  period: string
  /** 统计周期描述 */
  periodLabel: string
  /** 统计周期起始日期，YYYY-MM-DD */
  periodStart?: string
  /** 统计周期结束日期，YYYY-MM-DD */
  periodEnd?: string
  /** 部门/项目办 */
  dept: string
  /** 姓名 */
  name: string
  /** 工时类型：项目 / 工时类别 */
  itemType: 'project' | 'category'
  /** 项目编号；类别工时为空 */
  projectCode?: string
  /** 工时项名称 */
  itemName: string
  /** 工时项说明（项目名称） */
  itemDesc?: string
  /** 工时数 */
  hours: number
}

/** 项目选项（导出选项目用） */
export interface WorkHoursProjectOption {
  /** 项目编号 */
  code: string
  /** 项目名称 */
  name: string
}

/** 查询条件 */
export interface WorkHoursQuery {
  /** 自定义统计周期区间（YYYY-MM-DD 起止），空表示全部 */
  dateRange?: [string, string]
  /** 项目编号集合，空表示全部 */
  projectCodes?: string[]
  /** 部门集合，空表示全部 */
  depts?: string[]
  /** 姓名关键字 */
  name?: string
  /** 工时类型，空表示全部 */
  itemType?: 'project' | 'category' | ''
}

/** 工时汇总 */
export interface WorkHoursSummary {
  /** 明细条数 */
  count: number
  /** 工时合计 */
  totalHours: number
  /** 人数 */
  personCount: number
  /** 项目数 */
  projectCount: number
}

/** 导出偏好（记住上次选择的统计周期与项目） */
export interface WorkHoursExportPrefs {
  /** 上次选择的统计周期区间 */
  dateRange?: [string, string]
  /** 上次选择的项目编号 */
  projectCodes?: string[]
}

/** 分组维度 */
export type WorkHoursGroupBy = 'person' | 'dept'

/** 分组下的工时明细行 */
export interface WorkHoursGroupChild {
  id: string
  isGroup: false
  /** 工时上报时间 */
  period: string
  /** 工时项 */
  itemName: string
  /** 工时数 */
  totalHours: number
  /** 项目工时 */
  projectHours: number
  /** 非项目工时 */
  categoryHours: number
  ratio: number
}

/** 分组汇总行（按人 / 按部门） */
export interface WorkHoursGroupRow {
  id: string
  isGroup: true
  /** 姓名或部门名称 */
  name: string
  /** 所属部门（按人分组时） */
  dept?: string
  /** 工时合计 */
  totalHours: number
  /** 项目工时合计 */
  projectHours: number
  /** 非项目工时合计 */
  categoryHours: number
  /** 占工时合计的比例，0~1 */
  ratio: number
  /** 该分组下的工时明细 */
  children: WorkHoursGroupChild[]
}
