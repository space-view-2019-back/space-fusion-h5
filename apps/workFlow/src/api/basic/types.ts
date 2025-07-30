/**
 * 基础返回信息
 */
export interface BasicModel<T> {
  success: boolean
  info: T
  msg?: string
  code?: string
}

/**
 * 菜单查询参数类型声明
 */
export interface UnWageList {
  endDate: string
  startDate: string
}

export type typeEnum =
  | 'USER_GROUP_LIST'
  | 'ROLE_LIST'
  | 'NODE_DELAY_LIST'
  | 'SYSTEM_LIST'
  | 'POSITION_LIST'

export interface EnumListModal {
  id: string
  label: string
  name: string
  sort: number
  status: number
  type: number
  value: string
}
