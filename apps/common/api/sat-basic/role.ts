import axios from '../../utils/request'

export interface RoleTreeItem {
  description: string
  dingGroupId: string
  groupName: boolean
  id: string
  roleName: string
  status: number
  children: RoleTreeItem[]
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
