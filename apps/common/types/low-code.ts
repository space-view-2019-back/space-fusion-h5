/**
 * 低代码动态表单相关类型定义
 * 兼容前端设计器和后端接口
 */

// ===== 后端接口数据类型 =====

/**
 * 后端控件类型（字符串类型，支持扩展）
 */
export type BackendControlType = string

/**
 * 后端控件类型常量（基于实际后端枚举）
 */
export const BACKEND_CONTROL_TYPES = {
  // 基础输入控件
  SINGLE_TEXT: 'SINGLE_TEXT', // 单行输入框
  MULTI_TEXT: 'MULTI_TEXT', // 多行输入框
  NUMBER: 'NUMBER', // 数字输入框

  // 选择控件
  RADIO: 'RADIO', // 单选框
  CHECKBOX: 'CHECKBOX', // 多选框

  // 日期控件
  DATE: 'DATE', // 日期
  DATE_RANGE: 'DATE_RANGE', // 日期区间

  // 特殊控件
  DESCRIPTION: 'DESCRIPTION', // 说明文字
  PHONE: 'PHONE', // 电话
  TIME_SWITCH: 'TIME_SWITCH', // 开关时间

  // 人员相关控件
  RESPONSIBLE_PERSON: 'RESPONSIBLE_PERSON', // 负责人
  CONTACT_PERSON: 'CONTACT_PERSON', // 联系人单选
  CONTACT_PERSON_MULTI: 'CONTACT_PERSON_MULTI', // 联系人多选

  // 部门相关控件
  DEPARTMENT: 'DEPARTMENT', // 部门单选
  DEPARTMENT_MULTI: 'DEPARTMENT_MULTI', // 部门多选

  // 复杂控件
  TABLE: 'TABLE', // 表格控件
  IMAGE: 'IMAGE', // 图片上传
  ATTACHMENT: 'ATTACHMENT', // 附件上传
} as const

/**
 * 控件类型描述映射
 */
export const CONTROL_TYPE_DESCRIPTIONS = {
  [BACKEND_CONTROL_TYPES.SINGLE_TEXT]: '单行输入框',
  [BACKEND_CONTROL_TYPES.MULTI_TEXT]: '多行输入框',
  [BACKEND_CONTROL_TYPES.NUMBER]: '数字输入框',
  [BACKEND_CONTROL_TYPES.RADIO]: '单选框',
  [BACKEND_CONTROL_TYPES.CHECKBOX]: '多选框',
  [BACKEND_CONTROL_TYPES.DATE]: '日期',
  [BACKEND_CONTROL_TYPES.DATE_RANGE]: '日期区间',
  [BACKEND_CONTROL_TYPES.DESCRIPTION]: '说明文字',
  [BACKEND_CONTROL_TYPES.PHONE]: '电话',
  [BACKEND_CONTROL_TYPES.TIME_SWITCH]: '开关时间',
  [BACKEND_CONTROL_TYPES.RESPONSIBLE_PERSON]: '负责人',
  [BACKEND_CONTROL_TYPES.CONTACT_PERSON]: '联系人单选',
  [BACKEND_CONTROL_TYPES.CONTACT_PERSON_MULTI]: '联系人多选',
  [BACKEND_CONTROL_TYPES.DEPARTMENT]: '部门单选',
  [BACKEND_CONTROL_TYPES.DEPARTMENT_MULTI]: '部门多选',
  [BACKEND_CONTROL_TYPES.TABLE]: '表格控件',
  [BACKEND_CONTROL_TYPES.IMAGE]: '图片上传',
  [BACKEND_CONTROL_TYPES.ATTACHMENT]: '附件上传',
} as const

/**
 * 数据库字段类型映射
 */
export const DB_FIELD_TYPE_MAP = {
  [BACKEND_CONTROL_TYPES.SINGLE_TEXT]: 'varchar',
  [BACKEND_CONTROL_TYPES.MULTI_TEXT]: 'text',
  [BACKEND_CONTROL_TYPES.NUMBER]: 'decimal',
  [BACKEND_CONTROL_TYPES.RADIO]: 'varchar',
  [BACKEND_CONTROL_TYPES.CHECKBOX]: 'text',
  [BACKEND_CONTROL_TYPES.DATE]: 'timestamp',
  [BACKEND_CONTROL_TYPES.DATE_RANGE]: 'text',
  [BACKEND_CONTROL_TYPES.DESCRIPTION]: 'text',
  [BACKEND_CONTROL_TYPES.PHONE]: 'varchar',
  [BACKEND_CONTROL_TYPES.TIME_SWITCH]: 'text',
  [BACKEND_CONTROL_TYPES.RESPONSIBLE_PERSON]: 'varchar',
  [BACKEND_CONTROL_TYPES.CONTACT_PERSON]: 'varchar',
  [BACKEND_CONTROL_TYPES.CONTACT_PERSON_MULTI]: 'text',
  [BACKEND_CONTROL_TYPES.DEPARTMENT]: 'varchar',
  [BACKEND_CONTROL_TYPES.DEPARTMENT_MULTI]: 'text',
  [BACKEND_CONTROL_TYPES.TABLE]: 'text',
  [BACKEND_CONTROL_TYPES.IMAGE]: 'text',
  [BACKEND_CONTROL_TYPES.ATTACHMENT]: 'text',
} as const

/**
 * 选项配置
 */
export interface OptionConfig {
  /** 选项值 */
  value: string
  /** 选项标签 */
  label: string
  /** 是否默认选中 */
  defaultSelected?: boolean
}

/**
 * 数字配置
 */
export interface NumberConfig {
  /** 整数位数 */
  integerDigits?: number
  /** 小数位数 */
  decimalDigits?: number
  /** 最小值 */
  minValue?: number
  /** 最大值 */
  maxValue?: number
  /** 步长 */
  step?: number
}

/**
 * 日期配置
 */
export interface DateConfig {
  /** 日期格式 */
  format?: string
  /** 是否显示时间 */
  showTime?: boolean
  /** 是否自动计算时长 */
  autoCalculateDuration?: boolean
  /** 时长单位 */
  durationUnit?: string
}

/**
 * 表格列配置
 */
export interface TableColumnConfig {
  /** 列名 */
  columnName: string
  /** 列标签 */
  columnLabel: string
  /** 列类型 */
  columnType: string
  /** 是否必填 */
  required?: boolean
  /** 列宽 */
  width?: number
  /** 选项配置（适用于选择类型列） */
  options?: OptionConfig[]
  controlConfig?: ControlConfig
}

/**
 * 触发条件
 */
export interface TriggerCondition {
  /** 字段名 */
  fieldName: string
  /** 字段标签 */
  fieldLabel: string
  /** 操作符 */
  operator: string
  /** 条件值 */
  conditionValue: any
  /** 值类型 */
  valueType: string
  /** 逻辑操作符 */
  logicOperator: 'AND' | 'OR'
}

/**
 * 联动动作
 */
export interface LinkageAction {
  /** 动作类型 */
  actionType: string
  /** 目标字段 */
  targetField: string
  /** 动作参数 */
  actionParams: Record<string, any>
  /** 动作描述 */
  actionDescription: string
}

/**
 * 子数据联动
 */
export interface SubDataLinkage {
  /** 子字段名 */
  subFieldName: string
  /** 子字段标签 */
  subFieldLabel: string
  /** 显示模式 */
  displayMode: string
  /** 数据源 */
  dataSource: string
  /** 数据源配置 */
  dataSourceConfig: Record<string, any>
}

/**
 * 联动配置
 */
export interface LinkageConfig {
  /** 联动名称 */
  linkageName: string
  /** 联动应用 */
  linkageApplication: string
  /** 联动条件 */
  linkageCondition: string
  /** 源列 */
  sourceColumn: string
  /** 目标列 */
  targetColumn: string
  /** 联动类型 */
  linkageType: string
  /** 触发条件 */
  triggerConditions: TriggerCondition[]
  /** 联动动作 */
  linkageActions: LinkageAction[]
  /** 是否启用子数据联动 */
  enableSubDataLinkage?: boolean
  /** 子数据联动配置 */
  subDataLinkages?: SubDataLinkage[]
  /** 联动规则 */
  linkageRules: Record<string, any>
  /** 是否启用 */
  enabled?: boolean
  /** 优先级 */
  priority?: number
}

/**
 * 表格配置
 */
export interface TableConfig {
  /** 列配置 */
  columns: TableColumnConfig[]
  controls: TableColumnConfig[]
  /** 是否启用联动 */
  enableLinkage?: boolean
  /** 联动配置 */
  linkageConfigs?: LinkageConfig[]
  /** 最大行数 */
  maxRows?: number
  /** 最小行数 */
  minRows?: number
}

/**
 * 文件配置
 */
export interface FileConfig {
  /** 允许的文件类型 */
  allowedFileTypes?: string[]
  /** 最大文件大小 */
  maxFileSize?: number
  /** 最大文件数量 */
  maxFileCount?: number
  /** 是否启用预览 */
  enablePreview?: boolean
  /** 上传路径 */
  uploadPath?: string
}

/**
 * 控件配置
 */
export interface ControlConfig {
  /** 控件类型 */
  controlType: BackendControlType
  /** 标签 */
  label: string
  /** 字段名 */
  fieldName: string
  /** 是否必填 */
  required?: boolean
  /** 是否可见 */
  visible?: boolean
  /** 是否为主表字段 */
  mainTableField?: boolean
  /** 子表名称 */
  subTableName?: string
  /** 字段长度 */
  fieldLength?: number
  /** 数字配置 */
  numberConfig?: NumberConfig
  /** 默认值 */
  defaultValue?: any
  /** 占位符 */
  placeholder?: string
  /** 控件配置 */
  controlConfig?: Record<string, any>
  /** 选项配置 */
  options?: OptionConfig[]
  /** 日期配置 */
  dateConfig?: DateConfig
  /** 表格配置 */
  tableConfig?: TableConfig
  /** 文件配置 */
  fileConfig?: FileConfig
  /** 排序顺序 */
  sortOrder?: number
}

/**
 * 子表配置
 */
export interface SubTableConfig {
  /** 子表名称 */
  subTableName: string
  /** 子表标签 */
  subTableLabel: string
  /** 关联字段 */
  relationField: string
  /** 排序顺序 */
  sortOrder?: number
}

/**
 * 动态表单配置（后端接口格式）
 */
export interface DynamicFormConfig {
  /** 表单名称 */
  formName: string
  /** 表单描述 */
  formDescription: string
  /** 表单状态 */
  formStatus: number
  /** 控件配置列表 */
  controlConfigs: ControlConfig[]
  /** 子表配置列表 */
  subTableConfigs?: SubTableConfig[]
  //
  groupId: string
  adminPermissionList: { permissionType: string | number; userId?: string[] }[]
  initiatorPermissionList: {
    permissionType: string | number
    userId?: string[]
  }[]
}

// ===== 前端设计器数据类型 =====

/**
 * 前端控件类型
 */
export type FrontendControlType =
  | 'input'
  | 'textarea'
  | 'inputNumber'
  | 'select'
  | 'datePicker'
  | 'daterange'
  | 'datetimerange'
  | 'checkbox'
  | 'radio'
  | 'userSelectSearch'
  | 'uploadImage'
  | 'uploadFile'
  | 'title'
  | 'subTable'

/**
 * 组件类型
 * 1: 基础控件
 * 2: 布局控件
 * 3: 增强组件
 */
export type ComponentType = '1' | '2' | '3'

/**
 * 前端表单组件
 */
export interface FormComponent {
  /** 组件ID */
  id?: string
  /** 组件类型 */
  type: FrontendControlType
  /** 标签 */
  label: string
  /** 字段名 */
  field: string
  /** 占位符 */
  placeholder?: string
  /** 是否必填 */
  required: boolean
  /** 组件属性 */
  props: Record<string, any>
  /** 选项配置 */
  options?: Array<{ label: string; value: string }>
  /** 是否参与打印 */
  print: boolean
  /** 默认值 */
  defaultValue: string | string[]
  /** 是否多选 */
  multiple?: boolean
  /** 是否启用时长计算 */
  duration?: boolean
  /** 时长标题 */
  durationTitle?: string
  /** 组件类型 */
  componentType: ComponentType
  /** 上传数量限制 */
  maxLimit?: number
  /** 是否限制上传数量 */
  isLimit?: boolean

  // ===== 后端兼容字段 =====
  /** 排序字段 */
  sortOrder?: number
  /** 字段长度 */
  fieldLength?: number
  /** 是否可见 */
  visible?: boolean
  /** 是否为主表字段 */
  mainTableField?: boolean
  /** 子表名称 */
  subTableName?: string
  /** 后端控件类型 */
  controlType?: BackendControlType
  /** 日期配置 */
  dateConfig?: DateConfig
  /** 数字配置 */
  numberConfig?: NumberConfig
  /** 表格配置 */
  tableConfig?: TableConfig
  /** 文件配置 */
  fileConfig?: FileConfig
  /** 子表格组件数据（仅当 type 为 subTable 时使用） */
  subTableComponents?: FormComponent[]
}

/**
 * 前端表单配置
 */
export interface FrontendFormConfig {
  /** 表单名称 */
  formName?: string
  /** 表单描述 */
  formDescription?: string
  /** 表单标题 */
  title?: string
  /** 控件配置 */
  controlConfigs: FormComponent[]
  /** 子表配置 */
  subTableConfigs?: SubTableConfig[]
  /** 元数据 */
  metadata?: {
    createdAt: string
    updatedAt: string
    creator: string
    description: string
  }
}

// ===== 类型映射 =====

/**
 * 前端到后端控件类型映射
 */
export const FRONTEND_TO_BACKEND_TYPE_MAP: Record<FrontendControlType, string> =
  {
    input: BACKEND_CONTROL_TYPES.SINGLE_TEXT,
    textarea: BACKEND_CONTROL_TYPES.MULTI_TEXT,
    inputNumber: BACKEND_CONTROL_TYPES.NUMBER,
    select: BACKEND_CONTROL_TYPES.RADIO, // 下拉选择映射到单选框
    datePicker: BACKEND_CONTROL_TYPES.DATE,
    daterange: BACKEND_CONTROL_TYPES.DATE_RANGE,
    datetimerange: BACKEND_CONTROL_TYPES.DATE_RANGE,
    checkbox: BACKEND_CONTROL_TYPES.CHECKBOX,
    radio: BACKEND_CONTROL_TYPES.RADIO,
    userSelectSearch: BACKEND_CONTROL_TYPES.CONTACT_PERSON, // 用户选择映射到联系人单选
    uploadImage: BACKEND_CONTROL_TYPES.IMAGE,
    uploadFile: BACKEND_CONTROL_TYPES.ATTACHMENT,
    title: BACKEND_CONTROL_TYPES.DESCRIPTION, // 标题映射到说明文字
    subTable: BACKEND_CONTROL_TYPES.TABLE,
  }

/**
 * 后端到前端控件类型映射
 */
export const BACKEND_TO_FRONTEND_TYPE_MAP: Record<string, FrontendControlType> =
  {
    // 基础输入控件
    [BACKEND_CONTROL_TYPES.SINGLE_TEXT]: 'input',
    [BACKEND_CONTROL_TYPES.MULTI_TEXT]: 'input', // 多行文本使用input，通过props.type区分
    [BACKEND_CONTROL_TYPES.NUMBER]: 'inputNumber',

    // 选择控件
    [BACKEND_CONTROL_TYPES.RADIO]: 'radio',
    [BACKEND_CONTROL_TYPES.CHECKBOX]: 'checkbox',

    // 日期控件
    [BACKEND_CONTROL_TYPES.DATE]: 'datePicker',
    [BACKEND_CONTROL_TYPES.DATE_RANGE]: 'datePicker', // 日期范围使用datePicker，通过props.type区分

    // 特殊控件
    [BACKEND_CONTROL_TYPES.DESCRIPTION]: 'input', // 说明文字使用input，设置为只读
    [BACKEND_CONTROL_TYPES.PHONE]: 'input', // 电话使用input，添加电话验证
    [BACKEND_CONTROL_TYPES.TIME_SWITCH]: 'datePicker', // 开关时间使用日期选择器

    // 人员相关控件
    [BACKEND_CONTROL_TYPES.RESPONSIBLE_PERSON]: 'userSelectSearch', // 负责人使用用户选择器
    [BACKEND_CONTROL_TYPES.CONTACT_PERSON]: 'userSelectSearch', // 联系人单选使用用户选择器
    [BACKEND_CONTROL_TYPES.CONTACT_PERSON_MULTI]: 'userSelectSearch', // 联系人多选使用用户选择器

    // 部门相关控件
    [BACKEND_CONTROL_TYPES.DEPARTMENT]: 'select', // 部门单选使用下拉选择
    [BACKEND_CONTROL_TYPES.DEPARTMENT_MULTI]: 'select', // 部门多选使用下拉选择

    // 复杂控件
    [BACKEND_CONTROL_TYPES.TABLE]: 'subTable', // 表格控件使用子表格
    [BACKEND_CONTROL_TYPES.IMAGE]: 'uploadImage', // 图片上传
    [BACKEND_CONTROL_TYPES.ATTACHMENT]: 'uploadFile', // 附件上传
  }

// ===== 工具函数类型 =====

/**
 * 转换函数类型
 */
export interface FormConverter {
  /** 前端配置转换为后端格式 */
  frontendToBackend(config: FrontendFormConfig): DynamicFormConfig
  /** 后端格式转换为前端配置 */
  backendToFrontend(config: DynamicFormConfig): FrontendFormConfig
}

/**
 * 验证结果
 */
export interface ValidationResult {
  /** 是否有效 */
  isValid: boolean
  /** 错误信息 */
  errors: string[]
  /** 警告信息 */
  warnings?: string[]
}

/**
 * 表单验证器
 */
export interface FormValidator {
  /** 验证前端配置 */
  validateFrontendConfig(config: FrontendFormConfig): ValidationResult
  /** 验证后端配置 */
  validateBackendConfig(config: DynamicFormConfig): ValidationResult
}
