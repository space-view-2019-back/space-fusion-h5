declare global {
  /**
   * 响应数据
   */
  interface ResponseData<T = any> {
    code: number
    data: T
    info: T
    msg: string
    status: boolean
    success: boolean
  }

  /**
   * 组件数据源
   */
  interface OptionType {
    /** 值 */
    value: string | number
    /** 文本 */
    label: string
    /** 子列表  */
    children?: OptionType[]
    [key: string]: any
  }

  /**
   * 工具
   */
  interface ToolType {
    name: string
    icon: string
    active: boolean
  }
}
export {}
