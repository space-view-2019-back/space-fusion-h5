export const showSearchType = [
  'input',
  'inputNumber',
  'select',
  'radio',
  'userSelectSearch',
  'datePicker',
]

export const ProcessTypeEnum = {
  START: 'start',
  SELF: 'self',
  ROUTE: 'route',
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
