import request from '@/utils/request'

/**
 * 获取模型选择列表
 */
export function getPlanSelectApi(local: boolean = false) {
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
  projectId: string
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

// 分页结果类型
export interface PageResult<T> {
  records: T[]
  total: number
  current: number
  size: number
}

// 项目创建请求
export interface ProjectCreateRequest {
  projectName: string // 项目名称
  projectAbbreviation: string // 项目简称
  projectNumber: string // 项目编号
  creatorUserId: string // 创建人用户ID
  creationDate: string // 创建日期
  projectAttributes: string // 项目属性
  fundingSource: string // 资金来源
  customerName: string // 客户名称
  establishmentBasis: string // 立项依据
  projectLeaderId: string // 项目负责人ID
  developmentCycle: string // 开发周期
  deliverables: string // 交付物
  startTime: string // 开始时间
  projectCategory: string // 项目类别
  projectBackground: string // 项目背景
  otherNotes: string // 其他说明
}

// 项目更新请求
export interface ProjectUpdateRequest extends ProjectCreateRequest {
  id: string // 项目ID
}

// 项目详情
export interface ProjectDetail extends ProjectCreateRequest {
  id: string // 项目ID
  createTime?: string // 创建时间
  updateTime?: string // 更新时间
}

// 项目列表项
export interface ProjectListItem {
  id: string
  projectName: string
  projectAbbreviation: string
  projectNumber: string
  creatorUserId: string
  creationDate: string
  projectAttributes: string
  fundingSource: string
  customerName: string
  establishmentBasis: string
  projectLeaderId: string
  developmentCycle: string
  deliverables: string
  startTime: string
  projectCategory: string
  projectBackground: string
  otherNotes: string
  createTime: string
  updateTime: string
  [key: string]: any
}

// 项目列表请求
export interface ProjectListRequest {
  current: number // 当前页
  size: number // 每页大小
  projectName?: string // 项目名称（可选）
  projectNumber?: string // 项目编号（可选）
  projectCategory?: string // 项目类别（可选）
  customerName?: string // 客户名称（可选）
  projectQuery?: string // 搜索内容（可选）
  fromSync?: boolean // 是否从同步获取（可选）
}

// 项目表单数据
export interface ProjectFormData {
  id?: string
  projectName: string
  projectAbbreviation: string
  projectNumber: string
  creatorUserId: string
  creationDate: string
  projectAttributes: string
  fundingSource: string
  customerName: string
  establishmentBasis: string
  projectLeaderId: string
  developmentCycle: string
  deliverables: string
  startTime: string
  projectCategory: string
  projectBackground: string
  otherNotes: string
}
