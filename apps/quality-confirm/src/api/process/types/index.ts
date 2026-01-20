export interface ProcessDefinitionRecord {
  id: string
  name: string
  description: string
  createAt: string
  createBy: string
  updateAt: string
  updateBy: string
  publishedVersionCount: number
  totalVersionCount: number
}

export interface getProcessDefinitionListInfo {
  records: ProcessDefinitionRecord[]
  total: number
  size: number
  current: number
  pages: number
}

export interface getToDoListInfo {
  records: ToDoListRecord[]
  total: number
  size: number
  current: number
  pages: number
}

export interface ToDoListRecord {
  executionNodeId: number // 执行节点ID
  executionTitle: string // 执行标题
  nodeCode: string // 节点编码
  nodeName: string // 节点名称
  definitionName: string // 定义名称
  targetFormId: number // 目标表单ID
  targetFormName: string // 目标表单名称
  whetherTargetFormExist: boolean // 是否存在目标表单
  processPlanNodeJoinId: string // 流程计划节点关联ID
}

export interface ExecutedCaseListRecord {
  id: string
  processPlanVersionId: string // 流程策划版本ID
  processPlanDefinitionId: string // 流程策划定义ID
  executionTitle: string // 执行标题
  createAt: string // 创建时间
  createBy: string // 创建人
  remark: string // 备注
}

export interface ExecutedCaseListInfo {
  records: ExecutedCaseListRecord[]
  total: number
  size: number
  current: number
  pages: number
}
