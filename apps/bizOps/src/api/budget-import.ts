import request from '@/utils/request'

const BASE = '/space-fusion-biz-ops/budget-import'

/** 导入模式：1-整单覆盖，2-仅覆盖 Excel 中出现的科目 */
export enum BudgetImportModeEnum {
  FULL = 1,
  PARTIAL = 2,
}

/** 导入批次状态 */
export enum BudgetImportStatusEnum {
  SUCCESS = 1,
  PARTIAL = 2,
  FAILED = 3,
}

export interface BudgetImportRowVO {
  rowNo?: number
  projectName?: string
  projectId?: string | number
  configName?: string
  detailName?: string
  amount?: number
  execAmount?: number
  [property: string]: any
}

export interface BudgetImportPreviewVO {
  budgetYear?: number
  deptName?: string
  fileName?: string
  fileMd5?: string
  duplicateFile?: boolean
  duplicateMessage?: string
  totalRows?: number
  matchedRows?: number
  skippedRows?: number
  projectCount?: number
  totalAmount?: number
  totalExecAmount?: number
  newRows?: number
  updateRows?: number
  deleteRows?: number
  canImport?: boolean
  message?: string
  unmatchedProjects?: string[]
  unmatchedSubjects?: string[]
  warnings?: string[]
  errors?: string[]
  rows?: BudgetImportRowVO[]
  [property: string]: any
}

export interface BudgetImportResultVO {
  batchId?: string | number
  versionNo?: number
  status?: number
  statusName?: string
  message?: string
  importedProjects?: number
  importedRows?: number
  skippedRows?: number
  unmatchedProjects?: string[]
  warnings?: string[]
  [property: string]: any
}

export interface BudgetImportBatchVO {
  id?: string | number
  budgetYear?: number
  versionNo?: number
  fileName?: string
  deptName?: string
  importMode?: number
  importModeName?: string
  status?: number
  statusName?: string
  totalRows?: number
  matchedRows?: number
  skippedRows?: number
  projectCount?: number
  diffJson?: string
  errorJson?: string
  createdAt?: string
  createdBy?: string | number
  [property: string]: any
}

export interface BudgetImportBatchQueryDTO {
  current?: number
  size?: number
  budgetYear?: number
  [property: string]: any
}

export interface PageResult<T> {
  records: T[]
  total: number
  current?: number
  size?: number
  [property: string]: any
}

function buildImportFormData(
  file: File,
  options?: { budgetYear?: number; importMode?: number }
) {
  const formData = new FormData()
  formData.append('file', file)
  // 对接说明：budgetYear / importMode 与 file 同为 multipart 字段
  if (options?.budgetYear != null) {
    formData.append('budgetYear', String(options.budgetYear))
  }
  if (options?.importMode != null) {
    formData.append('importMode', String(options.importMode))
  }
  return formData
}

/** 导入预览（dry-run） */
export function previewBudgetImportApi(
  file: File,
  options?: { budgetYear?: number; importMode?: number }
) {
  return request.postFile<ResponseData<BudgetImportPreviewVO>>(
    `${BASE}/preview`,
    buildImportFormData(file, options)
  )
}

/** 执行导入 */
export function importBudgetImportApi(
  file: File,
  options?: { budgetYear?: number; importMode?: number }
) {
  return request.postFile<ResponseData<BudgetImportResultVO>>(
    `${BASE}/import`,
    buildImportFormData(file, options)
  )
}

/** 导入历史/版本列表 */
export function getBudgetImportBatchesApi(data: BudgetImportBatchQueryDTO) {
  return request.postJson<PageResult<BudgetImportBatchVO>>(
    `${BASE}/batches`,
    data
  )
}
