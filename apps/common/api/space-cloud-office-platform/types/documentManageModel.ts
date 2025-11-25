export interface GetTemplateConfigData {
  subTemplateType?: number | string
  templateType: number | string
  systemId: number | string
  loginId: number | string
  groupKey?: number
}

export interface GetTemplateConfigRES {
  id: number
  templateId: number
  nodeName: string
  nodeStatus: null
  nodeType: number
  sequence: number
  required: boolean
  handleInfos: HandleInfo[]
  leader: string // 添加leader属性
}

interface HandleInfo {
  id: number
  nickname: string
  avatar: string
  leader: any
}

export interface SubmitOfficialReleaseData {
  title: string
  files: number
  urgency: number
  mainRecipient: string
  ccRecipient: string
  officialNo: string
  printCount: number
  nodeVos: NodeVo[]
  sendDing: boolean
  fileList: string[]
}

interface NodeVo {
  id: number | string
  templateId: number | string
  nodeName: string
  nodeStatus: number | string
  nodeType: number | string
  sequence: number | string
  handleInfos: NodeVoHandleInfo[]
}

interface NodeVoHandleInfo {
  id: number | string
  nickname: string
  avatar: string
  leader: any
}

export interface GetSendListData {
  size?: number | string
  current: number | string
  systemId: string
  dataKey?: string
  templateType?: '0' | '1' // 0 发文 1 传阅
  type?: '' | '1' | '2' | '3' // 1 待我处理 2 我已处理 3 抄送我的
}

export interface GetSendListRES {
  records: GetSendListRecord[]
  total: number
  size: number
  current: number
  orders: Order[]
  optimizeCountSql: boolean
  searchCount: boolean
  optimizeJoinOfCountSql: boolean
  maxLimit: number
  countId: string
}

interface Order {
  column: string
  asc: boolean
}

export interface GetSendListRecord {
  id: number
  systemId: number
  templateId: number
  refInfo: string
  subject: string
  refId: number
  processStatus: number
  createAt: string
  handleSequence: number
  createBy: number
  updateAt: string
  updateBy: number
  handleNode: string
  type: '0' | '1' // 0 发文 1 传阅
}

export interface getSendDetailRES {
  obj: any
  templateType: number
  processNodeList: ProcessNodeList[]
  processStatus: number
  nodeId: number | string
}

interface ProcessNodeList {
  id: number
  templateId: number
  nodeName: string
  nodeStatus: number
  nodeType: number
  sequence: number
  required: boolean
  handleInfos: HandleInfo[]
}

interface HandleInfo {
  id: number
  nickname: string
  avatar: string
  leader: any
  handleTime: string
  dingId: string
}

export interface TransferReadData {
  releaseId: number
  nodeVos: ReadNodeVo[]
  sendDing: boolean
}

interface ReadNodeVo {
  id: number | string
  templateId: number | string
  nodeName: string
  nodeStatus: number
  nodeType: number | string
  sequence: number | string
  required: boolean
  handleInfos: string
}

export interface DocListRES {
  id: number
  title: string
  fileCount: number
  files: string
  urgency: number
  mainRecipient: string
  ccRecipient: string
  officialNo: string
  printCount: number
  createdAt: string
  createdBy: number
}

export interface SubmitUser {
  id: string
  nickname: string
  avatar: string
  department: string
  dingId: string
  dingUnionId: string
  deptId: string
  position: string
  parentId: string
  buParentId: string
}

export interface RefVo {
  label: string
  value: string
}

export interface CustomParamMap {}

export interface Record {
  id: string
  templateId: string
  type: number
  refInfo: string
  refId: string
  processStatus: number
  createAt: string
  updateAt: string
  updateBy: string
  handleNode: string
  submitUser: SubmitUser
  refVo: RefVo[]
  customParamMap: CustomParamMap
  nodeId: number | string
}

export interface HandApplyCenterRES {
  records: Record[]
  total: number
  size: number
  current: number
  type: number
  loginId: string
  pages: number
}
