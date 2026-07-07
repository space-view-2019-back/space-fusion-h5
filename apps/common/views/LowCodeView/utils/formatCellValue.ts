import { ref } from 'vue'

import dictionaryAPI from '../../../api/low-code/dictionary'
import { useLowCode } from '../../../store/modules/lowCode'
import { ComponentTypeMapping } from '../../lowCode/config'

/**
 * 将低代码日期 prop type 映射为 el-date-picker 的 type
 */
export const resolveDatePickerElType = (propType?: string): string => {
  const map: Record<string, string> = {
    datePicker: 'date',
    datetime: 'datetime',
    daterange: 'daterange',
    datetimerange: 'datetimerange',
  }
  return map[propType || ''] || propType || 'date'
}

/**
 * 根据日期精度获取展示格式
 */
export const getDatePickerFormat = (propType?: string): string => {
  if (propType === 'datetime' || propType === 'datetimerange') {
    return 'YYYY-MM-DD HH:mm:ss'
  }
  return 'YYYY-MM-DD'
}

/**
 * 判断是否为日期类控件（兼容前端 type 与后端 controlType）
 */
export const isDatePickerField = (item: any): boolean => {
  return (
    item?.controlConfig?.type === 'datePicker' ||
    item?.type === 'datePicker' ||
    item?.controlType === 'DATE' ||
    item?.controlType === 'DATE_RANGE'
  )
}

/**
 * 推断低代码日期控件的 props.type（datePicker/datetime/daterange/datetimerange）
 */
export const resolveDatePickerPropType = (item: any): string => {
  const controlConfig = item.controlConfig || item
  const propsType = controlConfig.props?.type

  if (propsType) {
    return propsType
  }

  if (item.controlType === 'DATE_RANGE') {
    return item.dateConfig?.showTime ? 'datetimerange' : 'daterange'
  }

  if (item.controlType === 'DATE') {
    return item.dateConfig?.showTime ? 'datetime' : 'datePicker'
  }

  return 'datePicker'
}

/**
 * 构建运行时日期字段配置（formList / getProps 共用）
 */
export const buildDatePickerFieldConfig = (
  item: any,
  mainTableName?: string
) => {
  const controlConfig = item.controlConfig || item
  const propType = resolveDatePickerPropType(item)
  const format = getDatePickerFormat(propType)

  return {
    ...controlConfig,
    type: 'datePicker',
    tableName: mainTableName,
    fieldName:
      controlConfig.fieldName || controlConfig.field || item.fieldName,
    field: controlConfig.field || controlConfig.fieldName || item.fieldName,
    props: {
      ...controlConfig.props,
      type: resolveDatePickerElType(propType),
      format,
      valueFormat: format,
    },
  }
}

/**
 * 规范化子表/模板表列配置中的日期控件
 */
export const normalizeSubTableDateControl = (control: any) => {
  if (!isDatePickerField(control)) return control

  const propType = resolveDatePickerPropType(control)
  const format = getDatePickerFormat(propType)
  const base = control.controlConfig || control

  return {
    ...control,
    controlConfig: {
      ...base,
      type: 'datePicker',
      props: {
        ...base.props,
        type: resolveDatePickerElType(propType),
        format,
        valueFormat: format,
      },
    },
  }
}

/**
 * 解析子表列插槽名（兼容后端 controlType）
 */
export const resolveSubTableColumnSlot = (control: any): string => {
  const controlConfig = control.controlConfig || control
  if (controlConfig.type) return controlConfig.type

  const backendMap: Record<string, string> = {
    DATE: 'datePicker',
    DATE_RANGE: 'datePicker',
    CHECKBOX: 'checkbox',
    RADIO: 'radio',
    DEPARTMENT: 'select',
    CONTACT_PERSON: 'userSelectSearch',
    CONTACT_PERSON_MULTI: 'userSelectSearch',
    RESPONSIBLE_PERSON: 'userSelectSearch',
  }

  return backendMap[control.controlType] || controlConfig.type || ''
}

/**
 * 判断是否为用户选择器控件（兼容前端 type 与后端 controlType）
 */
export const isUserSelectSearchField = (item: any): boolean => {
  return (
    item?.controlConfig?.type === 'userSelectSearch' ||
    item?.type === 'userSelectSearch' ||
    item?.controlType === 'CONTACT_PERSON' ||
    item?.controlType === 'CONTACT_PERSON_MULTI' ||
    item?.controlType === 'RESPONSIBLE_PERSON'
  )
}

/**
 * 解析用户选择器存储值
 */
export const parseUserSelectSearchValue = (value: any): any => {
  if (value === null || value === undefined || value === '') {
    return value
  }

  if (Array.isArray(value)) {
    return value
  }

  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return value

    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed)
        return Array.isArray(parsed) ? parsed : value
      } catch {
        return value
      }
    }

    if (trimmed.includes(',')) {
      return trimmed
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
    }
  }

  return value
}

/**
 * 格式化用户选择器展示值
 */
export const formatUserSelectSearchValue = (value: any): string => {
  const lowCode = useLowCode()
  const parsed = parseUserSelectSearchValue(value)

  if (parsed === null || parsed === undefined || parsed === '') {
    return ''
  }

  if (Array.isArray(parsed)) {
    return parsed
      .map((item: any) => lowCode.userNicknameMap[item] || item)
      .join(', ')
  }

  return lowCode.userNicknameMap[parsed] || String(parsed)
}

/**
 * 构建运行时用户选择器字段配置
 */
export const buildUserSelectSearchFieldConfig = (
  item: any,
  mainTableName?: string
) => {
  const controlConfig = item.controlConfig || item
  const isMultiple =
    item.controlType === 'CONTACT_PERSON_MULTI' ||
    controlConfig.multiple ||
    controlConfig.props?.multiple

  return {
    ...controlConfig,
    type: 'userSelectSearch',
    multiple: isMultiple,
    tableName: mainTableName,
    fieldName:
      controlConfig.fieldName || controlConfig.field || item.fieldName,
    field: controlConfig.field || controlConfig.fieldName || item.fieldName,
    props: {
      ...controlConfig.props,
      multiple: isMultiple,
      isMultiple,
    },
  }
}

/**
 * 规范化子表/模板表列配置中的用户选择器控件
 */
export const normalizeSubTableUserSelectControl = (control: any) => {
  if (!isUserSelectSearchField(control)) return control

  const base = control.controlConfig || control
  const isMultiple =
    control.controlType === 'CONTACT_PERSON_MULTI' ||
    base.multiple ||
    base.props?.multiple

  return {
    ...control,
    controlConfig: {
      ...base,
      type: 'userSelectSearch',
      multiple: isMultiple,
      props: {
        ...base.props,
        multiple: isMultiple,
        isMultiple,
      },
    },
  }
}

const dictionaryOptionsCache = ref<Record<string, any[]>>({})

/**
 * 获取字典类下拉框的 useDictionary 配置
 */
export const getSelectUseDictionary = (control: any) => {
  const base = control?.controlConfig || control
  const useDictionary = control?.useDictionary || base?.useDictionary
  if (useDictionary && Object.keys(useDictionary).length > 0) {
    return useDictionary
  }
  return null
}

/**
 * 异步加载字典选项并缓存
 */
export const loadDictionaryOptions = async (useDictionary: {
  servicePath: string
  value: string
}) => {
  if (!useDictionary?.servicePath || !useDictionary?.value) {
    return []
  }

  const key = useDictionary.value
  if (dictionaryOptionsCache.value[key]?.length) {
    return dictionaryOptionsCache.value[key]
  }

  const res = await dictionaryAPI.getDictionaryListByServicePath(
    useDictionary.servicePath,
    useDictionary.value
  )
  if (res.status) {
    dictionaryOptionsCache.value[key] = res.info || []
  }
  return dictionaryOptionsCache.value[key] || []
}

/**
 * 同步读取已缓存的字典选项
 */
export const getCachedDictionaryOptions = (useDictionary: {
  value: string
}) => {
  if (!useDictionary?.value) return []
  return dictionaryOptionsCache.value[useDictionary.value] || []
}

/**
 * 预加载表单中所有字典下拉框选项
 */
export const preloadSelectDictionaryOptions = (controlConfigs: any[] = []) => {
  const tasks: Promise<any>[] = []

  const collectControl = (control: any) => {
    if (!isSelectField(control)) return
    const useDictionary = getSelectUseDictionary(control)
    if (useDictionary) {
      tasks.push(loadDictionaryOptions(useDictionary))
    }
  }

  controlConfigs.forEach((item) => {
    collectControl(item)

    if (item.controlType === 'CUSTOM_TABLE' || item.controlType === 'TABLE') {
      const controls =
        item.tableConfig?.controls ||
        item.controlConfig?.tableConfig?.controls ||
        []
      controls.forEach(collectControl)
    }
  })

  return Promise.all(tasks)
}

/**
 * 判断是否为下拉选择控件
 */
export const isSelectField = (item: any): boolean => {
  const controlConfig = item?.controlConfig || item
  return (
    controlConfig?.type === 'select' ||
    item?.type === 'select' ||
    item?.controlType === 'DEPARTMENT'
  )
}

/**
 * 获取下拉框选项（自定义 + 字典缓存）
 */
export const getSelectOptions = (controlConfig: any) => {
  const base = controlConfig?.controlConfig || controlConfig
  const useDictionary = getSelectUseDictionary(controlConfig)
  if (useDictionary) {
    const cached = getCachedDictionaryOptions(useDictionary)
    if (cached.length) return cached
    loadDictionaryOptions(useDictionary)
    return []
  }

  return (
    controlConfig?.options ||
    base?.options ||
    controlConfig?.props?.options ||
    base?.props?.options ||
    []
  )
}

/**
 * 将下拉框值格式化为标签文本
 */
export const formatSelectLabels = (value: any, options: any[] = []) => {
  if (value === null || value === undefined || value === '') return ''

  if (!options.length) {
    return Array.isArray(value) ? value.join(', ') : String(value)
  }

  if (Array.isArray(value)) {
    return value
      .map(
        (item) => options.find((opt) => opt.value === item)?.label || item
      )
      .join(', ')
  }

  return options.find((opt) => opt.value === value)?.label || value
}

/**
 * 格式化下拉框展示值（含部门、字典）
 */
export const formatSelectValue = (value: any, controlConfig?: any) => {
  const lowCode = useLowCode()
  const base = controlConfig?.controlConfig || controlConfig

  if (value === null || value === undefined || value === '') return ''

  if (base?.props?.type === 'departmentSelect') {
    if (Array.isArray(value)) {
      return value
        .map((item: any) => lowCode.deptListMap[item]?.deptName || item)
        .join(', ')
    }
    return lowCode.deptListMap[value]?.deptName || value
  }

  return formatSelectLabels(value, getSelectOptions(controlConfig))
}

/**
 * 格式化列表中的下拉框单元格展示
 */
export const formatTableSelectCellValue = (
  row: any,
  column: any,
  rowIndex: number
) => {
  const rawValue = getCustomTableCellValue(row, column, rowIndex)
  return formatSelectValue(rawValue, column.params || column)
}

/**
 * 规范化子表/模板表列配置中的下拉框控件
 */
export const normalizeSubTableSelectControl = (control: any) => {
  if (!isSelectField(control)) return control

  const base = control.controlConfig || control
  const useDictionary = getSelectUseDictionary(control)

  return {
    ...control,
    useDictionary,
    controlConfig: {
      ...base,
      type: 'select',
      useDictionary,
      props: {
        ...base.props,
        dataType: base.props?.dataType || 'custom',
      },
    },
  }
}

const getDesignComponentControlType = (comp: any) => {
  if (comp.type === 'datePicker') {
    const propType = comp.props?.type
    if (propType === 'daterange' || propType === 'datetimerange') {
      return 'DATE_RANGE'
    }
    return 'DATE'
  }

  return (
    ComponentTypeMapping[comp.type as keyof typeof ComponentTypeMapping] ||
    comp.type
  )
}

const buildControlFromDesignComponent = (comp: any) => {
  const { controlConfig: _controlConfig, ...restItem } = comp
  const propType = comp.props?.type

  return {
    ...restItem,
    fieldName: comp.field || comp.fieldName,
    controlType: getDesignComponentControlType(comp),
    visible: comp.print !== false,
    controlConfig: {
      ...restItem,
      type: comp.type,
    },
    dateConfig:
      comp.type === 'datePicker'
        ? {
            format:
              propType === 'datetime' || propType === 'datetimerange'
                ? 'yyyy-MM-dd HH:mm:ss'
                : 'yyyy-MM-dd',
            showTime:
              propType === 'datetime' || propType === 'datetimerange',
          }
        : null,
  }
}

const mergeDesignWithBackendControls = (
  designComponents: any[],
  backendControls: any[]
) => {
  return designComponents.map((comp) => {
    const matched = backendControls.find(
      (control) =>
        control.controlConfig?.id === comp.id ||
        control.fieldName === (comp.field || comp.fieldName) ||
        (control.label === comp.label &&
          (control.controlConfig?.type === comp.type ||
            control.controlType === getDesignComponentControlType(comp)))
    )

    return matched || buildControlFromDesignComponent(comp)
  })
}

/**
 * 解析模板表格列配置（兼容 tableConfig.controls 与 subTableComponents 不同步）
 */
export const resolveCustomTableControls = (item: any) => {
  const candidates: any[][] = []

  const appendControls = (controls: any) => {
    if (Array.isArray(controls) && controls.length) {
      candidates.push(controls)
    }
  }

  appendControls(item.controlConfig?.tableConfig?.controls)
  appendControls(item.controlConfig?.controlConfig?.tableConfig?.controls)
  appendControls(item.tableConfig?.controls)

  const designComponents =
    item.controlConfig?.subTableComponents ||
    item.controlConfig?.controlConfig?.subTableComponents ||
    item.subTableComponents ||
    []

  const backendControls = candidates.length
    ? candidates.reduce((prev, current) =>
        current.length > prev.length ? current : prev
      )
    : []

  if (designComponents.length > backendControls.length) {
    return mergeDesignWithBackendControls(designComponents, backendControls)
  }

  if (backendControls.length) {
    return backendControls
  }

  if (designComponents.length) {
    return designComponents.map(buildControlFromDesignComponent)
  }

  return []
}

/**
 * 解析日期存储值为组件可绑定的值
 */
export const parseDatePickerValue = (value: any, propType?: string): any => {
  const isRange =
    propType === 'daterange' || propType === 'datetimerange'

  if (value === null || value === undefined || value === '') {
    return isRange ? [] : value
  }

  if (!isRange) {
    return value
  }

  if (Array.isArray(value)) {
    return value
  }

  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return []

    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (Array.isArray(parsed)) return parsed
      } catch {
        return value
      }
    }
  }

  return value
}

/**
 * 获取列表行中模板表格单元格值
 */
export const getCustomTableCellValue = (
  row: any,
  column: any,
  rowIndex: number
) => {
  if (!column?.params?.isCustomTable || !row.customTableData) {
    return row[column.field]
  }

  const tableName = column.params.tableName
  const tableData = row.customTableData[tableName]
  if (tableData && tableData[rowIndex]) {
    return tableData[rowIndex][column.field]
  }

  return null
}

/**
 * 格式化列表中的用户选择器单元格展示
 */
export const formatTableUserSelectCellValue = (
  row: any,
  column: any,
  rowIndex: number
) => {
  const rawValue = getCustomTableCellValue(row, column, rowIndex)
  return formatUserSelectSearchValue(rawValue)
}

/**
 * 格式化列表中的日期单元格展示
 */
export const formatTableDateCellValue = (
  row: any,
  column: any,
  rowIndex: number
) => {
  const rawValue = getCustomTableCellValue(row, column, rowIndex)
  if (rawValue === null || rawValue === undefined || rawValue === '') {
    return ''
  }

  const propType = resolveDatePickerPropType(column.params || column)
  const value = parseDatePickerValue(rawValue, propType)
  return formatDateValue(value, column.params || column)
}

const formatSingleDate = (value: any, showTime = false): string => {
  if (!value) return ''
  try {
    const date = new Date(value)
    if (isNaN(date.getTime())) return String(value)
    if (showTime) {
      return date.toLocaleString('zh-CN', { hour12: false })
    }
    return date.toLocaleDateString('zh-CN')
  } catch {
    return String(value)
  }
}

/**
 * 格式化日期/日期区间存储值
 */
export const formatDateValue = (value: any, controlConfig?: any): string => {
  if (value === null || value === undefined || value === '') return ''

  const propType = controlConfig?.props?.type
  const isRange = propType === 'daterange' || propType === 'datetimerange'
  const showTime = propType === 'datetime' || propType === 'datetimerange'

  if (isRange) {
    try {
      const range = typeof value === 'string' ? JSON.parse(value) : value
      if (Array.isArray(range) && range.length >= 2) {
        return `${formatSingleDate(range[0], showTime)} - ${formatSingleDate(range[1], showTime)}`
      }
    } catch {
      return String(value)
    }
    if (Array.isArray(value) && value.length >= 2) {
      return `${formatSingleDate(value[0], showTime)} - ${formatSingleDate(value[1], showTime)}`
    }
    return String(value)
  }

  if (Array.isArray(value)) {
    return value.map((item) => formatSingleDate(item, showTime)).join(' - ')
  }

  if (typeof value === 'string') {
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
      return formatSingleDate(value, showTime) || value
    }
    return value
  }

  return formatSingleDate(value, showTime)
}

/**
 * 解析复选框存储值
 */
export const parseCheckboxValue = (value: any): any[] => {
  if (value === null || value === undefined || value === '') return []
  if (Array.isArray(value)) return value

  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return []

    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed)
        return Array.isArray(parsed) ? parsed : [parsed]
      } catch {
        return [trimmed]
      }
    }

    if (trimmed.includes(',')) {
      return trimmed
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
    }

    return [trimmed]
  }

  return [value]
}

/**
 * 获取复选框选项配置
 */
export const getCheckboxOptions = (controlConfig: any) => {
  return controlConfig?.options || controlConfig?.props?.options || []
}

const CHECKBOX_CHAR_WIDTH = 22
const CHECKBOX_OPTION_PADDING = 50
const CHECKBOX_DEFAULT_COLUMN_WIDTH = 200

/**
 * 获取复选框所有选项的展示标签
 */
export const getCheckboxOptionLabels = (controlConfig: any): string[] => {
  const selectOptions = getSelectOptions(controlConfig)
  const options =
    selectOptions.length > 0 ? selectOptions : getCheckboxOptions(controlConfig)

  return options.map((opt: any) => String(opt?.label ?? ''))
}

/**
 * 根据复选框所有选项计算列宽：每字 22px + 每选项 50px 内外边距
 */
export const getCheckboxColumnWidth = (controlConfig: any): number => {
  const labels = getCheckboxOptionLabels(controlConfig)
  if (!labels.length) return CHECKBOX_DEFAULT_COLUMN_WIDTH

  return labels.reduce(
    (total, label) => total + label.length * CHECKBOX_CHAR_WIDTH + CHECKBOX_OPTION_PADDING,
    0
  )
}

/**
 * 将复选框值格式化为标签文本
 */
export const formatCheckboxLabels = (value: any, options: any[] = []) => {
  const values = parseCheckboxValue(value)
  if (!values.length) return ''

  if (!options.length) {
    return values.join(', ')
  }

  return values
    .map((val) => options.find((opt) => opt.value === val)?.label || val)
    .join(', ')
}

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
    case 'DATE_RANGE':
    case 'daterange':
    case 'datetimerange':
      return formatDateValue(value, controlConfig)

    case 'radio':
      if (controlConfig?.props?.options) {
        const option = controlConfig.props.options.find(
          (opt: any) => opt.value === value
        )
        return option?.label || value
      }
      return value

    case 'select':
      return formatSelectValue(value, controlConfig)

    case 'CHECKBOX':
    case 'checkbox':
      return formatCheckboxLabels(
        value,
        getCheckboxOptions(controlConfig)
      )

    case 'CONTACT_PERSON':
    case 'CONTACT_PERSON_MULTI':
    case 'RESPONSIBLE_PERSON':
    case 'userSelectSearch':
      return formatUserSelectSearchValue(value)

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
