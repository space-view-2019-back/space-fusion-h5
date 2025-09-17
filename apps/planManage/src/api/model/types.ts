export interface BaseData<T> {
  info: T
  success: boolean
}

/**
 * 保存基本信息
 */
export type ApplyInfoList = {
  applyStatus: string | number
  operateType: string | number
  userId: string | number
}
export interface SaveBasicInfoData {
  applyInfoList: ApplyInfoList[]
  area: string | number
  code: string
  description: any
  name: string
}

/**
 * 保存合同信息
 */
export interface SaveContractInfoData {
  name: string
  planCompleteTime: string
  checkNode: string
  completeType: string
  description: string
  modelId: string
  id: string
}

/**
 * 查询合同信息列表
 */
export interface GetContractListResult {
  checkNode: boolean
  completeType: string
  createTime: string
  createUserId: number
  description: string
  id: number
  modelVersionId: number
  name: string
  planCompleteTime: string
  status: string
  updateTime: string
  updateUserId: number
}

/**
 * 保存基本信息
 */
export interface GetModelListData {
  area: string | number
  code: string
  launchResult: boolean | null
  name: string
  status: string
}

export interface SaveBasicInfoResult {
  info: {}
}

/**
 * 获取指定类型的下拉列表
 */
export interface getSelectOptionsData {
  typeList: number[]
}

export interface getSelectOptionsResult {
  success: boolean
  info: {
    [key: string]: { label: string; value: string; children: [] }[]
  }
}

/**
 * 保存型号详情
 */
export interface SaveApplyDetailData {
  applyInfoList: ApplyInfoList
  applyStatus: string
  area: string
  code: string
  description: string
  devStage: string
  flagStatus: string
  group: string
  id: number
  launchAddr: string
  launchCarry: boolean
  launchInFactoryTime: string
  launchMix: boolean
  launchOutFactoryTime: string
  launchPlanTime: string
  launchResult: boolean
  launchRocket: string
  launchSatellite: string
  name: string
  projectUser: string
  runTime: string
  satelliteCount: number
  spaceWeight: string
  status: string
  techUserId: string
  type: string
  useAccount: string
}

/**
 * 查询合同信息
 */

export interface getQueryContractListData {
  endTime: string
  modelId: number
  startTime: string
}

/**
 * 更新所有计划描述
 */

export interface updatePlanDescData {
  dataId: string
  applyType: string
  description: string
}

/**
 * SavePlanDto
 */
export interface SaveInfoApiData {
  /**
   * 校对人ID
   */
  approveId?: number
  /**
   * 完成形式
   */
  completionFormat?: string
  /**
   * 研制阶段
   */
  developmentStage?: string
  /**
   * 计划结束时间
   */
  endDate: string
  /**
   * 输入条件
   */
  inputConditions?: string
  /**
   * 所属型号
   */
  modelId?: number
  /**
   * 审批信息
   */
  nodeVos: SfProcessNodeVo[]
  /**
   * 父节点ID (例如：月度计划关联的年度计划ID)
   */
  parentId?: number
  /**
   * 计划内容
   */
  planContent?: string
  /**
   * 计划标签 (考核/调度 或 专业室/项目组)
   */
  planLabel?: string
  /**
   * 计划级别 (公司级/部门级)
   */
  planLevel?: string
  /**
   * 计划级别
   */
  planType: number
  /**
   * 所属项目/项目组
   */
  projectInfo?: string
  /**
   * 责任部门ID
   */
  responsibleDepartmentId: number
  /**
   * 责任人
   */
  responsiblePersonId: number
  /**
   * 计划开始时间
   */
  startDate: string
  [property: string]: any
}

/**
 * com.sf.core.model.vo.process.SfProcessNodeVo
 *
 * SfProcessNodeVo
 */
export interface SfProcessNodeVo {
  /**
   * 用户审批来源
   */
  applyKey?: string
  /**
   * 审批类型：0-会签 1-或签
   */
  applyType?: number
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
  id: number
  /**
   * 节点名称
   */
  nodeName: string
  /**
   * 节点输入类型
   */
  nodeType: number
  /**
   * 是否必填
   */
  required?: boolean
  /**
   * 序号
   */
  sequence: number
  /**
   * 模板ID
   */
  templateId: number
  [property: string]: any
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
  buParentId?: number
  /**
   * 部门
   */
  department?: string
  /**
   * 部门id
   */
  deptId?: number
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
  id: number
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
  parentId?: number
  /**
   * 职位
   */
  position?: string
  /**
   * 顶层部门ID
   */
  rootDeptId?: number
  [property: string]: any
}
