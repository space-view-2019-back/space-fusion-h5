export interface ProjectItem {
  id: string
  name: string
  satelliteList: string[]
  chiefDesignerList: ChiefDesigner[]
}
export interface ChiefDesigner {
  id: string
  nickname: string
  avatar: string
  leader: boolean
}

export interface ManageProjectItem {
  id?: string
  dataId: string
  type: PermissionTypeEnum
  changeType: 0 | 1 // 0-添加 1-删除
  satelliteId: string
}

export interface ManageProject {
  systemId: string
  paramMap: Record<string, ManageProjectItem[]>
  insMap: Record<string, ManageProjectItem[]>
  resourceList: ManageProjectItem[]
  id?: string
  parentId?: string
  name: string
  satelliteList: string[]
  leaderList: string[]
}

export interface MemberPermissionAssign {
  paramMap: Record<string, ManageProjectItem[]>
  insMap: Record<string, ManageProjectItem[]>
  resourceList: ManageProjectItem[]
  teamId?: string
  userId?: string
  groupId?: string
}

export interface AddMember {
  paramMap: Record<string, ManageProjectItem[]>
  insMap: Record<string, ManageProjectItem[]>
  resourceList: ManageProjectItem[]
  teamId?: string
  userList?: string[]
  groupId?: string
}

export interface UserItem {
  label: string
  value: string
  selectable?: boolean
  children?: UserItem[]
}
export interface TransformUserItem {
  id?: string
  label: string
  key: string
  selectable?: boolean
  children?: TransformUserItem[]
  value: string
}

export interface QueryPermission {
  satelliteIds?: string[]
  satelliteId?: string // satelliteIds的第一项
  systemId: string
  assignType: AssignTypeEnum
  permissionType: PermissionTypeEnum
  parentTeamId?: string
  teamId?: string
  userId?: string
}

export interface QueryPermissionRes {
  l: string
  v: string
  k: string
  atv: boolean
  c?: QueryPermissionRes[]
}

export enum AssignTypeEnum {
  ProjectGroup, // 项目组
  ProjectSubGroup, // 项目子组
  ProjectGroupLeader, // 项目组组长
  ProjectGroupMember, // 项目组成员
  TEAM_QUERY, // 项目组查询
}

export enum PermissionTypeEnum {
  Resource = 0, // 资源(菜单)

  AllParameters = 1, // 所有参数（所有遥测包）
  SpecificPackage = 2, // 指定包（遥测）
  Parameter = 3, // 参数（遥测）

  AllCommands = 4, // 所有指令
  CommandGroup = 5, // 指令组
  Command = 6, // 指令（遥控）

  Subsystem = 7, // 分系统
}

export enum PageTypeEnum {
  LIST,
  TAB,
  DETAIL,
}

export enum SubjectTypeEnum {
  Team = 1,
  TeamMember,
}

export type TeamMemberItem = TeamMember | Team

export interface TeamMember {
  groupId: string
  teamMemberId: string
  tags: string // 可能是 JSON 字符串，需要解析
  name: string
  subjectType: SubjectTypeEnum.TeamMember
  userInfo: UserInfo
  removeFlag: boolean
  editFlag: boolean
  assignFlag: boolean
  queryFlag: boolean
  showAdd?: boolean
  tempTag?: string
  loading?: boolean
  avatar?: string
}

export interface Team {
  teamId: string
  name: string
  subjectType: SubjectTypeEnum.Team
  teamMemberList: UserInfo[] // 数组，包含团队成员信息
  removeFlag: boolean
  editFlag: boolean
  assignFlag: boolean
  queryFlag: boolean
  tags?: string | string[]
  showAdd?: boolean
  tempTag?: string
  loading?: boolean
}

export interface UserInfo {
  id: string
  nickname: string
  leader: boolean
}

export interface MemberListModel {
  id: string
  name: string
  satelliteList: string[]
  chiefDesignerList: ChiefDesignerList[]
}

interface ChiefDesignerList {
  id: string
  nickname: string
  avatar?: string
}
