export const showSearchType = [
  'input',
  'inputNumber',
  'select',
  'radio',
  'userSelectSearch',
  'datePicker',
]


export enum LowCodeAgreeStatus {
  APPROVE = 4, // 同意
  REJECT = 3, // 拒绝
  CANCEL = 'CANCEL', // 撤销
  ROLLBACK = 'ROLLBACK', // 回退
  SUSPEND = 'SUSPEND', // 暂停
  RESUME = 'RESUME', // 恢复
  TERMINATE = 'TERMINATE', // 终止
  TRANSFER = 'TRANSFER', // 转交
}


export enum LowCodeProcessType {
  APPROVED = 'APPROVED', // 同意
  REJECTED = 'REJECTED', // 拒绝
  PENDING = 'PENDING', // 进行中
  ROLLBACK = 'ROLLBACK', // 回退
  AUTO_APPROVED = 'AUTO_APPROVED', // 自动同意
  AUTO_REJECTED = 'AUTO_REJECTED', // 自动拒绝
  AUTO_ROLLBACK = 'AUTO_ROLLBACK', // 自动回退
}

export const ProcessTypeEnum = {
  START: 'start', // 开始
  SELF: 'self', // 发起人
  ROUTE: 'route', // 路由
  APPROVER: 'approver', // 审批人
  NOTIFIER: "notifier", // 抄送人
  ROLE: 'role', // 角色
}

//  "logic": "eq",        // 等于
//  "logic": "ne",        // 不等于
//  "logic": "gt",        // 大于
//  "logic": "ge",        // 大于等于
//  "logic": "lt",        // 小于
//  "logic": "le",        // 小于等于
//  "logic": "in",        // 包含
//  "logic": "notIn",     // 不包含
//  "logic": "like",      // 模糊匹配
//  "logic": "notLike",   // 不模糊匹配

export const LogicOperatorEnum = {
  eq: 'eq', // 等于
  ne: 'ne', // 不等于
  gt: 'gt', // 大于
  ge: 'ge', // 大于等于
  lt: 'lt', // 小于
  le: 'le', // 小于等于
  in: 'in', // 包含
  notIn: 'notIn', // 不包含
  like: 'like', // 模糊匹配
  notLike: 'notLike', // 不模糊匹配
}

export const LogicOperator = {
  eq: '=',
  ne: '!=',
  gt: '>',
  ge: '>=',
  lt: '<',
  le: '<=',
  in: 'IN',
  notIn: 'NOT IN',
  like: 'LIKE',
  notLike: 'NOT LIKE',
}
