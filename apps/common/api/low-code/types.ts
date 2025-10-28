export interface Prop {
  type: string
}

export interface ControlConfig {
  id: string
  type: string
  label: string
  field: string
  required: boolean
  props: Prop
  print: boolean
  componentType: string
}

export interface ControlConfig {
  controlType: string
  label: string
  fieldName: string
  required: boolean
  visible: boolean
  mainTableField: boolean
  subTableName?: any
  fieldLength?: any
  numberConfig?: any
  defaultValue?: any
  placeholder?: any
  controlConfig: ControlConfig
  options?: any
  dateConfig?: any
  tableConfig?: any
  fileConfig?: any
  sortOrder?: any
  deleted: boolean
}

export interface FormConfig {
  formName: string
  formDescription: string
  formStatus?: any
  controlConfigs: ControlConfig[] | string
  subTableConfigs?: any
}

export interface FormDetailRes {
  id: string
  formName: string
  formConfig: FormConfig
  mainTableName: string
  subTableNames: string
  formDescription: string
  formStatus: number
  formStatusText: string
  createTime: string
}

export interface Property {
  commonApprover: string
  userList: string[]
  actType: string
}

export interface UserItem {
  label: string
  value: string
  key: string
  key1: string
}

export interface ChildNode {
  type: string
  name: string
  nodeId: string
  prevId: string
  isDefaultName?: any
  isdefault?: any
  properties: Property
  childNode: ChildNode
  conditionNodes?: any
  userItem: UserItem[]
  value: string[]
}

export interface UserItem {
  label: string
  value: string
  key: string
  key1: string
}

export interface processJson {
  type: string
  name: string
  nodeId: string
  prevId?: any
  isDefaultName?: any
  isdefault?: any
  properties: Property
  childNode: ChildNode
  formEditPermPropertiesList?: any[]
  conditionNodes?: any
  userItem: UserItem[]
}

//  ---------------------------------   处理审批操作（同意、拒绝、撤销等）  ---------------------------------------
export interface Key {}
export interface ProcessVariable {
  key: Key
}

export interface Key {}

export interface ExtParam {
  key: Key
}

export interface ApplyNodeApi {
  nodeId: string
  approvalRecordId?: string
  taskId?: string
  description?: string
  operationType?: string
  processStatus: string
  comment?: string
  nextApproverIds?: number[]
  rollbackTargetNodeId?: string
  ccUserIds?: number[]
  processVariables?: ProcessVariable
  attachments?: string[]
  priority?: number
  sendNotification?: boolean
  notificationTypes?: string[]
  extParams?: ExtParam
}
