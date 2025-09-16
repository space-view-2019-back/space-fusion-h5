import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { watch } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import lowCodeAPI from '../../../api/low-code'
import { getUserSelectList } from '../../../api/sat-basic/UserModel'
import { useLowCode } from '../../../store/modules/lowCode'
import eventbus from '../../../utils/eventbus'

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

  const getTableData = async () => {
    if (!lowCode.formDetail?.id) {
      return
    }

    tableLoading.value = true
    console.log(searchForm.value, 'searchForm.value')

    const res = await lowCodeAPI.pageFormData(lowCode.formDetail?.id || '', {
      queryConditions: searchForm.value,
      // sortFields: Object.keys(searchForm.value).map((key) => {
      //   const obj: { [key: string]: any } = {}
      //   obj[key] = searchForm.value[key]
      //   return obj
      // }),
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
  })

  onBeforeUnmount(() => {
    eventbus.$off('refreshTableData')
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
  }
}
