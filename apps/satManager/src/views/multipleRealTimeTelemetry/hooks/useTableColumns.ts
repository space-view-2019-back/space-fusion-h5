import { computed, h } from 'vue'

import { TableV2FixedDir } from 'element-plus'

import { multipleRealTimeTelemetryStore } from '@/store/modules/multipleRealTimeTelemetry'

import FlashText from '../../telemetry/realTimeTelemetry/components/FlashText.vue'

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
      // let width = options.columnWidths.value[columnKey] || 160
      // if (Object.keys(options.customParamDataList).length) {
      //   width = 240
      // }
      columns.push({
        key: columnKey,
        width: options.columnWidths.value[columnKey] || 160,
        title: item.cnName,
        dataKey: columnKey,
        class: options.isCustomParam ? '' : 'param-name-column',
        align: 'center',
        // 自定义表头：上面显示卫星名称，下面显示时间，支持列宽调整
        headerCellRenderer: options.createResizableHeader(
          () => {
            // 获取当前时间，格式化为 YYYY-MM-DD HH:mm:ss
            let time = '-'

            try {
              if (
                options.MSGMap.value[options.satelliteToPackId.value[item.id]]
              ) {
                time =
                  options.MSGMap.value[options.satelliteToPackId.value[item.id]]
                    .obj.satelliteTime
              }
            } catch (error) {
              console.log(error)
            }
            return h(
              'div',
              {
                class: 'satellite-header-wrapper',
              },
              [
                h('div', { class: 'satellite-name' }, item.cnName),
                h('div', { class: 'satellite-time' }, time),
              ]
            )
          },
          columnKey,
          true
        ),

        cellRenderer: ({ rowData }: { rowData: any }) => {
          const key = rowData.paramIdMap[item.id]
          let data: any = ''

          try {
            if (
              options.MSGMap.value[options.satelliteToPackId.value[item.id]]
            ) {
              data =
                options.MSGMap.value[options.satelliteToPackId.value[item.id]]
                  .dataMap[key]
            }
          } catch (error) {
            console.log(error)
          }

          let value = '-'

          if (options.isCustomParam) {
            let customData: any = {}
            try {
              customData =
                _customParamDataList[rowData.paramIdMap[item.id]] || {}
              if (customData.rawValue) {
                value =
                  `${customData.paramValue} (${customData.rawValue})` || '-'
              } else {
                value = `${customData.paramValue ? customData.paramValue : '-'}`
              }
            } catch (error) {
              console.log(error)
            }

            return h(
              'div',
              {
                class: 'satellite-header-wrapper',
              },
              [
                h('div', { title: value, class: 'satellite-value' }, value),
                h(
                  'div',
                  { class: 'satellite-time' },
                  customData?.satelliteTime
                ),
              ]
            )
          } else if (data) {
            if (data.rawValue) {
              value = `${data.paramValue} (${data.rawValue})`
            } else {
              value = `${data.paramValue}`
            }
          }

          if (value.length < 2) {
            return h(
              'div',
              {
                title: value,
              },
              value
            )
          }
          return h(FlashText, {
            value: value,
            title: value,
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
