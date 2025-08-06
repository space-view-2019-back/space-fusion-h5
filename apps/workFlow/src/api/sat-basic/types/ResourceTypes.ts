export interface DirItem {
  id: string
  systemId: string
  parentId: string
  name: string
  type: string
  relatedType: RelatedTypeEnum
  icon: string
  path: string
  component: string
  permissionCode: string
  sort: number
  layoutFlag: boolean
  status: boolean
  description: string
  systemType: SystemTypeEnum
  layoutType: LayoutTypeEnum
  [key: string]: any
}

export interface ManageDir {
  id?: string
  systemId: string
  parentId: null | string
  name: string
  sort: number
  icon: string
  status: boolean
  systemType: SystemTypeEnum
}

export interface MenuItem {
  id?: string
  parentId: string
  name: string
  relatedType: RelatedTypeEnum
  icon: string
  path: string
  component: string
  permissionCode: string
  sort: number
  layoutType: LayoutTypeEnum
  status: boolean
  description: string
  systemType: SystemTypeEnum
  pubFlag: boolean
  funcType: ResourceFuncTypeEnum
}

export interface ResourceItem {
  id: string
  parentId: string
  name: string
  type: ResourceType
  relatedType: RelatedTypeEnum
  icon: string
  path: string
  component: string
  permissionCode: string
  sort: number
  layoutFlag: boolean
  status: boolean
  systemType: SystemTypeEnum
}

export type TransformResource = Omit<ResourceItem, 'path'> & {
  path: string[]
}

export interface ManageResource {
  id?: string
  parentId: string
  name: string
  apiList: string[]
  permissionCode: string
  relatedType: RelatedTypeEnum
  sort: number
  status: boolean
  systemType: SystemTypeEnum
}

export enum ResourceFuncTypeEnum {
  NORMAL,
  TELEMETRY,
  REMOTE_CONTROL,
  AIS,
}

export enum LayoutTypeEnum {
  NORMAL_LAYOUT,
  EXT_LINK,
  CUSTOM_LAYOUT,
}

// 枚举类型定义
export enum ResourceType {
  MENU = 1,
  DIRECTORY = 2,
  EXTERNAL_LINK = 3,
  BUTTON = 4,
}

export enum RelatedTypeEnum {
  UN_RELATE, // 未关联
  SATELLITE, // 卫星
  SUB_SYSTEM, // 子系统
}

interface DetailListItem {
  path: string // 详细路径
  description: string // 详细描述
  relatedSatellite: boolean // 是否相关卫星
  detailList: DetailListItem[] // 可能包含的子详细列表
}

export interface ApiListItem {
  path: string // API 路径
  fullPath?: string
  description: string // API 描述
  relatedSatellite: boolean // 是否相关卫星
  detailList: DetailListItem[] // 详细列表
  label?: string
  value?: string
  children?: ApiListItem[]
}

export interface ChangeSort {
  srcId: string
  tarId: string
  moveDown: boolean
}

export enum SystemTypeEnum {
  SAT_MANGER, // 运管系统
  DATA_PLATFORM, // 数据平台
}
