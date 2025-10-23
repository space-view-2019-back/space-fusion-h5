export enum ProcessStatus {
  REVOKED = 0, // 撤销状态
  UN_START = 1, // 未开始
  IN_PROGRESS = 2, // 流程中
  REJECTED = 3, // 拒绝状态
  COMPLETED = 4, // 完成状态
}

export enum PlanTypeNode {
  CONTRACT = '1', //  合同基本信息
  ANNUAL = '2', // 年度计划
  MONTHLY = '3', // 月度计划
  AEROSPACE = '4', // 宇航能力建设计划
  DEPARTMENT = '5', // 部门管理专用
  PERSON = '6', // 个人计划
}

export const ProcessStatusLabel = {
  REVOKED: 'REVOKED', // 撤销状态
  UN_START: 'UN_START', // 未开始
  IN_PROGRESS: 'IN_PROGRESS', // 流程中
  REJECTED: 'REJECTED', // 拒绝状态
  COMPLETED: 'COMPLETED', // 完成状态
}

// 计划状态枚举
export const PlanStatusEnum = {
  NOT_STARTED: 'NOT_STARTED', // 未开始
  IN_PROGRESS: 'IN_PROGRESS', // 进行中
  COMPLETED_ON_TIME: 'COMPLETED_ON_TIME', // 按时完成
  COMPLETED_LATE: 'COMPLETED_LATE', // 逾期完成
  OVERDUE: 'OVERDUE', // 已逾期
  STOP: 'STOP', // 已终止
  COMPLETE_IN_ADVANCE: 'COMPLETE_IN_ADVANCE', // 提前完成
}

export const ProcessStatusOptions = [
  {
    label: '撤销状态',
    value: ProcessStatus.REVOKED,
  },
  {
    label: '未开始',
    value: ProcessStatus.UN_START,
  },
  {
    label: '流程中',
    value: ProcessStatus.IN_PROGRESS,
  },
  {
    label: '拒绝状态',
    value: ProcessStatus.REJECTED,
  },
  {
    label: '完成状态',
    value: ProcessStatus.COMPLETED,
  },
]

// 延迟原因分类
export enum DelayReason {
  INPUT_CONDITION_INCOMPLETE = 1, // 输入条件不到位
  QUALITY_ISSUE = 2, // 质量问题
  TECHNICAL_STATUS_CHANGE = 3, // 技术状态更改
  UNREASONABLE_SCHEDULE = 4, // 计划时间安排不合理
  WORKLOAD_UNEXPECTED = 5, // 工作量超预期
  TASK_CONFLICT = 6, // 工作计划冲突（临时新增其他计划）
  OUTSOURCING_ISSUE = 7, // 外协问题
  OTHER = 8, // 其他
}

export const DelayReasonOptions = [
  {
    label: '输入条件不到位',
    value: DelayReason.INPUT_CONDITION_INCOMPLETE,
  },
  {
    label: '质量问题',
    value: DelayReason.QUALITY_ISSUE,
  },
  {
    label: '技术状态更改',
    value: DelayReason.TECHNICAL_STATUS_CHANGE,
  },
  {
    label: '计划时间安排不合理',
    value: DelayReason.UNREASONABLE_SCHEDULE,
  },
  {
    label: '工作量超预期',
    value: DelayReason.WORKLOAD_UNEXPECTED,
  },
  {
    label: '工作计划冲突（临时新增其他计划）',
    value: DelayReason.TASK_CONFLICT,
  },
  {
    label: '外协问题',
    value: DelayReason.OUTSOURCING_ISSUE,
  },
  {
    label: '其他',
    value: DelayReason.OTHER,
  },
]

export const DelayReasonOptionsMap: { [key in string]: string } = {
  [DelayReason.INPUT_CONDITION_INCOMPLETE]: '输入条件不到位',
  [DelayReason.QUALITY_ISSUE]: '质量问题',
  [DelayReason.TECHNICAL_STATUS_CHANGE]: '技术状态更改',
  [DelayReason.UNREASONABLE_SCHEDULE]: '计划时间安排不合理',
  [DelayReason.WORKLOAD_UNEXPECTED]: '工作量超预期',
  [DelayReason.TASK_CONFLICT]: '工作计划冲突（临时新增其他计划）',
  [DelayReason.OUTSOURCING_ISSUE]: '外协问题',
  [DelayReason.OTHER]: '其他',
}

export const CompletionFormatOptions = [
  {
    label: '报告',
    value: '报告',
    type: 'primary',
  },
  {
    label: '文件',
    value: '文件',
    type: 'primary',
  },
  {
    label: '受控文件',
    value: '受控文件',
    type: 'primary',
  },
  {
    label: '规章制度',
    value: '规章制度',
    type: 'primary',
  },
  {
    label: '红头文件',
    value: '红头文件',
    type: 'danger',
  },
  {
    label: '测试',
    value: '测试',
    type: 'warning',
  },
  {
    label: '试验',
    value: '试验',
    type: 'warning',
  },
  {
    label: '实物',
    value: '实物',
    type: 'primary',
  },
  {
    label: '软件代码',
    value: '软件代码',
    type: 'success',
  },
  {
    label: '验收记录',
    value: '验收记录',
    type: 'primary',
  },
  {
    label: '其他',
    value: '其他',
    type: 'info',
  },
]

export const getCompletionFormatTag = (value: string): any => {
  return (
    CompletionFormatOptions.find((item) => item.value === value) || {
      type: 'info',
      label: value,
      value,
    }
  )
}

export enum ProcessType {
  CREATE = 'CREATE', // 新增
  EDIT = 'EDIT', // 编辑
  ADJUST = 'ADJUST', // 调整
  DELETE = 'DELETE', // 删除
  COMPLETE = 'COMPLETE',
}

export const ProcessTypeMap = {
  [ProcessType.CREATE]: '新增',
  [ProcessType.EDIT]: '编辑',
  [ProcessType.ADJUST]: '调整',
  [ProcessType.DELETE]: '删除',
  [ProcessType.COMPLETE]: '完成',
}

export const ProcessTypeTag = (type: keyof ProcessType): any => {
  switch (type) {
    case String(ProcessType.CREATE):
      return {
        type: 'primary',
        text: '新增',
      }
    case String(ProcessType.EDIT):
      return {
        type: 'primary',
        text: '编辑',
      }
    case String(ProcessType.ADJUST):
      return {
        type: 'primary',
        text: '调整',
      }
    case String(ProcessType.DELETE):
      return {
        type: 'danger',
        text: '删除',
      }
    case String(ProcessType.COMPLETE):
      return {
        type: 'success',
        text: '完成',
      }
    default:
      return {
        type: 'info',
        text: '-',
      }
  }
}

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

export const PlanTypeOptions = [
  { label: '合同计划', value: PlanType[0] },
  { label: '年度计划', value: PlanType[1] },
  { label: '月度计划', value: PlanType[2] },
  { label: '宇航能力建设计划', value: PlanType[3] },
  { label: '部门计划', value: PlanType[4] },
]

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
  COMPLETE_IN_ADVANCE: '提前完成'
}

export const CompletionFormatTag: {
  [key in keyof CompletionFormat]: {
    type:
      | 'info'
      | 'primary'
      | 'success'
      | 'warning'
      | 'danger'
      | 'complete-in-advance'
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
  COMPLETE_IN_ADVANCE: {
    type: 'complete-in-advance',
    text: '提前完成',
  },
}

export const PlanStatusOptions = [
  {
    label: '未开始',
    value: 'NOT_STARTED',
  },
  {
    label: '进行中',
    value: 'IN_PROGRESS',
  },
  {
    label: '已完成',
    value: 'COMPLETED_ON_TIME',
  },
  {
    label: '已终止',
    value: 'STOP',
  },
  {
    label: '已逾期',
    value: 'OVERDUE',
  },
  {
    label: '逾期完成',
    value: 'COMPLETED_LATE',
  },
  {
    label: '提前完成',
    value: 'COMPLETE_IN_ADVANCE',
  },
]
