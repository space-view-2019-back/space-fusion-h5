import {
  LayoutTypeEnum,
  RelatedTypeEnum,
  SystemTypeEnum,
} from './ResourceTypes'

export type queryAuthedParamGroupQuery = {
  satelliteId?: string
  isQueryGroup?: boolean
  showParamIdMapping?: boolean
}

export type queryAuthedSatelliteGroupRES = {
  [key: string]: Satellite[]
}

export interface SatelliteGroupChildren {
  label: string
  value: string
}

export interface SatelliteGroup {
  label: string
  value: number
  children: SatelliteGroupChildren[]
}

export interface Satellite {
  id: string
  cnName: string
  enName: string
  catalogNumber: string
  stationCatalogNumber: string
  labelName: string
  status: boolean
  launchTime: string
  expInfo: string
  delayOffsetRange: string
  constellationId: string
  alias: string
  orbitDip: string
  orbitHeight: string
  signCode: string
  instructionXorKey: string
  instructionMethodCodeMap: string
  handleDataConfig: string
  codeRateConfig: string
  periodNumOffset: number
  systemConfig: string
  error: boolean
  frameParseConfig: string
  frameType: number
  sort: number
  constellation: string
  stationCount: string
  robotCount: string
  outAssistData: boolean
  regularFrameParseConfig: RegularFrameParseConfig
  cIds: string[]
  /** 视场配置（satelliteGroup 接口现已返回；大屏 3D 卫星视场可视化消费，可能缺省） */
  fovConfig?: SatFovConfig
}

/**
 * 卫星视场（FOV）配置 —— 对应后端 BSatellite.fovConfig
 */
export interface SatFovConfig {
  /** 传感器类型：RECTANGULAR = 矩形视场 / CIRCLE = 圆形视场 */
  sensorType?: 'RECTANGULAR' | 'CIRCLE'
  /** 最大侧摆角（度，绕光轴可偏摆范围，可视化后续迭代消费） */
  maxYawAngle?: number
  /** 垂直半视场角（度） */
  verticalHalfAngle?: number
  /** 水平半视场角（度，CIRCLE 时以垂直半角为准） */
  horizontalHalfAngle?: number
}

interface RegularFrameParseConfig {
  frameRegex: string
  checkSumDataType: string
  satelliteTimeBaseTime: string
  frameByteLen: number
  frameHeader: string
  identifier: string
  frameMatchIdentifier: string
  fixedPackageDataByteStart: number
  fixedPackageDataByteLen: number
  frameCountByteStart: number
  frameCountByteLen: number
  firstPackageHeaderPointerByteStart: number
  firstPackageHeaderPointerByteLen: number
  dataByteStart: number
  dataByteLen: number
  checksumByteStart: number
  checksumByteLen: number
}

export interface queryAuthedParamGroupRES {
  [key: string]: { [key: string]: queryAuthedParamGroupItem[] }
}
export interface queryAuthedParamGroupItem {
  id: string
  paraCode: string
  paraName: string
  pkgId: string
  customized: boolean
  procId: number
  procDesc: string
  type: number
  paraInfo: string
}

export interface userInfoRES {
  adminSystemSet: string[]
  avatar: string
  commonSystemSet: string[]
  superAdmin: boolean
  department: string
  position: string
  systems: string[]
  userId: string
  username: string
  [key: string]: any
}

interface Router {
  name: string
  path: string
  component: string
  meta?: Meta
  redirect?: string
  children?: Child2[]
}

interface Child2 {
  name: string
  path: string
  component: string
  meta: Meta2
}

interface Meta2 {
  satelliteRelated: boolean
  menuId: string
  resourceCodeMap: ResourceCodeMap2
}

interface ResourceCodeMap2 {
  [key: string]: number
}

interface Meta {
  satelliteRelated: boolean
  menuId: string
  resourceCodeMap: ResourceCodeMap
}

interface ResourceCodeMap {
  display: number
  TcpControl?: number
}

interface MenuResource {
  id: string
  menuId: string
  name: string
  code: string
  sort: number
  require: boolean
  satelliteId: string
  resourceCode: string
  interfaceUrl?: string
}

interface MenuTree {
  id: string
  parentId: string
  name: string
  url?: string
  component?: string
  sort: number
  icon: string
  hidden: boolean
  status: boolean
  external: boolean
  satelliteRelated: boolean
  layoutContent: boolean
  children: Child[]
  parentIds: any[]
  type: number
}

interface Child {
  id: string
  parentId: string
  name: string
  url: string
  component: string
  sort: number
  icon: string
  hidden: boolean
  status: boolean
  external: boolean
  satelliteRelated: boolean
  layoutContent: boolean
  children: any[]
  parentIds: any[]
  type: number
}

/**
 * 卫星参数级联选择对象
 */
export interface SatelliteParamCascadeSelect {
  label: string
  key: string
  value: string
  cIds: string[]
  children: { label: string; key: string; id: string }[]
}

interface Button {
  // Assuming buttons can have any structure
  [key: string]: string
}
export interface Resource {
  id: string
  name: string
  type: number
  systemId: string
  relatedType: RelatedTypeEnum
  icon: string
  path: string
  component: string
  layoutType: LayoutTypeEnum
  buttons: Button
  pubFlag: boolean
  systemType: SystemTypeEnum
  systemIdentityType?: string
}

export enum AuthMenueEnum {
  Menu = 1,
  Dir = 2,
}

export interface AuthMenuItem {
  name: string
  type: AuthMenueEnum
  systemId: string
  relatedType: number
  icon: string
  layoutType: number
  pubFlag: boolean
  resources: Resource[]
  systemType: SystemTypeEnum
  collapse?: boolean
  systemIdentityType?: string
}

export interface createOrUpdateUserQuery {
  id?: number | string
  username?: string
  password?: string
  nickname: string
  mobile: string
  avatar?: string
  position?: string
  deptId: number | string
  applyAt?: number | string
  dingId?: string
  gender?: string
  source?: string
  role: string
}

export interface getUserListQuery {
  queryKey?: string
  deptId?: number | string
  status?: string
  role?: string | null
}

export interface getUserListRES {
  id: number
  username: string
  nickname: string
  password: string
  avatar: string
  gender: number
  source: string
  mobile: string
  deptId: number
  position: string
  createTime: string
  loginInfo: string
  status: number
  role: number
  createdBy: number
  dingId: string
  applyAt: number
  caretakerTime: string
  onLine: boolean
  label: string
  value: string
  userExt?: UserExt
  parentId?: string
  buParentId?: string
}

export interface UserExt {
  id: number
  idNumber: string
  hireDate: string
  contractType: string
  employeeType: string
}

interface IChildren {
  label: string
  value: string
  key?: string
  key1?: string
  [key: string]: any
  children?: IChildren[]
}

export type selectUserListRES = {
  label: string
  value: string
  children: IChildren[]
}[]

export interface DDInfoRES {
  deptId: string
  position: string
  nickName: string
  dingId: string
  source: string
  deptPathList: string[]
  avatar: string
}

export interface LogoInfo {
  menuLogo: string
  screenLogo: string
  source: string
}

// 用户权限查看 - 按钮权限映射（权限键 → 描述文字）
// 权限键格式：
//   - 普通："页面访问"（全局按钮）
//   - 带卫星后缀："添加收藏:8"（动作:卫星ID）
export type ButtonPermissionMap = Record<string, string>

// 用户权限查看 - 资源（页面/功能点）
export interface UserPermissionResource {
  id: string
  name: string
  systemId: string
  type: number
  relatedType: number
  icon: string
  path: string
  component: string
  layoutType: number
  pubFlag: boolean
  buttons: ButtonPermissionMap
}

// 用户权限查看 - 菜单分组（type=1，含嵌套 resources）
export interface UserPermissionMenuGroup {
  name: string
  systemId: string
  type: number
  relatedType: number
  icon: string
  layoutType: number
  pubFlag: boolean
  resources: UserPermissionResource[]
}

// 用户权限查看 - 系统（一级分组）
export interface UserPermissionSystem {
  systemId: string
  systemName: string
  resources: UserPermissionMenuGroup[]
}

// 用户权限查看 - 接口返回
export interface getUserPermissionsRES {
  satellites: Record<string, string[]>
  satelliteNames: Record<string, string>
  menus: UserPermissionSystem[]
}
