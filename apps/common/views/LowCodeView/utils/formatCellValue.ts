import { useLowCode } from '../../../store/modules/lowCode'

/**
 * 格式化单个单元格的值
 * @param value 原始值
 * @param controlType 控件类型
 * @param controlConfig 控件配置
 * @returns 格式化后的值
 */
export const formatCellValue = (
  value: any,
  controlType: string,
  controlConfig: any
): any => {
  const lowCode = useLowCode()

  // 如果值为空，返回空字符串
  if (value === null || value === undefined || value === '') {
    return ''
  }

  switch (controlType) {
    case 'SINGLE_TEXT':
    case 'input':
    case 'MULTI_TEXT':
    case 'textarea':
    case 'DESCRIPTION':
    case 'title':
      return value || ''

    case 'NUMBER':
    case 'inputNumber':
      // 如果有数字配置，格式化小数位数
      if (controlConfig?.numberConfig) {
        const { decimalDigits = 2 } = controlConfig.numberConfig
        return Number(value).toFixed(decimalDigits)
      }
      return value

    case 'DATE':
    case 'datePicker':
      if (typeof value === 'string') {
        return new Date(value).toLocaleDateString('zh-CN')
      }
      if (Array.isArray(value)) {
        return value
          .map((item: any) => new Date(item).toLocaleDateString('zh-CN'))
          .join(' - ')
      }
      return ''

    case 'DATE_RANGE':
    case 'daterange':
      try {
        const range = typeof value === 'string' ? JSON.parse(value) : value
        if (Array.isArray(range) && range.length === 2) {
          return `${new Date(range[0]).toLocaleDateString('zh-CN')} - ${new Date(range[1]).toLocaleDateString('zh-CN')}`
        }
      } catch (e) {
        return value
      }
      return value

    case 'radio':
      if (controlConfig?.props?.options) {
        const option = controlConfig.props.options.find(
          (opt: any) => opt.value === value
        )
        return option?.label || value
      }
      return value

    case 'select':
      // 处理部门选择
      if (controlConfig?.props?.type === 'departmentSelect') {
        if (Array.isArray(value)) {
          return value
            .map((item: any) => lowCode.deptListMap[item]?.deptName || item)
            .join(', ')
        }
        return lowCode.deptListMap[value]?.deptName || value
      }

      // 处理普通选择
      if (
        controlConfig?.props?.options &&
        Array.isArray(controlConfig.props.options)
      ) {
        if (Array.isArray(value)) {
          return value
            .map((item: any) => {
              const option = controlConfig.props.options.find(
                (opt: any) => opt.value === item
              )
              return option?.label || item
            })
            .join(', ')
        }
        const option = controlConfig.props.options.find(
          (opt: any) => opt.value === value
        )
        return option?.label || value
      }
      return value

    case 'CHECKBOX':
    case 'checkbox':
      try {
        const values = Array.isArray(value) ? value : JSON.parse(value)
        const options = controlConfig.options || controlConfig?.props?.options

        if (options && Array.isArray(options)) {
          return values
            .map((val: any) => {
              const option = options.find((opt: any) => opt.value === val)
              return option?.label || val
            })
            .join(', ')
        }
        return Array.isArray(values) ? values.join(', ') : value
      } catch (e) {
        return value
      }

    case 'CONTACT_PERSON':
    case 'RESPONSIBLE_PERSON':
    case 'userSelectSearch':
      if (Array.isArray(value)) {
        return value
          .map((item: any) => lowCode.userNicknameMap[item] || item)
          .join(', ')
      }
      return lowCode.userNicknameMap[value] || value

    case 'DEPARTMENT':
      if (Array.isArray(value)) {
        return value
          .map((item: any) => lowCode.deptListMap[item]?.deptName || item)
          .join(', ')
      }
      return lowCode.deptListMap[value]?.deptName || value

    case 'IMAGE':
    case 'uploadImage':
      try {
        const images = typeof value === 'string' ? JSON.parse(value) : value
        if (Array.isArray(images)) {
          return `${images.length}张图片`
        }
        return '1张图片'
      } catch (e) {
        return '图片'
      }

    case 'ATTACHMENT':
    case 'uploadFile':
      try {
        const files = typeof value === 'string' ? JSON.parse(value) : value
        if (Array.isArray(files)) {
          return `${files.length}个文件`
        }
        return '1个文件'
      } catch (e) {
        return '文件'
      }

    case 'TABLE':
    case 'subTable':
      try {
        const tableData = typeof value === 'string' ? JSON.parse(value) : value
        if (Array.isArray(tableData)) {
          return `${tableData.length}行数据`
        }
        return '表格数据'
      } catch (e) {
        return '表格数据'
      }

    default:
      return value
  }
}

/**
 * 获取审批状态的标签配置
 * @param status 审批状态（可以是字符串或数字）
 * @returns 标签配置
 */
export const getProcessStatusTag = (
  status: string | number
): {
  type: 'primary' | 'success' | 'warning' | 'info' | 'danger'
  name: string
} => {
  type StatusType = 'primary' | 'success' | 'warning' | 'info' | 'danger'

  // 如果是数字类型的状态
  if (typeof status === 'number') {
    const numberStatusMap: Record<number, { type: StatusType; name: string }> =
      {
        0: { type: 'danger', name: '已撤销' },
        1: { type: 'primary', name: '未开始' },
        2: { type: 'primary', name: '流程中' },
        3: { type: 'danger', name: '已拒绝' },
        4: { type: 'success', name: '已通过' },
      }
    return numberStatusMap[status] || { type: 'info', name: '--' }
  }

  // 如果是字符串类型的状态
  const statusMap: Record<string, { type: StatusType; name: string }> = {
    PENDING: { type: 'warning', name: '待审批' },
    APPROVED: { type: 'success', name: '已通过' },
    REJECTED: { type: 'danger', name: '已拒绝' },
    CANCELLED: { type: 'info', name: '已撤销' },
    IN_PROGRESS: { type: 'primary', name: '流程中' },
  }
  return statusMap[status] || { type: 'info', name: status || '-' }
}

/**
 * 格式化审批状态（用于导出）
 * @param status 审批状态（可以是字符串或数字）
 * @returns 格式化后的状态文本
 */
export const formatProcessStatus = (status: string | number): string => {
  return getProcessStatusTag(status).name
}
