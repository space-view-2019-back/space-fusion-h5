export const Icons = {
  InputIcon: () => '📝',
  TextareaIcon: () => '📄',
  NumberIcon: () => '🔢',
  RadioIcon: () => '🔘',
  SelectIcon: () => '📋',
  DateIcon: () => '📅',
  CheckboxIcon: () => '☑️',
  UserSelectIcon: () => '👤',
  UploadImageIcon: () => '🖼️',
  UploadFileIcon: () => '📄',
  DepartmentSelectIcon: () => '🏢',
  PhoneIcon: () => '📞',
  SubTableIcon: () => '📊',
  TitleIcon: () => '🔵',
}

// 单行输入框配置
export const InputConfig = {
  isLabel: true,
  isPlaceholder: true,
  isDefaultValue: true,
  isRequired: true,
  isPrint: true,
}

// 多行输入框配置
export const TextareaConfig = {
  isLabel: true,
  isPlaceholder: true,
  isDefaultValue: true,
  isRequired: true,
  isPrint: true,
}

// 数字输入框配置
export const NumberConfig = {
  isLabel: true,
  isPlaceholder: true,
  isDefaultValue: true,
  isRequired: true,
  isPrint: true,
  isUnit: true,
  isStep: true, // 小数位数
}

// 下拉选择配置
export const SelectConfig = {
  isLabel: true,
  isPlaceholder: true,
  isDefaultValue: true,
  isRequired: true,
  isPrint: true,
  isOptions: true,
}

// 时间选择配置
export const DatePickerConfig = {
  isLabel: true,
  isPlaceholder: true,
  isRequired: true,
  isPrint: true,
  isDateType: true,
}

// 时间段选择配置
export const DateRangePickerConfig = {
  isLabel: true,
  isPlaceholder: true,
  isRequired: true,
  isPrint: true,
  isDateRangeType: true,
  isDuration: true,
}

// 用户选择器配置
export const UserSelectSearchConfig = {
  isLabel: true,
  isPlaceholder: true,
  isRequired: true,
  isPrint: true,
  isMultiple: true,
}

// 单选框配置
export const RadioConfig = {
  isLabel: true,
  isPlaceholder: true,
  isRequired: true,
  isPrint: true,
  isOptions: true,
}

// 复选框配置
export const CheckboxConfig = {
  isLabel: true,
  isPlaceholder: true,
  isRequired: true,
  isPrint: true,
  isOptions: true,
}

// 标题
export const TitleConfig = {
  isLabel: true,
}

// 图片上传配置
export const UploadImageConfig = {
  isLabel: true,
  isRequired: true,
  isPrint: true,
  isLimit: true,
}

// 文件上传配置
export const UploadFileConfig = {
  isLabel: true,
  isRequired: true,
  isPrint: true,
  isLimit: true,
  isFileExample: true, // 下载示例描述
}

// 电话输入框配置
export const PhoneConfig = {
  isLabel: true,
  isPlaceholder: true,
  isRequired: true,
  isPrint: true,
  isPhoneType: true,
  isHideSensitive: true,
}

// 选择部门配置
export const DepartmentSelectConfig = {
  isLabel: true,
  isPlaceholder: true,
  isRequired: true,
  isPrint: true,
}

// 子表格配置
export const SubTableConfig = {
  isLabel: true,
}

// 组件类型前后端映射
export const ComponentTypeMapping = {
  input: 'SINGLE_TEXT', // 单行输入框
  textarea: 'MULTI_TEXT', // 多行输入框
  inputNumber: 'NUMBER', // 数字输入框
  select: 'RADIO', // 单选框
  datePicker: 'DATE', // 日期
  daterange: 'DATE_RANGE', // 日期范围
  datetimerange: 'DATE_RANGE', // 日期范围
  checkbox: 'CHECKBOX', // 多选框
  radio: 'RADIO', // 单选框
  userSelectSearch: 'CONTACT_PERSON', // 联系人单选
  userSelectSearchMulti: 'CONTACT_PERSON_MULTI', // 联系人多选
  uploadImage: 'IMAGE', // 图片上传
  uploadFile: 'ATTACHMENT', // 附件上传
  title: 'DESCRIPTION', // 说明文字
  subTable: 'TABLE', // 表格
  departmentSelect: 'DEPARTMENT', // 部门单选
  departmentSelectMulti: 'DEPARTMENT_MULTI', // 部门多选
  phone: 'PHONE', // 电话
}
