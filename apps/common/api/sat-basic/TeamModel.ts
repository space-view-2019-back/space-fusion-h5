import axios from '../../utils/request'
import {
  AddMember,
  ManageProject,
  MemberListModel,
  MemberPermissionAssign,
  ProjectItem,
  QueryPermission,
  QueryPermissionRes,
  TeamMemberItem,
  UserItem,
} from './types/TeamModelTypes'

export default class TeamAPI {
  /**
   * 获取项目组列表
   */
  static getTeamList(systemId: string) {
    return axios.postJson<ProjectItem[]>(`/space-fusion-basic/team/list`, {
      systemId,
    })
  }
  /**
   * 获取项目组数量统计
   */
  static getTeamCount() {
    return axios.get<number>(`/space-fusion-basic/team/count`, {})
  }
  /**
   * 新增或更新项目组
   */
  static manageProject(data: ManageProject) {
    return axios.postJson<null>(`/space-fusion-basic/team/manage`, data)
  }
  /**
   * 删除项目组(groupId)
   */
  static remove(teamId: string) {
    return axios.post(`/space-fusion-basic/team/remove`, { teamId })
  }
  /**
   * 项目子组调整
   */
  static manageChild(data: ManageProject) {
    return axios.postJson<null>(`/space-fusion-basic/team/manageChild`, data)
  }
  /**
   * 添加项目组成员
   */
  static addMember(data: AddMember) {
    return axios.postJson<null>(`/space-fusion-basic/team/addMember`, data)
  }
  /**
   * 项目组成员权限分配
   */
  static memberPermissionAssign(data: MemberPermissionAssign) {
    return axios.postJson<null>(
      `/space-fusion-basic/team/memberPermissionAssign`,
      data
    )
  }
  /**
   * 获取项目组成员列表
   * @param groupId 根节点id
   * @param teamId 当前节点id
   */
  static teamMemberList(systemId: string, teamId?: string) {
    return axios.postJson<TeamMemberItem[]>(
      `/space-fusion-basic/team/teamMemberList`,
      {
        systemId,
        teamId,
      }
    )
  }
  /**
   * 获取权限分配情况
   */
  static queryPermission(data: QueryPermission) {
    return axios.postJson<QueryPermissionRes[]>(
      `/space-fusion-basic/team/queryPermission`,
      data
    )
  }
  /**
   * 获取可分配用户列表
   */
  static userList(groupId?: string) {
    return axios.get<UserItem[]>(`/space-fusion-basic/team/userList`, {
      groupId,
    })
  }
  /**
   * 更新项目组成员标签
   */
  static updateMemberTag(id: string, tags: string) {
    return axios.postJson(`/space-fusion-basic/team/updateMemberTag`, {
      id,
      tags,
    })
  }
  /**
   * 移除项目组成员
   */
  static removeMember(teamMemberId: string) {
    return axios.post(`/space-fusion-basic/team/removeMember`, {
      teamMemberId,
    })
  }
  /**
   * 获取项目组选择列表
   */
  static teamList(groupId: string) {
    return axios.post<OptionType[]>(`/space-fusion-basic/team/teamList`, {
      groupId,
    })
  }
  /**
   * 校验当前用户在指定项目组的创建权限
   */
  static validCreate(groupId: string) {
    return axios.post<boolean>(`/space-fusion-basic/team/validCreate`, {
      groupId,
    })
  }

  /**
   * 根据卫星获取项目组人员清单
   */
  static memberList(satelliteId: string, systemId: string) {
    return axios.postJson<MemberListModel[]>(
      `/space-fusion-basic/team/memberList`,
      {
        satelliteId,
        systemId,
      }
    )
  }

  /**
   * 设置管理员信息，会在普通用户和管理之间互相切换
   */
  static setAdmin(teamMemberId: string) {
    return axios.post(`/space-fusion-basic/team/setAdmin`, {
      teamMemberId,
    })
  }

  /**
   * 保存项目组。
   */
  static save(parentId: string, name: string, id?: string) {
    return axios.postJson(`/space-fusion-basic/team/save`, {
      parentId,
      name,
      id,
    })
  }

  /**
   * 设置用户权限类型，会在组权限和定义权限互相切换
   */
  static setCustomPermission(teamMemberId: string) {
    return axios.post(`/space-fusion-basic/team/setCustomPermission`, {
      teamMemberId,
    })
  }

  /**
   * 分配权限,作用于项目组，自定义权限用户和部门
   */
  static assignPermission(data: ManageProject) {
    return axios.postJson(`/space-fusion-basic/team/assignPermission`, data)
  }
}
