/**
 * 删除计划信息
 */
/**
 * DeletePlanDto
 */
export interface RemovePlanApiData {
  /**
   * 数据ID
   */
  dataId: number | string
  /**
   * 审批信息
   */
  nodeVos?: SfProcessNodeVo[]
}

export interface SfProcessNodeVo {
  /**
   * 用户审批来源
   */
  applyKey?: string
  /**
   * 审批类型：0-会签 1-或签
   */
  applyType?: number | string
  /**
   * 自动审批
   */
  autoApply?: boolean
  /**
   * 处理人信息
   */
  handleInfos?: UserBasicInfoVo[]
  /**
   * 节点ID
   */
  id: number | string
  /**
   * 节点名称
   */
  nodeName: string
  /**
   * 节点输入类型
   */
  nodeType: number | string
  /**
   * 是否必填
   */
  required?: boolean
  /**
   * 序号
   */
  sequence: number | string
  /**
   * 模板ID
   */
  templateId: number | string
}
/**
 * com.sf.core.model.vo.user.UserBasicInfoVo
 *
 * UserBasicInfoVo
 */
export interface UserBasicInfoVo {
  /**
   * 头像
   */
  avatar?: string
  /**
   * 业务上级
   */
  buParentId?: number | string
  /**
   * 部门
   */
  department?: string
  /**
   * 部门id
   */
  deptId?: number | string
  /**
   * 钉钉ID
   */
  dingId?: string
  /**
   * 钉钉ID
   */
  dingUnionId?: string
  /**
   * 头像
   */
  id: number | string
  /**
   * 组长标识
   */
  leader?: boolean
  /**
   * 昵称
   */
  nickname?: string
  /**
   * 上级
   */
  parentId?: number | string
  /**
   * 职位
   */
  position?: string
  /**
   * 顶层部门ID
   */
  rootDeptId?: number | string
  [property: string]: any
}

export interface NodeVo {
  id: number | string
  templateId: number | string
  nodeName: string
  nodeType: number | string
  applyType: number | string
  sequence: number | string
  required: boolean
  applyKey: string
  autoApply: boolean
  handleInfos: string
}

export interface SaveInfoApiData {
  id?: number | string
  planType: number | string
  planContent: string
  startDate: string
  endDate: string
  responsiblePersonId: number | string
  responsibleDepartmentId: number | string
  completionApproveId: number | string
  parentId: number | string
  modelId: number | string
  completionFormat: string
  developmentStage: string
  inputConditions: string
  projectInfo: string
  planLabel: string
  planLevel: string
  nodeVos: NodeVo[]
  processType: string
  processStatus: any
  devGroup: string
}

export enum TemplateType {
  CONTRACT = '1', // 合同节点
  ANNUAL = '2', // 年度节点
  MONTHLY = '3', // 月度节点
  AEROSPACE = '4', // 宇航能力建设计划
  DEPARTMENT = '5', // 部门管理专用
}

export enum TemplateTypeQuery {
  CONTRACT = 'CONTRACT', // 合同节点
  ANNUAL = 'ANNUAL', // 年度节点
  MONTHLY = 'MONTHLY', // 月度节点
  AEROSPACE = 'AEROSPACE', // 宇航能力建设计计划
  DEPARTMENT = 'DEPARTMENT', // 部门管理专用
  PERSON = 'PERSON', // 个人计划
}

export enum SubTemplateType {
  CREATE = '1', // 新增
  EDIT = '2', // 编辑
  ADJUST = '3', // 调整
  DELETE = '4', // 删除
  COMPLETE = '5', // 完成
}

export interface GetProcessNodeApiData {
  templateType: TemplateType
  systemId: number | string
  subTemplateType: SubTemplateType
  loginId?: number | string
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
  userId: string | string[] // 绑定的值
}

export interface Record {
  id: string
  planType: string
  planContent: string
  startDate: string
  endDate: string
  status: string
  responsiblePersonId: string
  responsibleDepartmentId: string
  modelId: string
  completionFormat: string
  developmentStage: string
  inputConditions: string
  projectInfo: string
  planLabel: string
  planLevel: string
  delFlag: number
  completionApproveId: string
  createdAt: string
  createdBy: string
  updatedAt: string
  processId: string
  lock: boolean
  processLock: boolean
  processStatus: number
  dataLock: boolean
  overdueMinute?: number | string
}

export interface GetPlanListApiRES {
  records: Record[]
  total: number
  size: number
  current: number
  planType: string
  planContent: string
  pages: number
}

export interface HandleInfo {
  id: string
  nickname: string
  avatar: string
  department: string
  rootDeptId: string
  dingId: string
  dingUnionId: string
  deptId: string
  position: string
  parentId: string
  buParentId: string
}

export interface getProcessNodeRES {
  id: string
  templateId: string
  nodeName: string
  nodeType: number
  applyType: number
  sequence: number
  required: boolean
  autoApply: boolean
  handleInfos: HandleInfo[]
  firstSeq: boolean
  applyKey: string
}

// /**
//  * 合同节点
//  */
// CONTRACT('CONTRACT', 1, '合同节点'),
//   /**
//    * 年度节点
//    */
//   ANNUAL('ANNUAL', 2, '年度节点'),
//   /**
//    * 月度节点
//    */
//   MONTHLY('MONTHLY', 3, '月度节点'),
//   /**
//    * 宇航能力建设计划
//    */
//   AEROSPACE('AEROSPACE', 4, '宇航能力建设计划'),
//   /**
//    * 部门管理专用
//    */
//   DEPARTMENT('DEPARTMENT', 5, '部门管理专用')

// /**
//    * 新增审批
//    */
// CREATE("CREATE",1,"新增"),
// /**
//  * 编辑审批"
//  */
// EDIT("EDIT",2,"编辑"),
// /**
//  * 调整审批
//  */
// ADJUST("ADJUST",3,"调整"),
// /**
//  * 删除审批
//  */
// DELETE("DELETE",4,"删除"),
// /**
//  * 完成审批
//  */
// COMPLETE("COMPLETE",5,"完成")

// 315	合同节点-完成  3 主类型  1合同类型 1 操作类型
// 314	合同节点-删除
// 313	合同节点-调整
// 312	合同节点-编辑
// 311	合同节点-新增
