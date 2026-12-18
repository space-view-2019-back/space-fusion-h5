import request from '@/utils/request'

/**
 * 获取项目下拉选项，local 为 true 时仅返回本地项目
 * 后端以查询参数接收 local，同时保留 body 字段兼容旧调用方式
 */
export function getPlanSelectApi(local: boolean = true) {
  return request.postJson<any[]>(
    `/space-fusion-biz-ops/project/getPlanSelect?local=${local}`,
    { local }
  )
}

/**
 * 创建项目（项目代号由后端按项目分类编号规则自动生成）
 */
export function createProjectApi(
  data: ProjectCreateRequest
): Promise<ResponseData<number>> {
  return request.postJson('/space-fusion-biz-ops/project/create', data)
}

/**
 * 更新项目（项目代号保持不变）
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
    projectId: String(projectId),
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
  dataId: string | number
}): Promise<ResponseData<boolean>> {
  return request.postJson('/space-fusion-biz-ops/project/delete', {
    dataId: String(data.dataId),
  })
}

/**
 * 开拓转立项（projectType：1-开拓项目 → 2-立项项目）
 */
export function applyEstablishedProjectApi(
  projectId: string | number
): Promise<ResponseData<boolean>> {
  return request.postJson('/space-fusion-biz-ops/project/applyEstablished', {
    projectId: String(projectId),
  })
}

/**
 * 项目导入解析行（与后端 ProjectImportRowVO 对齐）
 * 解析模板按行返回字段，前端写入草稿；不落库。
 */
export interface ProjectImportRowVO {
  /** Excel 行号 */
  rowNum?: number
  /** 项目名称 */
  projectName?: string
  /** 项目分类：1-型号 2-单机产品销售 3-协外 4-预先研究 5-自主研发 */
  projectCategory?: string | number
  /** 用户，委托方/客户单位名称 */
  userName?: string
  /** 项目负责人姓名，模板填写的真实姓名原文 */
  projectLeaderName?: string
  /** 用户初步诉求 */
  userInitialDemand?: string
  /** 项目类型：1-开拓项目，2-立项项目 */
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

/**
 * 项目关闭类型：2-转订单 3-关闭
 * 与后端 ProjectCloseDTO.closeType 枚举一致
 */
export type ProjectCloseType = 2 | 3

/**
 * 关闭项目（转订单 / 关闭）
 * closeType=2 转订单时必须传 transferAmount（万元，最多2位小数）
 */
export function closeProjectApi(data: {
  projectId: string | number
  closeType: ProjectCloseType
  transferAmount?: number
}): Promise<ResponseData<boolean>> {
  return request.postJson('/space-fusion-biz-ops/project/close', {
    projectId: String(data.projectId),
    closeType: data.closeType,
    transferAmount: data.transferAmount,
  })
}

/** 项目进展填报记录（与后端 ProjectProgressVO 对齐） */
export interface ProjectProgressItem {
  /** 记录ID */
  id?: string
  /** 项目ID */
  projectId?: string
  /** 项目代号 */
  projectNumber?: string
  /** 当期进展 */
  currentProgress?: string
  /** 下期计划 */
  nextPlan?: string
  /** 填报时间 */
  createdAt?: string
  /** 填报人ID */
  createdBy?: string
  /** 填报人姓名 */
  createdByName?: string
}

/**
 * 查询项目进展填报历史（按填报时间倒序）
 */
export function listProjectProgressApi(
  projectId: string | number
): Promise<ResponseData<ProjectProgressItem[]>> {
  return request.postJson('/space-fusion-biz-ops/project/progress/list', {
    projectId: String(projectId),
  })
}

/**
 * 项目进展填报
 */
export function reportProjectProgressApi(data: {
  projectId: string | number
  currentProgress: string
  nextPlan: string
}): Promise<ResponseData<number>> {
  return request.postJson('/space-fusion-biz-ops/project/progress/report', {
    projectId: String(data.projectId),
    currentProgress: data.currentProgress,
    nextPlan: data.nextPlan,
  })
}

// 分页结果类型
export interface PageResult<T> {
  records: T[]
  total: number
  current: number
  size: number
}

/** 项目创建字段（与后端 ProjectCreateDTO 对齐） */
export interface ProjectCreateRequest {
  /** 项目名称，全系统唯一，最长200字 */
  projectName: string
  /** 项目分类：1-型号 2-单机产品销售 3-协外 4-预先研究 5-自主研发 */
  projectCategory: number
  /** 用户，委托方/客户单位名称，最长200字 */
  userName: string
  /** 项目负责人人员ID */
  projectLeaderId: string | number
  /** 责任部门ID，必填 */
  responsibleDeptId: string
  /** 用户初步诉求，最长1000字 */
  userInitialDemand?: string
  /** 项目类型：1-开拓项目，2-立项项目 */
  projectType: number
  /** 创建日期，不传则取填写当天 */
  createdAt?: string
}

export interface ProjectUpdateRequest extends ProjectCreateRequest {
  id: string | number
}

export interface ProjectDetail extends ProjectCreateRequest {
  id: string | number
  /** 项目代号，后端自动生成 */
  projectNumber?: string
  projectLeaderName?: string
  /** 责任部门名称（后端冗余存储，便于列表展示） */
  responsibleDeptName?: string
  /** 项目状态：1-推进中 2-转订单 3-关闭 */
  projectStatus?: number | string
  /** 转订单金额（万元），状态为转订单时写入 */
  orderAmount?: number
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
  projectName?: string
  projectNumber?: string
  projectType?: number | string
  projectCategory?: number | string
  userName?: string
  projectLeaderId?: string | number
  projectLeaderName?: string
  /** 责任部门ID */
  responsibleDeptId?: string | number
  /** 责任部门名称 */
  responsibleDeptName?: string
  /** 项目状态：1-推进中 2-转订单 3-关闭 */
  projectStatus?: number | string
  /** 转订单金额（万元），状态为转订单时写入 */
  orderAmount?: number
  userInitialDemand?: string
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
  /** 关键字，按项目名称、项目代号模糊匹配 */
  projectQuery?: string
  /** 项目类型：1-开拓项目，2-立项项目 */
  projectType?: number | string | null
  /** 项目分类 */
  projectCategory?: number | string | null
  /** 项目状态：1-推进中 2-转订单 3-关闭 */
  projectStatus?: number | string | null
  /** 项目负责人人员ID，精确匹配 */
  projectLeaderId?: number | string | null
}

export type ProjectFormData = ProjectCreateRequest & {
  id?: string | number
  projectNumber?: string
  projectLeaderName?: string
}
