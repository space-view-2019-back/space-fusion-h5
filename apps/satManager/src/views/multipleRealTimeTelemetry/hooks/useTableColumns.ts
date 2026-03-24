import FlashText from '@satManager/components/FlashText.vue'

import { computed, h } from 'vue'

import { TableV2FixedDir } from 'element-plus'

import { multipleRealTimeTelemetryStore } from '@/store/modules/multipleRealTimeTelemetry'

/**
 * 表格列配置 Hook
 */
export const useTableColumns = (options: {
  columnWidths: any
  createResizableHeader: any
  checkedSatelliteList: any
  satelliteToPackId: any
  MSGMap: any
  dataMap: any
  isCustomParam: boolean
}) => {
  const AITStore = multipleRealTimeTelemetryStore()

  const columns = computed(() => {
    const columns = []

    // 显式读取闪烁配置，建立响应式依赖
    const flashEnabled = AITStore.flashEnabled
    const flashDuration = AITStore.flashDuration // 毫秒

    // 显式读取 customParamDataList，建立响应式依赖
    // 这样当 store 中的数据更新时，会触发 columns 重新计算
    const _customParamDataList = AITStore.customParamDataList

    // 序号列
    columns.push({
      key: 'column-n-1',
      width: options.columnWidths.value['column-n-1'],
      title: '序号',
      class: 'param-name-column',
      fixed: TableV2FixedDir.LEFT,
      headerCellRenderer: options.createResizableHeader('序号', 'column-n-1'),
      cellRenderer: ({ rowIndex }: { rowIndex: number }) => {
        const text = `${rowIndex + 1}`
        return h('span', { title: text }, text)
      },
      align: 'center',
    })

    // 参数代号列
    columns.push({
      key: 'code',
      width: options.columnWidths.value['code'],
      title: '参数代号',
      class: 'param-name-column',
      dataKey: 'code',
      fixed: TableV2FixedDir.LEFT,
      headerCellRenderer: options.createResizableHeader('参数代号', 'code'),
      cellRenderer: ({ rowData }: { rowData: any }) => {
        const text = rowData.pc || '-'
        return h('span', { title: text }, text)
      },
      align: 'center',
    })

    // 参数名列
    columns.push({
      key: 'name',
      width: options.columnWidths.value['name'],
      title: '参数名',
      dataKey: 'name',
      class: 'param-name-column',
      align: 'center',
      fixed: TableV2FixedDir.LEFT,
      headerCellRenderer: options.createResizableHeader('参数名', 'name'),
      cellRenderer: ({ rowData }: { rowData: any }) => {
        const text = rowData.pn || '-'
        return h('span', { title: text }, text)
      },
    })

    // 卫星列
    options.checkedSatelliteList.value.forEach((item: any) => {
      const columnKey = `satelliteId_${item.id}`

      // 辅助函数：获取卫星包ID对应的MSG数据
      const getSatelliteMsg = () => {
        const packId = options.satelliteToPackId.value[item.id]
        return options.MSGMap.value[packId]
      }

      // 辅助函数：格式化参数值
      const formatValue = (data: any) => {
        if (!data || data == 'undefined' || !data.paramValue) return '-'
        return data.rawValue
          ? `${data.paramValue} (${data.rawValue})`
          : `${data.paramValue}`
      }

      columns.push({
        key: columnKey,
        width: options.columnWidths.value[columnKey] || 160,
        title: item.cnName,
        dataKey: columnKey,
        class: options.isCustomParam ? '' : 'param-name-column',
        align: 'center',
        headerCellRenderer: options.createResizableHeader(
          () => {
            const msg = getSatelliteMsg()
            const time = msg?.obj?.satelliteTime || '-'
            const timeNode =
              time === '-'
                ? h('div', { class: 'satellite-time' }, time)
                : h(FlashText, {
                    value: time,
                    title: time,
                    class: 'satellite-time',
                    duration: flashDuration,
                    enabled: flashEnabled,
                  })

            return h('div', { class: 'satellite-header-wrapper' }, [
              h('div', { class: 'satellite-name' }, item.cnName),
              timeNode,
            ])
          },
          columnKey,
          true
        ),
        cellRenderer: ({ rowData }: { rowData: any }) => {
          const key = rowData.paramIdMap[item.id]

          // 自定义参数模式
          if (options.isCustomParam) {
            const customData = _customParamDataList[key] || {}
            const value = formatValue(customData)
            const time = customData?.satelliteTime || '-'
            const valueNode =
              value === '-'
                ? h('div', { title: value, class: 'satellite-value' }, value)
                : h(FlashText, {
                    value,
                    title: value,
                    class: 'satellite-value',
                    duration: flashDuration,
                    enabled: flashEnabled,
                  })

            const timeNode =
              time === '-'
                ? h('div', { class: 'satellite-time' }, time)
                : h(FlashText, {
                    value: time,
                    title: time,
                    class: 'satellite-time',
                    duration: flashDuration,
                    enabled: flashEnabled,
                  })

            return h('div', { class: 'satellite-header-wrapper' }, [
              valueNode,
              timeNode,
            ])
          }

          // 普通模式
          const msg = getSatelliteMsg()
          const data = msg?.dataMap?.[key]
          const value = formatValue(data)

          if (value === '-') return h('div', { title: value }, value)
          return h(FlashText, {
            value,
            title: value,
            duration: flashDuration,
            enabled: flashEnabled,
          })
        },
      })
    })

    return columns
  })

  return {
    columns,
  }
}
