import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { watch } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import lowCodeAPI from '../../../api/low-code'
import { processJson } from '../../../api/low-code/types'
import { getUserSelectList } from '../../../api/sat-basic/UserModel'
import { useLowCode } from '../../../store/modules/lowCode'
import eventbus from '../../../utils/eventbus'
import { showSearchType } from '../config'

export const useSearch = () => {
  const lowCode = useLowCode()

  const createFilterBar = computed(() => {
    const controlConfigs =
      lowCode.formDetail?.formConfig.controlConfigs.filter(
        (item: any) => item.visible
      ) || []

    // 子表格控件

    let subTableControl: any[] = []

    // ----------------------------------------------  暂不适用 ----------------------------------------------------
    // const subTable = lowCode.formDetail?.formConfig.controlConfigs.filter(
    //   (item: any) => item.controlType === 'TABLE'
    // )
    // if (subTable?.length) {
    //   subTableControl = subTable
    //     .map((item: any) => {
    //       return item.tableConfig.controls.filter((j: any) => {
    //         if (j.visible) {
    //           j.tableName = item.tableConfig.tableName
    //           return true
    //         }
    //       })
    //     })
    //     .flat()
    // }

    return [...controlConfigs, ...subTableControl].map((item: any) => {
      return {
        formType: item.controlConfig.type,
        tableName: item.tableName,
        ...item.controlConfig,
        field: item.fieldName || item.controlConfig.field,
      }
    })
  })

  watch(
    [() => createFilterBar.value],
    () => {
      if (lowCode?.setSearchConfig) {
        lowCode.setSearchConfig(createFilterBar.value)
      }
    },
    {
      deep: true,
      immediate: true,
    }
  )

  return {
    createFilterBar,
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
        columnConfig.formatter = ({ cellValue }: any) => {
          if (!cellValue) return '-'
          if (typeof cellValue == 'string') {
            return new Date(cellValue).toLocaleDateString('zh-CN')
          }

          if (Array.isArray(cellValue)) {
            return cellValue
              .map((item: any) => {
                return new Date(item).toLocaleDateString('zh-CN')
              })
              .join(' - ')
          }

          return '-'
        }
        break
      case 'DATE_RANGE':
      case 'daterange':
        columnConfig.minWidth = 200
        columnConfig.formatter = ({ cellValue }: any) => {
          if (!cellValue) return ''
          try {
            const range = JSON.parse(cellValue)
            if (Array.isArray(range) && range.length === 2) {
              return `${new Date(range[0]).toLocaleDateString('zh-CN')} - ${new Date(range[1]).toLocaleDateString('zh-CN')}`
            }
          } catch (e) {
            return cellValue
          }
          return cellValue
        }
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
        // 如果有选项配置，显示选项标签而不是值
        if (
          controlConfig?.props?.options &&
          Array.isArray(controlConfig.props.options)
        ) {
          columnConfig.formatter = ({ cellValue }: any) => {
            if (!cellValue) return '-'

            const option = controlConfig.props.options.find(
              (opt: any) => opt.value === cellValue
            )
            return option ? option.label : cellValue
          }
        }
        break
      case 'CHECKBOX':

      case 'checkbox':
        columnConfig.minWidth = 150
        columnConfig.formatter = ({ cellValue }: any) => {
          console.log(cellValue, 'cellValue')
          if (!cellValue) return ''
          try {
            const values = Array.isArray(cellValue)
              ? cellValue
              : JSON.parse(cellValue)

            const options = controlConfig.options || controlConfig.props.options

            if (options && Array.isArray(options)) {
              return values
                .map((val: any) => {
                  const option = options.find((opt: any) => opt.value === val)
                  return option ? option.label : val
                })
                .join(', ')
            }
            return Array.isArray(values) ? values.join(', ') : cellValue
          } catch (e) {
            return cellValue
          }
        }
        break
      case 'CONTACT_PERSON':
      case 'RESPONSIBLE_PERSON':
      case 'userSelectSearch':
        columnConfig.minWidth = 120
        // 使用用户昵称映射显示
        columnConfig.formatter = ({ cellValue }: any) => {
          if (!cellValue) return ''
          return lowCode.userNicknameMap[cellValue] || cellValue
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
          try {
            const files = JSON.parse(cellValue)
            return Array.isArray(files) ? `${files.length}个文件` : '1个文件'
          } catch (e) {
            return '1个文件'
          }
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

  // 计算主表字段的合并单元格
  const calculateMergeCells = () => {
    const merges: any[] = []
    const data = tableData.value

    console.log(data, 'calculateMergeCells data')

    if (data.length === 0) return merges

    // 获取主表字段
    const mainTableFields =
      lowCode.formDetail?.formConfig.controlConfigs.filter(
        (item: any) => item.visible && item.controlType !== 'TABLE'
      ) || []

    // 选择第一个主表字段作为合并基准
    const mergeField = mainTableFields[0]
    if (!mergeField) return merges

    const fieldName =
      mergeField.controlConfig?.fieldName ||
      mergeField.controlConfig?.field ||
      mergeField.fieldName
    if (!fieldName) return merges

    let currentValue = data[0]?.[fieldName]
    let startRow = 0

    for (let i = 1; i <= data.length; i++) {
      const nextValue = data[i]?.[fieldName]

      // 如果值不同或者是最后一行，进行合并
      if (i === data.length || nextValue !== currentValue) {
        const rowCount = i - startRow
        if (rowCount > 1) {
          // 为所有主表字段添加合并配置
          mainTableFields.forEach((field: any, fieldIndex: number) => {
            const fName =
              field.controlConfig?.fieldName ||
              field.controlConfig?.field ||
              field.fieldName
            if (fName) {
              merges.push({
                row: startRow,
                col: fieldIndex,
                rowspan: rowCount,
                colspan: 1,
              })
            }
          })

          // 计算固定附加列（审批状态、发起人、操作）的索引位置
          const subTableConfigs =
            lowCode.formDetail?.formConfig.controlConfigs?.filter(
              (item: any) => item.controlType === 'TABLE'
            ) || []

          let subTableColumnCount = 0
          subTableConfigs.forEach((table: any) => {
            const visibleControls =
              table.tableConfig.controls?.filter((item: any) => item.visible) ||
              []
            subTableColumnCount += visibleControls.length
          })

          const baseIndex = mainTableFields.length + subTableColumnCount
          const processStatusColumnIndex = baseIndex + 0
          const createByColumnIndex = baseIndex + 1
          const operationColumnIndex = baseIndex + 2

          // 为审批状态、发起人、操作列添加合并配置
          merges.push({
            row: startRow,
            col: processStatusColumnIndex,
            rowspan: rowCount,
            colspan: 1,
          })

          merges.push({
            row: startRow,
            col: createByColumnIndex,
            rowspan: rowCount,
            colspan: 1,
          })
        }

        if (i < data.length) {
          currentValue = nextValue
          startRow = i
        }
      }
    }

    console.log(merges, 'merges')

    return merges
  }

  const createTable = computed(() => {
    const controlConfigs =
      lowCode.formDetail?.formConfig.controlConfigs?.filter(
        (item: any) => item.visible
      ) || []

    // 获取子表配置
    const subTableConfigs =
      lowCode.formDetail?.formConfig.controlConfigs?.filter(
        (item: any) => item.controlType == 'TABLE'
      ) || []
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

    // 分离主表字段和子表字段
    const mainTableFields = controlConfigs
    const subTableFields = subTableControls

    // 处理主表字段
    const mainTableColumns = mainTableFields.map((item: any) => {
      const controlConfig = item.controlConfig || item
      const fieldName =
        controlConfig.fieldName || controlConfig.field || item.fieldName
      const label = controlConfig.label
      const controlType = controlConfig.type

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
          const controlConfig = item.controlConfig || item
          const fieldName =
            controlConfig.fieldName || controlConfig.field || item.fieldName
          const label = controlConfig.label
          const controlType = controlConfig.type

          // 基础列配置
          const columnConfig: any = {
            field: fieldName,
            title: label,
            minWidth: 120,
            align: 'center' as const,
            showOverflow: true,
            params: {
              isSubTable: true,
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

    // 合并所有列并添加操作列
    const columns = [...mainTableColumns, ...subTableColumns].concat([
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
        field: 'operate',
        title: '操作',
        width: 260,
        align: 'center' as const,
        fixed: 'right',
        showOverflow: true,
        slots: { default: 'operate' },
      },
    ])

    console.log(columns, 'columns')

    // 返回完整的表格配置
    return {
      columns,
      // 基础表格配置
      border: 'none',
      stripe: true,
      align: 'center' as const,
      showOverflow: true,
      mergeCells: calculateMergeCells(),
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

    console.log(searchValues, 'searchValues')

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

  /**
   * 根据子表数据生成表格行数据
   * 数据结构: { mainData: {...}, subDataList: { tableName: [...] } }
   */
  const generateTableRows = (records: any[]) => {
    const tableRows: any[] = []

    records.forEach((record: any) => {
      const { mainData, subDataList } = record

      // 获取所有子表数据，找到最大行数
      let maxSubTableRows = 0
      const subTableNames: string[] = []

      if (subDataList) {
        Object.keys(subDataList).forEach((tableName) => {
          if (Array.isArray(subDataList[tableName])) {
            subTableNames.push(tableName)
            maxSubTableRows = Math.max(
              maxSubTableRows,
              subDataList[tableName].length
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

    const advancedConditions = createSearchCondition(searchForm.value)

    const res = await lowCodeAPI.pageFormData(lowCode.formDetail?.id || '', {
      advancedConditions,
      includeSubTables: true,
    })
    if (res.status) {
      // 生成表格行数据
      console.log(res.info.records, 'res.info.records')

      const generatedRows = generateTableRows(res.info.records)
      console.log(generatedRows, 'generatedRows')
      tableData.value = generatedRows
    }
    tableLoading.value = false
  }

  /**
   * 获取用户下拉列表
   */
  const userSelectList = async () => {
    if (lowCode.userSelect?.length) {
      return
    }

    tableLoading.value = true
    getUserSelectList().then((res) => {
      if (res.status) {
        lowCode.setUserSelect(res.info)
      }
      tableLoading.value = false
    })
  }

  watch([() => lowCode.formDetail?.id], () => {
    getTableData()
  })

  onMounted(() => {
    getTableData()
    userSelectList()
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
    console.log(row, 'row')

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

/**
 * 节点属性（显式结构化）
 *
 * DingTalkProcessNodeSubmitPropertiesDTO
 */
export interface DingTalkProcessNodeSubmitPropertiesDTO {
  /**
   * 审批方式与类型
   */
  actType?: ActType
  /**
   * MANUAL/AUTO_AGREE/AUTO_REFUSE
   */
  approvalType?: ApprovalType
  /**
   * 审批人/角色配置
   */
  commonApprover?: CommonApprover
  /**
   * 当 commonApprover = ROLE 时使用
   */
  roleList?: string[]
  /**
   * 当 commonApprover = SPECIFIED_MEMBER 时使用
   */
  userList?: string[]
  [property: string]: any
}

/**
 * 审批方式与类型
 */
export enum ActType {
  And = 'AND',
  Default = 'DEFAULT',
  Or = 'OR',
}

/**
 * MANUAL/AUTO_AGREE/AUTO_REFUSE
 */
export enum ApprovalType {
  AutoAgree = 'AUTO_AGREE',
  AutoRefuse = 'AUTO_REFUSE',
  Manual = 'MANUAL',
}

/**
 * 审批人/角色配置
 */
export enum CommonApprover {
  Role = 'ROLE',
  Self = 'SELF',
  SpecifiedMember = 'SPECIFIED_MEMBER',
}

/**
 * 基础信息
 */
export enum Type {
  Start = 'START', // 开始节点
  Approver = 'APPROVER', // 审批节点
  Audit = 'AUDIT', // 办理节点
  Condition = 'CONDITION', // 条件节点
  Notifier = 'NOTIFIER', // 抄送节点
  Route = 'ROUTE', // 路由节点
}

/**
 * 钉钉流程节点配置（启动审批流程时使用）
 * 用于指定审批流程的节点配置，包括审批人、条件等
 * 当提供此配置时，系统会根据配置启动对应的审批流程
 *
 * DingTalkProcessNodeSubmitDTO
 *
 * 子节点（提交不传条件分支，条件在流程配置阶段已固定）
 */
export interface DingTalkProcessNodeSubmitDTO {
  /**
   * 子节点（提交不传条件分支，条件在流程配置阶段已固定）
   */
  name?: string
  nodeId?: string
  prevId?: string
  /**
   * 节点属性（显式结构化）
   */
  properties?: DingTalkProcessNodeSubmitPropertiesDTO
  /**
   * 基础信息
   */
  type?: Type
  [property: string]: any
}

export const processToData = (data: processJson, type?: 'permission') => {
  let result: DingTalkProcessNodeSubmitDTO[] = []
  const deepData = (_data: processJson) => {
    // @ts-ignore
    if (_data.routeNode) {
      // @ts-ignore
      result.push({ ..._data.route })
      // @ts-ignore
      result.push({ ..._data.routeNode })
    }

    const data: any = {
      name: _data.name,
      nodeId: _data.nodeId,
      type: _data.type as Type,
      prevId: _data.prevId,
      properties: {
        ..._data.properties,
        userList: _data.userItem
          ? _data.userItem.map((item: any) => item.value)
          : [],
      },
    }

    if (type === 'permission') {
      data.formEditPermPropertiesList = _data.formEditPermPropertiesList
    }

    // @ts-ignore
    if (_data.condition) {
      // @ts-ignore
      data.condition = _data.condition
    }

    result.push(data)

    if (_data.childNode) {
      deepData(_data.childNode)
    }
  }

  const newData: any = {
    name: data.name,
    nodeId: data.nodeId,
    type: data.type as Type,
    properties: {
      userList: data.userItem.map((item: any) => item.value),
    },
  }

  if (type === 'permission') {
    newData.formEditPermPropertiesList = data.formEditPermPropertiesList
  }

  result.push(newData)

  // @ts-ignore
  if (data && data.routeNode) {
    // @ts-ignore
    result.push({ ...data.route })
    // @ts-ignore
    result.push({ ...data.routeNode })
  }

  if (data.childNode) {
    deepData(data.childNode)
  }

  return result
}

export const parseBlankTemplate = (template: string) => {
  interface BlankInfo {
    index: number
    position: number
    placeholder: string
  }

  const blankRegex = /\##{blank}##/g
  const blanks: BlankInfo[] = []
  const errors: string[] = []
  let match

  while ((match = blankRegex.exec(template)) !== null) {
    blanks.push({
      index: parseInt(match[1]),
      position: match.index,
      placeholder: match[0],
    })
  }

  if (blanks.length === 0) {
    errors.push('模板中没有找到填空位置，请使用 ##{blank}## 标记')
  }

  // 检查编号连续性
  // const indices = blanks.map((b) => b.index).sort((a, b) => a - b)
  // for (let i = 0; i < indices.length; i++) {
  //   if (indices[i] !== i + 1) {
  //     errors.push(`填空编号不连续，期望 ${i + 1}，实际 ${indices[i]}`)
  //     break
  //   }
  // }

  // // 检查重复
  // const uniqueIndices = new Set(indices)
  // if (uniqueIndices.size !== indices.length) {
  //   errors.push('存在重复的填空编号')
  // }

  return {
    isValid: errors.length === 0,
    blanks: blanks.sort((a, b) => a.index - b.index),
    errors,
  }
}

// 传统复制方法
export const fallbackCopyText = (text: string) => {
  const textArea = document.createElement('textarea')
  textArea.value = text
  textArea.style.cssText = 'position:fixed;left:-9999px;opacity:0;'
  document.body.appendChild(textArea)
  textArea.select()

  try {
    const successful = document.execCommand('copy')
    document.body.removeChild(textArea)
    if (successful) {
      ElMessage.success('复制成功')
    } else {
      ElMessage.error('复制失败，请手动复制')
    }
  } catch (err) {
    document.body.removeChild(textArea)
    ElMessage.error('复制失败，请手动复制')
  }
}
