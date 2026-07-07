import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import lowCodeAPI from '../../../api/low-code'
import { ControlConfig } from '../../../api/low-code/types'
import { useLowCode } from '../../../store/modules/lowCode'
import eventbus from '../../../utils/eventbus'
import { showSearchType } from '../config'
import {
  formatCheckboxLabels,
  formatDateValue,
  formatSelectLabels,
  formatTableSelectCellValue,
  formatTableUserSelectCellValue,
  formatUserSelectSearchValue,
  getCheckboxOptions,
  getSelectOptions,
  getSelectUseDictionary,
  loadDictionaryOptions,
  preloadSelectDictionaryOptions,
  resolveCustomTableControls,
} from '../utils/formatCellValue'

const resolveControlType = (item: any, controlConfig: any) => {
  if (controlConfig?.type) {
    return controlConfig.type
  }

  const backendTypeMap: Record<string, string> = {
    CHECKBOX: 'checkbox',
    RADIO: controlConfig?.type === 'select' ? 'select' : 'radio',
    DATE: 'datePicker',
    DATE_RANGE: 'daterange',
    DEPARTMENT: 'select',
    CONTACT_PERSON: 'userSelectSearch',
    CONTACT_PERSON_MULTI: 'userSelectSearch',
    RESPONSIBLE_PERSON: 'userSelectSearch',
  }

  return backendTypeMap[item?.controlType] || item?.controlType
}

const normalizeControlConfig = (item: any) => {
  const base = item.controlConfig || item
  const options =
    item.options || base.options || base.props?.options || []

  return {
    ...base,
    options,
    props: {
      ...(base.props || {}),
      options: base.props?.options || item.options || options,
    },
  }
}

// 获取自定义表格数据
const getCustomTableData = (data: any, type: string) => {
  const field = data.column.field
  const index = data.$rowIndex

  if (!data.row.customTableData) {
    return '-'
  }

  if (!Object.keys(data.row.customTableData).length) {
    return '-'
  }

  const tableName = data.column.params.tableName

  try {
    const tableData = data.row.customTableData[tableName]
    switch (type) {
      case 'input':
        if (tableData[index]) {
          return (
            tableData[index][`${field}_data`] ||
            tableData[index][`${field}`] ||
            '--'
          )
        }

        return '-'

      default:
        break
    }
  } catch (e) {
    console.error(e)
  }
}

export const useTable = () => {
  const lowCode = useLowCode()
  const tableData = ref<any[]>([])

  const tableLoading = ref(false)
  const searchForm = ref<any>({})
  const advancedConditions = ref<any[]>([])

  /**
   * 处理列配置，根据控件类型设置特定的列配置
   */
  const processColumnConfig = (
    columnConfig: any,
    controlType: string,
    controlConfig: any,
    isSubTable: boolean = false,
    field?: string
  ) => {
    // 根据控件类型设置特定的列配置
    switch (controlType) {
      case 'SINGLE_TEXT':
      case 'input':
        columnConfig.minWidth = 160

        columnConfig.slots = {
          default: (data: any) => {
            if (data.column?.params?.isCustomTable) {
              return getCustomTableData(data, 'input')
            }

            return data.row[data.column.field] || '-'
          },
        }
        break
      case 'MULTI_TEXT':
      case 'textarea':
        columnConfig.minWidth = 200
        columnConfig.showOverflow = 'tooltip'
        break
      case 'NUMBER':
      case 'inputNumber':
        columnConfig.minWidth = 120

        // 如果有数字配置，设置格式化
        if (controlConfig.numberConfig) {
          const { decimalDigits = 2 } = controlConfig.numberConfig
          columnConfig.formatter = ({ cellValue }: any) => {
            if (cellValue === null || cellValue === undefined) return ''
            return Number(cellValue).toFixed(decimalDigits)
          }
        }
        break
      case 'DATE':
      case 'datePicker':
        columnConfig.minWidth = 140
        columnConfig.params = {
          ...columnConfig.params,
          props: controlConfig.props,
          controlType: controlConfig.controlType,
          dateConfig: controlConfig.dateConfig,
        }
        columnConfig.slots = { default: 'datePicker' }
        columnConfig.formatter = ({ cellValue }: any) =>
          formatDateValue(cellValue, controlConfig) || '-'
        break
      case 'DATE_RANGE':
      case 'daterange':
      case 'datetimerange':
        columnConfig.minWidth = 200
        columnConfig.params = {
          ...columnConfig.params,
          props: controlConfig.props,
          controlType: controlConfig.controlType,
          dateConfig: controlConfig.dateConfig,
        }
        columnConfig.slots = { default: 'datePicker' }
        columnConfig.formatter = ({ cellValue }: any) =>
          formatDateValue(cellValue, controlConfig) || '-'
        break
      case 'radio':
        columnConfig.minWidth = 120
        columnConfig.formatter = ({ cellValue }: any) => {
          if (!cellValue) return ''
          return (
            controlConfig.props.options.find(
              (opt: any) => opt.value === cellValue
            )?.label || cellValue
          )
        }
        break

      case 'select':
        columnConfig.minWidth = 120
        columnConfig.params = {
          ...columnConfig.params,
          ...controlConfig,
          props: controlConfig.props,
          options: getSelectOptions(controlConfig),
        }
        if (isSubTable) {
          columnConfig.slots = { default: 'select' }
        }
        columnConfig.formatter = ({ row, column, rowIndex }: any) => {
          if (column?.params?.isCustomTable) {
            return formatTableSelectCellValue(row, column, rowIndex) || '-'
          }
          const cellValue = row[column.field]
          if (!cellValue && cellValue !== 0) return '-'

          if (controlConfig.props?.type == 'departmentSelect') {
            if (Array.isArray(cellValue)) {
              return cellValue
                .map(
                  (item: any) => lowCode.deptListMap[item]?.deptName || item
                )
                .join(', ')
            }
            return lowCode.deptListMap[cellValue]?.deptName || cellValue
          }

          const useDictionary = getSelectUseDictionary(controlConfig)
          if (useDictionary) {
            loadDictionaryOptions(useDictionary)
          }

          return (
            formatSelectLabels(cellValue, getSelectOptions(controlConfig)) ||
            cellValue
          )
        }
        break
      case 'CHECKBOX':

      case 'checkbox':
        columnConfig.minWidth = 180
        columnConfig.params = {
          ...columnConfig.params,
          options: getCheckboxOptions(controlConfig),
          props: controlConfig.props,
        }
        columnConfig.slots = { default: 'checkbox' }
        columnConfig.formatter = ({ cellValue }: any) => {
          return (
            formatCheckboxLabels(
              cellValue,
              columnConfig.params.options
            ) || '-'
          )
        }
        break
      case 'CONTACT_PERSON':
      case 'CONTACT_PERSON_MULTI':
      case 'RESPONSIBLE_PERSON':
      case 'userSelectSearch':
        columnConfig.minWidth = 120
        columnConfig.slots = { default: 'userSelectSearch' }
        columnConfig.formatter = ({ row, column, cellValue, rowIndex }: any) => {
          if (column?.params?.isCustomTable) {
            return formatTableUserSelectCellValue(row, column, rowIndex) || '-'
          }
          if (!cellValue && cellValue !== 0) return '-'
          return formatUserSelectSearchValue(cellValue) || '-'
        }
        break
      case 'DEPARTMENT':
        columnConfig.minWidth = 120
        break
      case 'IMAGE':
      case 'uploadImage':
        columnConfig.minWidth = 100
        columnConfig.align = 'center'
        columnConfig.slots = { default: 'image' }
        break
      case 'ATTACHMENT':
      case 'uploadFile':
        columnConfig.minWidth = 120
        columnConfig.formatter = ({ cellValue }: any) => {
          if (!cellValue) return ''

          // 如果是数组，直接返回数量
          if (Array.isArray(cellValue)) {
            return `${cellValue.length}个文件`
          }

          // 如果是字符串
          if (typeof cellValue === 'string') {
            // 检查是否是 URL（以 http 开头）
            if (cellValue.startsWith('http')) {
              // 可能是逗号分隔的多个 URL
              const urls = cellValue.split(',').filter(Boolean)
              return `${urls.length}个文件`
            }

            // 尝试解析 JSON
            try {
              const files = JSON.parse(cellValue)
              return Array.isArray(files) ? `${files.length}个文件` : '1个文件'
            } catch {
              // 解析失败，当作单个文件
              console.log('解析失败，当作单个文件', cellValue)

              return '1个文件'
            }
          }

          return ''
        }
        break
      case 'DESCRIPTION':
      case 'title':
        columnConfig.minWidth = 200
        columnConfig.showOverflow = 'tooltip'
        break
      case 'TABLE':
      case 'subTable':
        columnConfig.minWidth = 150
        columnConfig.formatter = ({ cellValue }: any) => {
          if (!cellValue) return ''
          try {
            const tableData = JSON.parse(cellValue)
            return Array.isArray(tableData)
              ? `${tableData.length}行数据`
              : '表格数据'
          } catch (e) {
            console.error(e)

            return '表格数据'
          }
        }
        break
      default:
        columnConfig.minWidth = 120
    }

    // 为主表字段添加行合并逻辑 - 使用mergeCells配置
    if (!isSubTable && field) {
      // 标记这个字段需要行合并
      columnConfig.mergeCells = true
    }

    return columnConfig
  }

  // 创建列配置 - 独立computed，避免循环依赖
  const createColumns = computed(() => {
    const controlConfigList = lowCode.formDetail?.formConfig
      .controlConfigs as ControlConfig[]

    if (!Array.isArray(controlConfigList)) {
      return []
    }

    // 主表配置
    const controlConfigs =
      controlConfigList.filter((item: any) => item.visible) || []

    // 获取子表配置
    const subTableConfigs =
      controlConfigList.filter((item: any) => item.controlType == 'TABLE') || []

    const subTableControls = subTableConfigs
      .map((table: any) => {
        return table.tableConfig.controls
          .filter((item: any) => item.visible)
          .map((item: any) => {
            return {
              ...item,
              tableName: table.tableConfig.tableName,
              tableLabel: table.tableConfig.tableLabel,
              isSubTable: true,
            }
          })
      })
      .flat()

    // 获取自定义模板表格
    const customTableConfigs =
      controlConfigList.filter(
        (item: any) => item.controlType == 'CUSTOM_TABLE'
      ) || []

    const customTableControls = customTableConfigs
      .map((table: any) => {
        const controls = resolveCustomTableControls(table)
        return controls
          .filter((item: any) => item.visible !== false)
          .map((item: any) => {
            return {
              ...item,
              tableName: table.fieldName,
              tableLabel: table.label,
              isCustomTable: true,
            }
          })
      })
      .flat()

    // 分离主表字段和子表字段
    const mainTableFields = controlConfigs
    const subTableFields = [...subTableControls, ...customTableControls]

    // 处理主表字段
    const mainTableColumns = mainTableFields.map((item: any) => {
      const controlConfig = {
        ...normalizeControlConfig(item),
        controlType: item.controlType,
        dateConfig: item.dateConfig,
      }
      const fieldName =
        controlConfig.fieldName || controlConfig.field || item.fieldName
      const label = controlConfig.label
      const controlType = resolveControlType(item, controlConfig)

      // 基础列配置
      const columnConfig: any = {
        field: fieldName,
        title: label,
        minWidth: 120,
        align: 'center' as const,
        showOverflow: true,
        params: {
          isSubTable: false,
          tableName: null,
        },
      }

      return processColumnConfig(
        columnConfig,
        controlType,
        controlConfig,
        false,
        fieldName
      )
    })

    // 处理子表字段 - 按tableLabel分组
    const subTableGroups = subTableFields.reduce((groups: any, item: any) => {
      const tableLabel = item.tableLabel
      if (!groups[tableLabel]) {
        groups[tableLabel] = []
      }
      groups[tableLabel].push(item)
      return groups
    }, {})

    // 为每个子表组创建多级表头
    const subTableColumns = Object.entries(subTableGroups).map(
      ([tableLabel, fields]) => {
        const children = (fields as any[]).map((item: any) => {
          const controlConfig = {
            ...normalizeControlConfig(item),
            controlType: item.controlType,
            dateConfig: item.dateConfig,
          }
          const fieldName =
            controlConfig.fieldName || controlConfig.field || item.fieldName
          const label = controlConfig.label
          const controlType = resolveControlType(item, controlConfig)

          // 基础列配置
          const columnConfig: any = {
            field: fieldName,
            title: label,
            minWidth: 120,
            align: 'center' as const,
            showOverflow: true,
            params: {
              isSubTable: item.isSubTable,
              isCustomTable: item.isCustomTable,
              tableName: item.tableName,
            },
          }

          return processColumnConfig(
            columnConfig,
            controlType,
            controlConfig,
            true,
            fieldName
          )
        })

        return {
          title: tableLabel,
          children: children,
        }
      }
    )

    // 合并所有列并添加固定列
    return [...mainTableColumns, ...subTableColumns].concat([
      {
        field: 'processStatus',
        title: '审批状态',
        width: 160,
        align: 'center' as const,
        showOverflow: true,
        slots: { default: 'processStatus' },
      },
      {
        field: 'createBy',
        title: '发起人',
        width: 160,
        align: 'center' as const,
        showOverflow: true,
        slots: { default: 'createBy' },
      },
      {
        field: 'processStartTime',
        title: '流程发起时间',
        width: 200,
        align: 'center' as const,
        showOverflow: true,
        slots: { default: 'processStartTime' },
      },
      {
        // 数据来源
        field: 'data_source',
        title: '数据来源',
        width: 160,
        align: 'center' as const,
        showOverflow: true,
        slots: { default: 'data_source' },
      },
      {
        field: 'operate',
        title: '操作',
        width: 260,
        align: 'center' as const,
        fixed: 'right',
        showOverflow: true,
        slots: { default: 'operate' },
      },
    ])
  })

  /**
   * 计算表格单元格合并配置
   * 依赖：createColumns（列配置）+ tableData（行数据）
   */
  const calculateMergeCells = () => {
    // 存储合并配置的数组
    const merges: any[] = []
    // 获取当前表格数据
    const data = tableData.value

    console.log(data, 'calculateMergeCells data')

    // 如果没有数据，直接返回空配置
    if (data.length === 0) return merges

    // ==================== 第一部分：主表字段合并 ====================
    // 获取主表字段配置
    // 过滤条件：字段可见 且 不是表格类型（TABLE/CUSTOM_TABLE）
    const controlConfigs = lowCode.formDetail?.formConfig.controlConfigs
    const mainTableFields = Array.isArray(controlConfigs)
      ? controlConfigs.filter(
          (item: any) =>
            item.visible &&
            item.controlType !== 'TABLE' &&
            item.controlType !== 'CUSTOM_TABLE'
        )
      : []

    // 获取主表字段的字段名列表
    const mergeKey = mainTableFields
      .map(
        (item: any) =>
          item.controlConfig?.fieldName ||
          item.controlConfig?.field ||
          item.fieldName
      )
      .filter(Boolean)

    console.log(mergeKey, 'mergeKey')
    console.log(mainTableFields, 'mainTableFields')

    // 如果有主表字段需要合并
    if (mergeKey.length > 0) {
      // 使用第一个字段作为合并基准
      const baseField = mergeKey[0]

      // 分组数据：根据基准字段的值将连续相同的行分组
      const mainTableGroups: {
        startRow: number
        endRow: number
        value: any
      }[] = []
      let currentValue = data[0]?.[baseField]
      let startRow = 0

      for (let i = 1; i <= data.length; i++) {
        const nextValue = data[i]?.[baseField]

        // 如果值不同或到达最后一行，结束当前分组
        if (i === data.length || nextValue !== currentValue) {
          mainTableGroups.push({
            startRow,
            endRow: i - 1,
            value: currentValue,
          })

          if (i < data.length) {
            currentValue = nextValue
            startRow = i
          }
        }
      }

      // 为每个分组生成主表字段的合并配置
      mainTableGroups.forEach((group) => {
        const rowCount = group.endRow - group.startRow + 1

        // 只有当行数大于1时才需要合并
        if (rowCount > 1) {
          // 为主表字段生成合并配置
          mainTableFields.forEach((field: any, colIndex: number) => {
            const fieldName =
              field.controlConfig?.fieldName ||
              field.controlConfig?.field ||
              field.fieldName

            if (fieldName && mergeKey.includes(fieldName)) {
              merges.push({
                row: group.startRow,
                col: colIndex,
                rowspan: rowCount,
                colspan: 1,
              })
            }
          })
        }
      })
    }

    // ==================== 第二部分：固定列合并（基于 _originalId） ====================
    // 使用 _originalId 作为合并基准
    // 分组数据：根据 _originalId 将连续相同的行分组
    const fixedGroups: { startRow: number; endRow: number; originalId: any }[] =
      []
    let currentOriginalId = data[0]?.['_originalId']
    let fixedStartRow = 0

    for (let i = 1; i <= data.length; i++) {
      const nextOriginalId = data[i]?.['_originalId']

      // 如果 _originalId 不同或到达最后一行，结束当前分组
      if (i === data.length || nextOriginalId !== currentOriginalId) {
        fixedGroups.push({
          startRow: fixedStartRow,
          endRow: i - 1,
          originalId: currentOriginalId,
        })

        if (i < data.length) {
          currentOriginalId = nextOriginalId
          fixedStartRow = i
        }
      }
    }

    // 获取表格列配置
    const columns = createColumns.value || []

    // 计算固定列的索引位置
    // 固定列顺序：审批状态、发起人、流程发起时间、数据来源、操作
    const fixedColumns = [
      'processStatus',
      'createBy',
      'processStartTime',
      'data_source',
      'operate',
    ]

    // 计算每个固定列的实际索引位置
    const fixedColumnIndexes: { field: string; index: number }[] = []

    // 遍历列配置，找到固定列的索引
    // 注意：子表可能是多级表头，需要考虑子列占用的列数
    let colIndex = 0
    for (const col of columns) {
      if (col.children && Array.isArray(col.children)) {
        // 多级表头，每个子列占据一个列索引
        col.children.forEach(() => {
          colIndex++
        })
      } else {
        // 普通列
        const field = col.field
        if (fixedColumns.includes(field)) {
          fixedColumnIndexes.push({ field, index: colIndex })
        }
        colIndex++
      }
    }

    // 为每个分组生成固定列的合并配置
    fixedGroups.forEach((group) => {
      const rowCount = group.endRow - group.startRow + 1

      // 只有当行数大于1时才需要合并
      if (rowCount > 1) {
        // 为每个固定列生成合并配置
        fixedColumnIndexes.forEach(({ index }) => {
          merges.push({
            row: group.startRow,
            col: index,
            rowspan: rowCount,
            colspan: 1,
          })
        })
      }
    })

    console.log(merges, 'merges-----')
    console.log('合并配置数量:', merges.length)

    return merges
  }

  // 合并单元格配置 - 独立computed，确保每次tableData变化时重新计算
  const mergeCellsConfig = computed(() => calculateMergeCells())

  // 创建表格完整配置 - 使用 createColumns 和 mergeCellsConfig
  const createTable = computed(() => {
    const columns = createColumns.value

    if (!columns || columns.length === 0) {
      return []
    }

    // 返回完整的表格配置
    return {
      columns,
      // 基础表格配置
      border: 'none',
      stripe: true,
      align: 'center' as const,
      showOverflow: true,
      mergeCells: mergeCellsConfig.value,
      rowConfig: {
        isHover: true,
        useKey: true,
        keyField: 'id',
      },
      columnConfig: {
        resizable: true,
      },
      scrollY: {
        enabled: true,
        gt: 10,
      },
      scrollX: {
        enabled: true,
      },
    }
  })

  // 创建搜索条件 全等 模糊 范围
  const createSearchCondition = (searchValues?: Record<string, any>) => {
    const searchCondition = lowCode.searchConfig.filter((item: any) =>
      showSearchType.includes(item.formType)
    )
    // 生成高级查询条件对象
    const advancedConditions = generateAdvancedConditions(
      searchCondition,
      searchValues
    )
    return advancedConditions
  }

  // 赋值默认值
  const getDefaultValues = (formType: string) => {
    switch (formType) {
      case 'input':
        return ''
      case 'inputNumber':
        return 0
      case 'select':
        return ''
      case 'radio':
        return ''
      case 'datePicker':
        return ''
      case 'daterange':
        return ''
      case 'userSelectSearch':
        return ''
      case 'checkbox':
        return ''
      case 'radioGroup':
        return ''
      case 'selectSearch':
        return ''
      default:
        return null
    }
  }

  /**
   * 根据搜索条件生成高级查询条件对象
   * @param searchCondition 搜索条件数组
   * @param searchValues 可选的搜索值对象，key为fieldName，value为搜索值
   * @param customOperators 可选的自定义操作符对象，key为fieldName，value为操作符
   * @returns 高级查询条件对象数组
   */
  const generateAdvancedConditions = (
    searchCondition: any[],
    searchValues?: Record<string, any>,
    customOperators?: Record<string, string>
  ) => {
    if (!searchValues) {
      searchValues = {}
    }

    return searchCondition
      .filter((item) => searchValues[item.fieldName])
      .map((item, index) => {
        const { formType, fieldName, props } = item

        // 根据表单类型和配置确定操作符
        let operator = '='
        let value = getDefaultValues(formType)
        let value2 = null

        // 如果有传入的搜索值，使用传入的值
        if (searchValues && searchValues[fieldName] !== undefined) {
          value = searchValues[fieldName]
        }

        // 如果有自定义操作符，优先使用自定义操作符
        if (customOperators && customOperators[fieldName]) {
          operator = customOperators[fieldName]
        } else {
          // 根据表单类型确定默认操作符
          switch (formType) {
            case 'input':
              // 文本输入框支持模糊查询
              if (props?.type === 'phone') {
                // 电话号码支持精确匹配
                operator = 'LIKE'
              } else {
                // 普通文本支持模糊查询
                operator = 'LIKE'
              }
              break
            case 'inputNumber':
              // 数字输入框支持精确匹配
              operator = '='
              break
            case 'select':
              // 下拉框和单选框支持精确匹配
              operator = '='
              break
            case 'radio':
              // 下拉框和单选框支持精确匹配
              operator = '='
              break
            case 'userSelectSearch':
              // 用户选择支持精确匹配
              operator = '='
              break
            case 'datePicker':
              if (item.props.type === 'daterange') {
                // 日期选择器支持范围查询
                operator = 'BETWEEN'
                // 如果是范围查询，需要设置value2
                if (value && Array.isArray(value) && value.length === 2) {
                  value2 = value[1]
                  value = value[0]
                }
              } else {
                operator = '='
              }

              break
            default:
              operator = '='
          }
        }

        return {
          fieldName: fieldName,
          operator: operator,
          logicOperator: 'AND',
          value: value,
          value2: value2,
          tableName: item.tableName || lowCode.formDetail?.mainTableName, // 主表
        }
      })
  }

  const result = ref<{ [key: string]: any }>({})
  const customTableLength = ref<number>(0)
  const getCustomData = (mainData: any, customTableFieldNames: string[]) => {
    customTableFieldNames.map((fieldName) => {
      const currentData = mainData[fieldName]
      try {
        // 判断是否是JSON字符串
        if (
          typeof currentData === 'string' &&
          (currentData[0] === '[' || currentData[0] === '{')
        ) {
          const tableData = JSON.parse(currentData)
          console.log(tableData, '---tableData ----------------')
          if (tableData.length > customTableLength.value) {
            customTableLength.value = tableData.length
          }
          if (result.value[fieldName]) {
            result.value[fieldName].push(...tableData)
          } else {
            result.value[fieldName] = tableData
          }
        }
      } catch (e) {
        console.error(e)
        console.log('数据解析失败')
      }
    })

    console.log(result, '---result---')
    return result.value
  }

  // 生成随机id
  const generateId = () =>
    'component_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)

  /**
   * 根据子表数据生成表格行数据
   * 数据结构: { mainData: {...}, subDataList: { tableName: [...] } }
   */
  const generateTableRows = (records: any[]) => {
    const tableRows: any[] = []

    const customTableFieldNames = (
      (lowCode.formDetail?.formConfig?.controlConfigs as any[]) || []
    )
      .filter((item: any) => item.controlType === 'CUSTOM_TABLE')
      .map((i) => i.fieldName)

    result.value = {}
    records.forEach((record: any) => {
      const { mainData, subDataList } = record

      const customTableData = getCustomData(mainData, customTableFieldNames)

      // 获取所有子表数据，找到最大行数
      let maxSubTableRows = 0
      const subTableNames: string[] = []

      Object.keys(customTableData).forEach((tableName) => {
        subTableNames.push(tableName)
        maxSubTableRows = Math.max(maxSubTableRows, customTableLength.value)
        console.log(
          maxSubTableRows,
          '--------------------------maxSubTableRows------------------'
        )
      })

      if (subDataList) {
        Object.keys(subDataList).forEach((tableName) => {
          if (Array.isArray(subDataList[tableName])) {
            subTableNames.push(tableName)
            maxSubTableRows = Math.max(
              maxSubTableRows,
              subDataList[tableName].length
            )

            console.log(
              maxSubTableRows,
              '--------------------------maxSubTableRows 222------------------'
            )
          }
        })
      }

      // 如果没有子表数据，直接添加主表数据
      if (maxSubTableRows === 0) {
        tableRows.push({
          ...mainData,
          mainData,
          subDataList,
          createBy: record.createBy,
          processStatus: record.processStatus,
          processStartTime: record.processStartTime,
          processId: record.processId,
          _rowSpan: 1,
          _isFirstRow: true,
          _originalId: record.id,
          _subTableRowIndex: 0,
        })
      } else {
        // 根据最大子表行数生成行数据
        for (let i = 0; i < maxSubTableRows; i++) {
          const rowData = {
            ...mainData,
            mainData,
            subDataList,
            _rowSpan: i === 0 ? maxSubTableRows : 0, // 第一行显示合并的行数，其他行隐藏
            _isFirstRow: i === 0,
            _originalId: record.id,
            _subTableRowIndex: i,
            createBy: record.createBy,
            processStatus: record.processStatus,
            processStartTime: record.processStartTime,
            processId: record.processId,
            customTableData,
            id: generateId(),
          }

          // 为每个子表添加当前行的数据
          subTableNames.forEach((tableName) => {
            const subTableData = subDataList[tableName]
            if (subTableData && subTableData[i]) {
              // 将子表行数据合并到主行数据中
              Object.assign(rowData, subTableData[i])
            }
          })

          tableRows.push(rowData)
        }
      }
    })

    return tableRows
  }

  const getTableData = async () => {
    if (!lowCode.formDetail?.id) {
      return
    }

    tableLoading.value = true

    const controlConfigs =
      (lowCode.formDetail?.formConfig?.controlConfigs as any[]) || []
    await preloadSelectDictionaryOptions(controlConfigs)

    const advancedConditions = createSearchCondition(searchForm.value)

    const res = await lowCodeAPI.pageFormData(lowCode.formDetail?.id || '', {
      advancedConditions,
      includeSubTables: true,
    })
    if (res.status) {
      // 生成表格行数据
      console.log(res.info.records, 'res.info.records')

      const generatedRows = generateTableRows(res.info.records)
      tableData.value = generatedRows
      console.log(tableData.value, 'tableData.value -----------')
    }
    tableLoading.value = false
  }

  watch([() => lowCode.formDetail?.id], () => {
    getTableData()
  })

  onMounted(() => {
    getTableData()
    eventbus.$on('refreshTableData', () => {
      getTableData()
    })
    eventbus.$on('searchLowCode', (data: any) => {
      searchForm.value = data
      getTableData()
    })
    eventbus.$on('advancedConditions', (data: any) => {
      advancedConditions.value = data
      getTableData()
    })
  })

  onBeforeUnmount(() => {
    eventbus.$off('refreshTableData')
    eventbus.$off('advancedConditions')
    eventbus.$off('searchLowCode')
  })

  const handleEdit = (row: any) => {
    // 使用原始ID进行编辑
    const editRow = { ...row, id: row._originalId || row.id }
    eventbus.$emit('editForm', editRow)
  }

  const handleDelete = (row: any) => {
    ElMessageBox.confirm(`确定删除吗`, `提示`, {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      buttonSize: 'small',
      type: 'error',
    }).then(async () => {
      // 使用原始ID进行删除
      const deleteId = row._originalId || row.id
      const res = await lowCodeAPI.deleteFormData(
        lowCode.formDetail?.id || '',
        deleteId
      )
      if (res.status) {
        ElMessage.success('删除成功')
        getTableData()
      }
    })
  }

  const getApproval = async (row: any, fun: (data: any) => void) => {}

  return {
    createTable,
    getTableData,
    tableData,
    handleEdit,
    handleDelete,
    tableLoading,
    searchForm,
    advancedConditions,
    getApproval,
  }
}
