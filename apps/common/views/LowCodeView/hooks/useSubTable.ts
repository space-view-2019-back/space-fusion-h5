import { cloneDeep } from 'lodash-es'

import { ref } from 'vue'

/**
 * 子表格管理 Hook
 * 负责子表格数据的初始化和管理
 */
export function useSubTable(form: any, formList: any) {
  const subDataList = ref<any>({})
  const subTableData = ref<any>({})
  const defaultTableMergeCellsMap = ref<any>({})

  /**
   * 初始化子表格数据
   */
  const initSubDataList = () => {
    setTimeout(() => {
      formList.value
        .filter((item: any) => item.controlType == 'CUSTOM_TABLE')
        .forEach((item: any) => {
          if (item.controlType == 'CUSTOM_TABLE') {
            // 强制使用 fieldName
            item.tableConfig.tableName = item.fieldName
            if (!form.value.id) {
              let propsData = item.controlConfig.props
              if (item.props.defaultTableData) {
                propsData = item.props
              }

              subDataList.value[item.tableConfig.tableName] =
                propsData.defaultTableData || []

              defaultTableMergeCellsMap.value =
                propsData.defaultTableMergeCells || []
              return
            }

            if (form.value[item.tableConfig.tableName]) {
              const tableDataJson = form.value[item.tableConfig.tableName]

              // 判断是否是JSON字符串
              if (
                typeof tableDataJson === 'string' &&
                (tableDataJson[0] === '[' || tableDataJson[0] === '{')
              ) {
                const tableData = JSON.parse(tableDataJson)
                subDataList.value[item.tableConfig.tableName] = tableData
              }
            }

            defaultTableMergeCellsMap.value =
              item.props.defaultTableMergeCells || []
          }

          if (item.controlType == 'TABLE') {
            if (!item.controlConfig.controlConfig) {
              subDataList.value[item.tableConfig.tableName] =
                item.controlConfig.props.defaultTableData || []
              return
            }

            if (!form.value.id) {
              subDataList.value[item.tableConfig.tableName] =
                item.controlConfig.controlConfig.props.defaultTableData || []
            } else {
              subDataList.value[item.tableConfig.tableName] = cloneDeep(
                subDataList.value[item.tableConfig.tableName]
              )
            }

            defaultTableMergeCellsMap.value =
              item.controlConfig.controlConfig.props.defaultTableMergeCells ||
              []
          }
        })
    }, 300)
  }

  // 锁定子表格数据变更
  let isResetting = false

  /**
   * 处理表格数据变更
   */
  const handleChangeTableData = (data: any) => {
    if (isResetting) return
    subTableData.value[data.tableName] = data.tableData
  }

  /**
   * 重置子表格数据
   */
  const resetSubTableData = () => {
    isResetting = true
    subTableData.value = {}
    subDataList.value = {}
    setTimeout(() => {
      isResetting = false
    }, 0)
  }

  /**
   * 加载编辑数据
   */
  const loadSubTableData = (data: any) => {
    subDataList.value = cloneDeep(data)
  }

  return {
    subDataList,
    subTableData,
    defaultTableMergeCellsMap,
    initSubDataList,
    handleChangeTableData,
    resetSubTableData,
    loadSubTableData,
  }
}
