import request from '@/utils/request'

/**
 * 获取模型选择列表
 */
export function getPlanSelectApi(local: boolean = true) {
  return request.post<any[]>('/space-fusion-biz-ops/project/getPlanSelect', {
    local,
  })
}

/**
 * 创建项目
 */
export function createProjectApi(
  data: ProjectCreateRequest
): Promise<ResponseData<number>> {
  return request.postJson('/space-fusion-biz-ops/project/create', data)
}

/**
 * 更新项目
 */
export function updateProjectApi(
  data: ProjectUpdateRequest
): Promise<ResponseData<boolean>> {
  return request.postJson('/space-fusion-biz-ops/project/update', data)
}

/**
 * 获取项目详情
 */
export function getProjectDetailApi(
  projectId: string | number
): Promise<ResponseData<ProjectDetail>> {
  return request.postJson('/space-fusion-biz-ops/project/detail', {
    projectId,
  })
}

/**
 * 分页查询项目列表
 */
export function getProjectListApi(
  data: ProjectListRequest
): Promise<ResponseData<PageResult<ProjectListItem>>> {
  return request.postJson('/space-fusion-biz-ops/project/pageQuery', data)
}

/**
 * 删除项目
 */
export function deleteProjectApi(data: {
  dataId: string
  nodeVos: any[]
}): Promise<ResponseData<boolean>> {
  return request.postJson('/space-fusion-biz-ops/project/delete', data)
}

/**
 * 开拓转立项（转订单研制）
 */
export function applyEstablishedProjectApi(
  projectId: string | number
): Promise<ResponseData<boolean>> {
  return request.postJson('/space-fusion-biz-ops/project/applyEstablished', {
    projectId: String(projectId),
  })
}

/**
 * 上传项目附件，返回文件 URL（用于 attachmentList）
 */
export function addProjectRemoteFileApi(
  file: File
): Promise<ResponseData<string | ProjectAttachmentItem>> {
  const formData = new FormData()
  formData.append('file', file)
  return request.postFile(
    '/space-fusion-biz-ops/project/addRemoteFile',
    formData
  )
}

/**
 * 项目导入解析行（与后端 ProjectImportRowVO 对齐）
 * 解析模板按行返回字段，前端写入草稿；不落库。
 */
export interface ProjectImportRowVO {
  rowNum?: number
  creationDate?: string
  projectName?: string
  projectNumber?: string
  /** 业务类型，中文原文 */
  businessType?: string
  /** 项目类型属性，中文原文 */
  projectTypeAttr?: string
  establishmentBasis?: string
  taskSourceList?: string[]
  undertakingUnit?: string
  /** 项目负责人姓名原文，需前端匹配为用户 ID */
  projectLeaderName?: string
  fundingChannel?: string
  budgetEstimate?: number
  estimatedTotalCost?: number
  reservedCost?: number
  devStartDate?: string
  devEndDate?: string
  devDurationDays?: number
  deliverables?: string
  startTime?: string
  schedulePlan?: string
  otherNotes?: string
  /** 项目类型：1-市场开拓，2-签约转化 */
  projectType?: string | number
}

/**
 * 导入项目（上传 Excel/CSV），返回解析行列表用于填充草稿
 */
export function importProjectApi(
  file: File
): Promise<ResponseData<ProjectImportRowVO[]>> {
  const formData = new FormData()
  formData.append('file', file)
  return request.postFile('/space-fusion-biz-ops/project/import', formData)
}

// 分页结果类型
export interface PageResult<T> {
  records: T[]
  total: number
  current: number
  size: number
}

/** 附件明细 */
export interface ProjectAttachmentItem {
  id?: number | string
  fileName: string
  fileUrl: string
  fileSize?: number
}

/** 项目创建/更新公共字段 */
export interface ProjectCreateRequest {
  creationDate?: string
  projectName: string
  projectNumber: string
  projectType: number
  businessType: number
  projectTypeAttr: number
  establishmentBasis: string
  taskSourceList: string[]
  undertakingUnit: string
  projectLeaderId: string | number
  fundingChannel: string
  budgetEstimate: number
  estimatedTotalCost: number
  reservedCost?: number | null
  reservedCostCalc?: number | null
  devStartDate: string
  devEndDate: string
  devDurationDays?: number | null
  devDurationDaysCalc?: number | null
  deliverables: string
  startTime?: string
  projectCategory: number
  schedulePlan?: string
  otherNotes?: string
  attachmentList?: ProjectAttachmentItem[]
  nodeVos?: any[]
}

export interface ProjectUpdateRequest extends ProjectCreateRequest {
  id: string | number
}

export interface ProjectDetail extends ProjectCreateRequest {
  id: string | number
  projectLeaderName?: string
  createdAt?: string
  createdBy?: number | string
  createdByName?: string
  updatedAt?: string
  updatedBy?: number | string
  updatedByName?: string
  processId?: string
  processStatus?: number
  processLock?: boolean
  fromSync?: boolean
  versionId?: string
  [key: string]: any
}

export interface ProjectListItem {
  id: string | number
  projectName: string
  projectNumber: string
  projectType?: number
  businessType?: number
  projectTypeAttr?: number
  projectCategory?: number
  taskSourceList?: string[]
  undertakingUnit?: string
  fundingChannel?: string
  budgetEstimate?: number
  estimatedTotalCost?: number
  projectLeaderId?: string | number
  projectLeaderName?: string
  devStartDate?: string
  devEndDate?: string
  devDurationDays?: number
  deliverables?: string
  startTime?: string
  creationDate?: string
  schedulePlan?: string
  otherNotes?: string
  createdAt?: string
  updatedAt?: string
  processId?: string
  processStatus?: number
  processLock?: boolean
  fromSync?: boolean
  versionId?: string
  [key: string]: any
}

export interface ProjectListRequest {
  current: number
  size: number
  projectQuery?: string
  projectType?: number | null
  businessType?: number | null
  projectTypeAttr?: number | null
  projectCategory?: number | null
  fundingChannel?: string
  projectLeaderId?: number | string | null
  fromSync?: boolean
}

export type ProjectFormData = ProjectCreateRequest & {
  id?: string | number
}
