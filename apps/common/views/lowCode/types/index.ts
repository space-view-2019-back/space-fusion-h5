import type {
  BackendControlType,
  ComponentType,
  DynamicFormConfig,
  FormComponent,
  FrontendControlType,
  FrontendFormConfig,
} from '../../../types/low-code'

export interface ComponentConfig {
  type: string
  label: string
  icon: any
  defaultValue: string | string[]
  print: boolean
  multiple?: boolean
  useDictionary?: Record<string, any>
  defaultProps: Record<string, any>
  duration?: boolean
  durationTitle?: string
  // 组件类型
  componentType: string
}

export interface LayoutComponentConfig extends ComponentConfig {
  component: any
}

// 业务意图驱动的配置系统
export interface BusinessScenario {
  key: string
  title: string
  description: string
  properties: PropertyConfig[]
  order: number
}

export interface PropertyConfig {
  key: string
  label: string
  type:
    | 'input'
    | 'switch'
    | 'select'
    | 'radio-group'
    | 'upload-config'
    | 'options-config'
    | 'duration-config'
    | 'file-example'
  options?: Array<{ label: string; value: string }>
  when?: (component: FormComponent) => boolean
  getValue?: (component: FormComponent) => any
  setValue?: (component: FormComponent, value: any) => void
}
