import axios from '../../utils/request'

export interface RoleUser {
  id: string
  nickname: string
  avatar: string
  department: string
  dingId: string
  dingUnionId: string
  deptId: string
  position: string
  parentId?: string
  buParentId?: string
}

export interface RoleItem {
  id: string
  dingRoleId: string
  roleName: string
  roleGroupId: string
  isNecessary: boolean
  status: number
  users?: (RoleUser | null)[]
}

export interface RoleTreeItem {
  id: string
  dingGroupId: string
  groupName: string
  description: string
  status: number
  roles?: RoleItem[]
}

/**
 * 获取角色组和角色的树形结构列表。
 */
export const getRoleTreeListApi = () => {
  return axios.postJson<RoleTreeItem[]>(`/space-fusion-basic/role/tree`, {})
}

/**
 * 获取角色用户映射
 */
export const getRoleUserMapApi = (roleList: string[]) => {
  return axios.postJson<any>(
    `/space-fusion-basic/role/getUserMapByRoles`,
    roleList
  )
}
