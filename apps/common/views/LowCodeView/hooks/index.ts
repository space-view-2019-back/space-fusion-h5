import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { watch } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import lowCodeAPI from '../../../api/low-code'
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

    return controlConfigs.map((item: any) => {
      return {
        formType: item.controlConfig.type,
        ...item.controlConfig,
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

  /**
   * 获取用户下拉列表
   */
  const userSelectList = async () => {
    if (lowCode.userSelect?.length) {
      return
    }

    getUserSelectList().then((res) => {
      if (res.status) {
        lowCode.setUserSelect(res.info)
      }
    })
  }

  let timer: any
  watch(
    [() => createFilterBar.value],
    () => {
      if (
        createFilterBar.value.some(
          (item: any) => item.formType === 'userSelectSearch'
        )
      ) {
        clearTimeout(timer)
        // 如果有用户下拉框，则获取用户公司人员列表
        userSelectList()
      }
    },
    {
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

  const createTable = computed(() => {
    const controlConfigs =
      lowCode.formDetail?.formConfig.controlConfigs.filter(
        (item: any) => item.visible
      ) || []

    // 生成表格列配置
    const columns = controlConfigs
      .map((item: any) => {
        const controlConfig = item.controlConfig || item
        const fieldName = controlConfig.fieldName || controlConfig.field
        const label = controlConfig.label
        const controlType = controlConfig.controlType || controlConfig.type

        // 基础列配置
        const columnConfig: any = {
          field: fieldName,
          title: label,
          minWidth: 120,
          align: 'center' as const,
          showOverflow: true,
        }

        // 根据控件类型设置特定的列配置
        switch (controlType) {
          case 'SINGLE_TEXT':
          case 'input':
            columnConfig.minWidth = 160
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
              if (!cellValue) return ''
              return new Date(cellValue).toLocaleDateString('zh-CN')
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
            if (controlConfig.options && Array.isArray(controlConfig.options)) {
              columnConfig.formatter = ({ cellValue }: any) => {
                if (!cellValue) return ''
                const option = controlConfig.options.find(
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
              if (!cellValue) return ''
              try {
                const values = Array.isArray(cellValue)
                  ? cellValue
                  : JSON.parse(cellValue)
                if (
                  controlConfig.options &&
                  Array.isArray(controlConfig.options)
                ) {
                  return values
                    .map((val: any) => {
                      const option = controlConfig.options.find(
                        (opt: any) => opt.value === val
                      )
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
                return Array.isArray(files)
                  ? `${files.length}个文件`
                  : '1个文件'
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

        return columnConfig
        // 操作列
      })
      .concat([
        {
          field: 'operate',
          title: '操作',
          minWidth: 120,
          align: 'center' as const,
          showOverflow: true,
          slots: { default: 'operate' },
        },
      ])

    // 返回完整的表格配置
    return {
      columns,
      // 基础表格配置
      border: 'none',
      stripe: true,
      align: 'center' as const,
      showOverflow: true,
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
          tableName: lowCode.formDetail?.mainTableName, // 主表
        }
      })
  }

  const getTableData = async () => {
    if (!lowCode.formDetail?.id) {
      return
    }

    tableLoading.value = true

    const advancedConditions = createSearchCondition(searchForm.value)
    console.log(advancedConditions, 'advancedConditions')

    const res = await lowCodeAPI.pageFormData(lowCode.formDetail?.id || '', {
      advancedConditions,
    })
    if (res.status) {
      tableData.value = res.info.records.map((item: any) => {
        return {
          ...item,
          ...item.mainData,
        }
      })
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
    eventbus.$emit('editForm', row)
  }

  const handleDelete = (row: any) => {
    ElMessageBox.confirm(`确定删除吗`, `提示`, {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      buttonSize: 'small',
      type: 'error',
    }).then(async () => {
      const res = await lowCodeAPI.deleteFormData(
        lowCode.formDetail?.id || '',
        row.id
      )
      if (res.status) {
        ElMessage.success('删除成功')
        getTableData()
      }
    })
  }

  return {
    createTable,
    getTableData,
    tableData,
    handleEdit,
    handleDelete,
    tableLoading,
    searchForm,
    advancedConditions,
  }
}
