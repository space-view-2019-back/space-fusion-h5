// ==================== 后端数据结构 ====================

/**
 * 流程计划节点关联的表单项
 * 注意：这个不是节点之间的连接关系，而是节点绑定的表单项目
 */
export interface ProcessPlanNodeJoin {
  targetFormId: string // 表单ID
  checkRecordUserIdList: string[] // 检查/记录人员列表
  reviewUserIdList: string[] // 复核人员列表
  approveUserIdList: string[] // 批准人员列表
  expanded?: boolean // 前端UI展开状态（可选）
}

/**
 * 流程计划节点
 */
export interface ProcessPlanNode {
  id?: number // 节点ID
  sequence: number // 序号（用于排序和确定连接顺序）
  code: string // 节点编码
  name: string // 节点名称
  approvalStatus?: number // 审批状态：0=未完成，1=已完成
  processPlanNodeJoinList: ProcessPlanNodeJoin[] // 该节点绑定的表单项目列表（不是节点连接关系）
}

/**
 * 流程计划（后端返回的数据结构）
 */
export interface ProcessPlan {
  id?: number // 流程计划ID
  name?: string // 流程计划名称
  loginId?: number // 登录ID
  processPlanNodeList: ProcessPlanNode[] // 节点列表
}

// ==================== 前端使用的数据结构 ====================

/**
 * 前端展示用的节点
 */
export interface Node {
  onlyId: string // 节点唯一标识（前端生成）
  backendId?: number // 后端节点ID
  type: 'start' | 'process' | 'end' // 节点类型：开始、流程、结束
  label: string // 节点主标签
  subLabel?: string // 节点副标签
  x: number // 节点 X 坐标
  y: number // 节点 Y 坐标
  completed: boolean // 是否完成
  formCount: number // 包含的表单数量
  sequence?: number // 序号（从后端数据映射）
  code?: string // 节点编码（从后端数据映射）
  processPlanNodeJoinList: ProcessPlanNodeJoin[]
}

/**
 * 前端展示用的连接线
 */
export interface Connection {
  from: string // 起始节点ID（前端ID）
  to: string // 目标节点ID（前端ID）
  active: boolean // 连接线是否激活
}
