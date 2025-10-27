// 数字输入框判断条件
export const inputNumberCondition = [
  {
    label: '小于',
    value: 'lt', // 默认值
  },
  {
    label: '小于等于',
    value: 'le',
  },
  {
    label: '等于',
    value: 'eq',
  },
  {
    label: '大于等于',
    value: 'ge',
  },
  {
    label: '大于',
    value: 'gt',
  },
  {
    label: '介于两个数之间',
    value: 'between',
  },
]

// 多选选择框配置
export const multipleSelectOptions = [
  {
    label: '完全等于',
    value: 'eq', // 默认值
  },
  {
    label: '包含',
    value: 'contains',
  },
]

// 表格数字输入框配置
export const tableInputNumberOptions = [
  {
    label: '其中一个值大于等于',
    value: 'anyGe',
  },
  {
    label: '其中一个值大于',
    value: 'anyGt',
  },
  {
    label: '其中一个值等于',
    value: 'anyEquals', // 默认值
  },
  {
    label: '其中一个值小于',
    value: 'anyLt',
  },
  {
    label: '其中一个值小于等于',
    value: 'anyLe',
  },
]

// 表格单选框配置
export const tableSingleSelectOptions = [
  {
    label: '其中一个值等于',
    value: 'anyEquals', // 默认值
  },
  {
    label: '其中一个值不等于',
    value: 'anyNotEquals',
  },
]

// 表格多选框配置
export const tableMultipleSelectOptions = [
  {
    label: '其中一个值完全匹配',
    value: 'anyMatch', // 默认值
  },
  {
    label: '其中一个值包含',
    value: 'anyContains',
  },
  {
    label: '其中一个值不包含',
    value: 'anyNotContains',
  },
]


export const ApprovalSettingTypeEnum = {
  MANUAL: 'MANUAL', // 设置审批人
  FORM_OPERATION_PERMISSION: 'FORM_OPERATION_PERMISSION', // 表单操作权限
}

// 表单操作权限
export const FormOperationPermissionEnum = {
  EDITABLE: 'EDITABLE', // 可编辑
  READONLY: 'READONLY', // 只读
  HIDDEN: 'HIDDEN', // 隐藏
}