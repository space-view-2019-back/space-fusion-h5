import {
  onWSAitMessageOBJ,
  ParamGroupRes,
} from '@common/api/sat-basic/types/ParamTypes'
import Bus from '@satManager/utils/eventbus'

import { computed, onUnmounted, ref, watch } from 'vue'

import { getUUID } from '@monorepo/utils'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

/**
 * 表格数据管理 Hook
 */
export const useTableData = (props: {
  win: any
  packId: any
  tableData: any
}) => {
  const AITStore = aitMultipleRealTimeTelemetryStore()

  // 数据映射
  const dataMap = ref<{
    [key: string]: {
      paramValue: string | number
      rawValue: string | number
    }
  }>({})

  // 消息映射
  const MSGMap = ref<{ [key: string]: onWSAitMessageOBJ }>({})

  // 更新数据
  const changeData = (data: onWSAitMessageOBJ) => {
    MSGMap.value[data.packageId] = data
    data.paramDataList.forEach((item) => {
      dataMap.value[item.paramId] = {
        paramValue: item.paramValue,
        rawValue: item.rawValue,
      }
    })
  }

  // 监听 WebSocket 消息
  Bus.$on('onWSMessage', (data: onWSAitMessageOBJ) => {
    if (props.packId.value.includes(data.packageId)) {
      changeData(data)
    }
  })

  // 监听遥测类型变化
  Bus.$on('changeTelemetryType', () => {
    MSGMap.value = {}
    dataMap.value = {}
  })

  // 监听已选卫星变化，初始化数据
  watch(
    [() => props.tableData.value],
    () => {
      props.tableData.value.forEach((i: any) => {
        Object.values(i.paramIdMap).forEach((valKey: any) => {
          dataMap.value[valKey] = {
            paramValue: '-',
            rawValue: '',
          }
        })
      })
    },
    {
      immediate: true,
    }
  )

  // 获取表格数据
  const getTableData = computed(() => {
    const paramList =
      AITStore.selectedPackages.find(
        (e: ParamGroupRes) => e.pkgCode === props.win.value
      )?.paramList || []

    return paramList.map((item) => ({
      ...item,
      _uniqueKey: getUUID(),
    }))
  })

  // 组件卸载时清理事件监听
  onUnmounted(() => {
    Bus.$off('onWSMessage')
    Bus.$off('changeTelemetryType')
  })

  return {
    dataMap,
    MSGMap,
    getTableData,
  }
}
