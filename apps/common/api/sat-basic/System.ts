import axios from '../../utils/request'

export interface SystemVo {
  /**
   * 描述
   */
  description?: string
  /**
   * ID
   */
  id?: number | string
  /**
   * 系统维护时间（截止）
   */
  maintEndTime?: string
  /**
   * 系统名称
   */
  name?: string
  /**
   * 发布时间
   */
  pushTime?: string
  /**
   * 关联类型（0:未关联,1-卫星；2-卫星分系统,）
   */
  relatedType?: number
  /**
   * 系统状态（0 维护中  1 正常运行 2 停止使用 ）
   */
  status?: number
  /**
   * SVG信息
   */
  svg?: string
  /**
   * 路由地址
   */
  url?: string
  [property: string]: any
}

/**
 * 获取授权系统列表
 */
export const assignListApi = () => {
  return axios.get<SystemVo[]>(`/space-fusion-basic/system/assignList`, {})
}

/**
 * 获取系统选择列表
 */
export const selectListApi = () => {
  return axios.get<SystemVo[]>(`/space-fusion-basic/system/selectList`, {})
}

/**
 * 获取系统管理员列表
 */
export const getAdminListApi = () => {
  return axios.get<SystemVo[]>(`/space-fusion-basic/system/adminList`, {})
}

export function getSystemListApi() {
  return axios.postJson<any>('/space-fusion-basic/system/list', {})
}

/**
 * 保存或更新系统信息。
 */
export function updateSystemApi(data: any) {
  return axios.postJson<string>('/space-fusion-basic/system/save', data)
}

/**
 * 结束指定系统的维护状态。
 */
export function maintenanceEndApi(id: string) {
  return axios.post<string>('/space-fusion-basic/system/maintenanceEnd', {
    id,
  })
}

/**
 * 将指定系统设置为维护状态。
 */
export function maintenanceApi(id: string, endTime: string) {
  return axios.postJson<string>('/space-fusion-basic/system/maintenance', {
    id,
    endTime,
  })
}

/**
 * 删除系统。
 */
export function removeSystemApi(id: string) {
  return axios.post<string>('/space-fusion-basic/system/remove', {
    id,
  })
}

/**
 * 获取系统更新日志
 */
export const getLogsApi = () => {
  return axios.get<string>(`/space-fusion-basic/system/logs`, {})
}

/**
 * 保存系统更新日志
 */
export const saveLogsUpdateApi = (logData: string) => {
  return axios.postJson<string>(`/space-fusion-basic/system/logsUpdate`, {
    logData,
  })
}

// 获取系统时间
export const getSystemTimeApi = () => {
  return axios.postJson<string>('/space-fusion-basic/system/secTime', {})
}
