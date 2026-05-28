import { computed, h } from 'vue'

import { TableV2FixedDir } from 'element-plus'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitRealTimeTelemetry'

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
}) => {
  const AITStore = aitMultipleRealTimeTelemetryStore()

  const columns = computed(() => {
    const columns = []

    // 序号列
    columns.push({
      key: 'column-n-1',
      width: options.columnWidths.value['column-n-1'],
      title: '序号',
      class: 'param-name-column',
      fixed: TableV2FixedDir.LEFT,
      headerCellRenderer: () => {
        console.log('📊 渲染序号列表头')
        return h(
          'div',
          {
            class: 'resizable-header-wrapper',
            style: {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              width: '100%',
              height: '100%',
              background: 'rgba(255, 0, 0, 0.1)', // 临时调试背景色
            },
          },
          [
            h('span', {}, '序号'),
            h('div', {
              class: 'column-resize-handle',
              style: {
                position: 'absolute',
                right: '0',
                top: '0',
                bottom: '0',
                width: '8px',
                background: 'red', // 临时明显的颜色
                cursor: 'col-resize',
              },
            }),
          ]
        )
      },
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
      columns.push({
        key: columnKey,
        width: options.columnWidths.value[columnKey] || 160,
        title: item.cnName,
        dataKey: columnKey,
        class: 'param-name-column',
        align: 'center',
        // 自定义表头：上面显示卫星名称，下面显示时间，支持列宽调整
        headerCellRenderer: options.createResizableHeader(
          () => {
            // 获取当前时间，格式化为 YYYY-MM-DD HH:mm:ss
            let time = '-'

            try {
              if (
                options.MSGMap.value[
                  options.satelliteToPackId.value[item.value]
                ]
              ) {
                time =
                  options.MSGMap.value[
                    options.satelliteToPackId.value[item.value]
                  ].satelliteTime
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
                h('div', { class: 'satellite-name' }, item.label),
                h('div', { class: 'satellite-time' }, time),
              ]
            )
          },
          columnKey,
          true
        ),

        cellRenderer: ({ rowData }: { rowData: any }) => {
          const key = rowData.paramIdMap[item.value]
          const data = options.dataMap.value[key]
          let value = '-'
          if (data) {
            if (data.rawValue) {
              value = `${data.paramValue} (${data.rawValue}) `
            } else {
              value = `${data.paramValue}`
            }
          }

          if (value.length < 2) {
            return h('span', { title: value }, value)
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
