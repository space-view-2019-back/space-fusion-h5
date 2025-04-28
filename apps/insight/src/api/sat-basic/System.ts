import axios from '@/utils/request'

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
