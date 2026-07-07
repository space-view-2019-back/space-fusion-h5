import { ref } from 'vue'

import { useLowCode } from '../../../store/modules/lowCode'
import {
  formatCellValue,
  formatProcessStatus,
  getSelectUseDictionary,
  loadDictionaryOptions,
  preloadSelectDictionaryOptions,
  resolveCustomTableControls,
} from '../utils/formatCellValue'

export const useTableExport = () => {
  const lowCode = useLowCode()
  const exportData = ref<any[]>([])

  /**
   * 处理导出数据，将所有字段按照表格显示的格式化规则进行转换
   * @param data 原始表格数据
   */
  const setExportData = async (data: any[]) => {
    if (!data || data.length === 0) {
      exportData.value = []
      return
    }

    // 获取表单配置
    const formConfig = lowCode.formDetail?.formConfig
    if (!formConfig) {
      exportData.value = data
      return
    }

    // 获取所有控件配置（包括主表和子表）
    const controlConfigs = Array.isArray(formConfig.controlConfigs)
      ? formConfig.controlConfigs
      : []

    await preloadSelectDictionaryOptions(controlConfigs)

    // 创建字段到配置的映射
    const fieldConfigMap = new Map<
      string,
      { controlType: string; controlConfig: any }
    >()

    const backendTypeMap: Record<string, string> = {
      CHECKBOX: 'checkbox',
      DATE: 'datePicker',
      DATE_RANGE: 'daterange',
      DEPARTMENT: 'select',
      CONTACT_PERSON: 'userSelectSearch',
      CONTACT_PERSON_MULTI: 'userSelectSearch',
      RESPONSIBLE_PERSON: 'userSelectSearch',
    }

    const addFieldConfig = (
      fieldName: string,
      item: any,
      controlConfig: any
    ) => {
      if (!fieldName) return
      const controlType =
        controlConfig.type ||
        (item.controlType === 'RADIO' && controlConfig.type === 'select'
          ? 'select'
          : backendTypeMap[item.controlType]) ||
        item.controlType

      fieldConfigMap.set(fieldName, {
        controlType,
        controlConfig,
      })
    }

    // 处理主表字段
    controlConfigs.forEach((item: any) => {
      if (item.controlType === 'TABLE' || item.controlType === 'CUSTOM_TABLE') {
        return
      }

      const fieldName =
        item.controlConfig?.fieldName ||
        item.controlConfig?.field ||
        item.fieldName
      const base = item.controlConfig || item
      const controlConfig = {
        ...base,
        useDictionary: base.useDictionary || item.useDictionary,
        options: item.options || base.options || base.props?.options,
        props: {
          ...(base.props || {}),
          options: base.props?.options || item.options || base.options,
        },
      }

      addFieldConfig(fieldName, item, controlConfig)
    })

    // 处理模板表字段
    controlConfigs
      .filter((item: any) => item.controlType === 'CUSTOM_TABLE')
      .forEach((table: any) => {
        const controls = resolveCustomTableControls(table)
        controls.forEach((control: any) => {
          const base = control.controlConfig || control
          const fieldName = control.fieldName || base.fieldName || base.field
          const controlConfig = {
            ...base,
            useDictionary: control.useDictionary || base.useDictionary,
            options: control.options || base.options || base.props?.options,
            props: {
              ...(base.props || {}),
              options: base.props?.options || control.options || base.options,
            },
          }
          addFieldConfig(fieldName, control, controlConfig)
        })
      })

    // 格式化数据
    const formattedData = data.map((row: any) => {
      const formattedRow: any = { ...row }

      // 遍历每个字段进行格式化
      Object.keys(row).forEach((field: string) => {
        const config = fieldConfigMap.get(field)
        if (config) {
          const useDictionary = getSelectUseDictionary(config.controlConfig)
          if (useDictionary) {
            loadDictionaryOptions(useDictionary)
          }

          formattedRow[field] = formatCellValue(
            row[field],
            config.controlType,
            config.controlConfig
          )
        }
      })

      // 模板表列：从 customTableData 格式化
      if (row.customTableData) {
        Object.keys(row.customTableData).forEach((tableName) => {
          const tableRows = row.customTableData[tableName]
          if (!Array.isArray(tableRows)) return

          tableRows.forEach((tableRow: any) => {
            Object.keys(tableRow).forEach((field) => {
              const config = fieldConfigMap.get(field)
              if (!config) return
              tableRow[field] = formatCellValue(
                tableRow[field],
                config.controlType,
                config.controlConfig
              )
            })
          })
        })
      }

      // 处理特殊的系统字段
      // 创建人
      if (formattedRow.createBy && lowCode.userNicknameMap[formattedRow.createBy]) {
        formattedRow.createBy = lowCode.userNicknameMap[formattedRow.createBy]
      }

      // 审批状态
      if (formattedRow.processStatus) {
        formattedRow.processStatus = formatProcessStatus(formattedRow.processStatus)
      }

      // 发起时间保持原值（已经是格式化的字符串）
      // processStartTime 不需要额外处理

      return formattedRow
    })

    exportData.value = formattedData
  }

  return {
    setExportData,
    exportData,
  }
}
