export enum NodeType {
  // 0 - 提交  表示节点类型为提交者，通常是流程的发起人。者
  SUBMITTER = 0,

  // 1 - 审批人（单选）表示节点类型为单选审批人，流程中只有一个审批人。
  APPROVER_SINGLE = 1,

  // 2 - 审批人（多选）表示节点类型为多选审批人，流程中有多个审批人。
  APPROVER_MULTIPLE = 2,

  // 3 - 审批人（默认单）表示节点类型为默认单个审批人，系统根据默认规则自动选择一个审批人。
  APPROVER_DEFAULT_SINGLE = 3,
}

export const PlanType = {
  0: 'CONTRACT', // 合同节点
  1: 'ANNUAL', // 年度节点
  2: 'MONTHLY', // 月度节点
  3: 'AEROSPACE', // 宇航能力建设计划
  4: 'DEPARTMENT', // 部门管理专用
}

export enum PlanTypeNode {
  CONTRACT = '1', //  合同基本信息
  ANNUAL = '2', // 年度计划
  MONTHLY = '3', // 月度计划
  AEROSPACE = '4', // 宇航能力建设计划
  DEPARTMENT = '5', // 部门管理专用
}

// export const CompletionFormat = {
//   0: 'NOT_STARTED', // 未开始
//   1: 'IN_PROGRESS', // 进行中
//   2: 'COMPLETED_ON_TIME', // 按时完成
//   3: 'COMPLETED_LATE', // 逾期完成
//   4: 'OVERDUE', // 已逾期
//   5: 'STOP', // 已终止
// }

export type CompletionFormat = {
  NOT_STARTED: '未开始'
  IN_PROGRESS: '进行中'
  COMPLETED_ON_TIME: '按时完成'
  COMPLETED_LATE: '逾期完成'
  OVERDUE: '已逾期'
  STOP: '已终止'
}

export const CompletionFormatTag: {
  [key in keyof CompletionFormat]: {
    type: 'info' | 'primary' | 'success' | 'warning' | 'danger'
    text: string
  }
} = {
  NOT_STARTED: {
    // @ts-ignore
    type: 'info',
    text: '未开始',
  },
  IN_PROGRESS: {
    type: 'primary',
    text: '进行中',
  },
  COMPLETED_ON_TIME: {
    type: 'success',
    text: '按时完成',
  },
  COMPLETED_LATE: {
    type: 'warning',
    text: '逾期完成',
  },
  OVERDUE: {
    type: 'danger',
    text: '已逾期',
  },
  STOP: {
    type: 'info',
    text: '已终止',
  },
}
