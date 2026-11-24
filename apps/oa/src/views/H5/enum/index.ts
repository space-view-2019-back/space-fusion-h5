export enum NodeType {
  // 0 - 提交  表示节点类型为提交者，通常是流程的发起人。者
  SUBMITTER = 0,

  // 1 - 审批人（单选）表示节点类型为单选审批人，流程中只有一个审批人。
  APPROVER_SINGLE = 1,

  // 2 - 审批人（多选）表示节点类型为多选审批人，流程中有多个审批人。
  APPROVER_MULTIPLE = 2,

  // 3 - 审批人（默认单）表示节点类型为默认单个审批人，系统根据默认规则自动选择一个审批人。
  APPROVER_DEFAULT_SINGLE = 3,

  // 4- 抄送人（多选）表示节点类型为抄送人，无实际意义，不参与审批,追加在流程最后面
  CC_USER = 4,
}

// 流程状态
export enum ProcessStatus {
  REVOKED = 0, // 撤销状态
  UN_START = 1, // 未开始
  IN_PROGRESS = 2, // 流程中
  REJECTED = 3, // 拒绝状态
  COMPLETED = 4, // 完成状态
}
export const ProcessStatusMap = {
  [ProcessStatus.REVOKED]: '已撤销',
  [ProcessStatus.UN_START]: '未开始',
  [ProcessStatus.IN_PROGRESS]: '流程中',
  [ProcessStatus.REJECTED]: '已拒绝',
  [ProcessStatus.COMPLETED]: '已完成',
}

export const ProcessNodeColorMap = {
  [ProcessStatus.REVOKED]: 'var(--el-color-warning)',
  [ProcessStatus.UN_START]: 'var(--el-color-info)',
  [ProcessStatus.IN_PROGRESS]: 'var(--el-color-primary)',
  [ProcessStatus.REJECTED]: 'var(--el-color-danger)',
  [ProcessStatus.COMPLETED]: 'var(--el-color-success)',
}

export enum Urgency {
  NORMAL = '0',
  URGENT = '1',
  VERY_URGENT = '2',
}

export const UrgencyMap: { [key: string]: string } = {
  [Urgency.NORMAL]: '平急',
  [Urgency.URGENT]: '加急',
  [Urgency.VERY_URGENT]: '特急',
}
