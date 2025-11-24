import { ref } from "vue"
import { useLowCode } from "../../../store/modules/lowCode"
import { formatCellValue, formatProcessStatus } from "../utils/formatCellValue"

export const useTableExport = () => {
  const lowCode = useLowCode()
  const exportData = ref<any[]>([])

  /**
   * 处理导出数据，将所有字段按照表格显示的格式化规则进行转换
   * @param data 原始表格数据
   */
  const setExportData = (data: any[]) => {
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

    // 创建字段到配置的映射
    const fieldConfigMap = new Map<string, { controlType: string; controlConfig: any }>()

    // 处理主表字段
    controlConfigs.forEach((item: any) => {
      if (item.controlType === 'TABLE' || item.controlType === 'CUSTOM_TABLE') {
        // 跳过子表和自定义表格，这些不需要处理
        return
      }

      const fieldName = item.controlConfig?.fieldName || item.controlConfig?.field || item.fieldName
      if (fieldName) {
        fieldConfigMap.set(fieldName, {
          controlType: item.controlConfig?.type || item.controlType,
          controlConfig: item.controlConfig || item
        })
      }
    })

    // 格式化数据
    const formattedData = data.map((row: any) => {
      const formattedRow: any = { ...row }

      // 遍历每个字段进行格式化
      Object.keys(row).forEach((field: string) => {
        const config = fieldConfigMap.get(field)
        if (config) {
          formattedRow[field] = formatCellValue(
            row[field],
            config.controlType,
            config.controlConfig
          )
        }
      })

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
