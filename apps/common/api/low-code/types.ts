export interface Prop {
  type: string
}

export interface ControlConfig {
  id: string
  type: string
  label: string
  field: string
  required: boolean
  props: Prop
  print: boolean
  componentType: string
}

export interface ControlConfig {
  controlType: string
  label: string
  fieldName: string
  required: boolean
  visible: boolean
  mainTableField: boolean
  subTableName?: any
  fieldLength?: any
  numberConfig?: any
  defaultValue?: any
  placeholder?: any
  controlConfig: ControlConfig
  options?: any
  dateConfig?: any
  tableConfig?: any
  fileConfig?: any
  sortOrder?: any
  deleted: boolean
}

export interface FormConfig {
  formName: string
  formDescription: string
  formStatus?: any
  controlConfigs: ControlConfig[] | string
  subTableConfigs?: any
}

export interface FormDetailRes {
  id: string
  formName: string
  formConfig: FormConfig
  mainTableName: string
  subTableNames: string
  formDescription: string
  formStatus: number
  formStatusText: string
  createTime: string
}
