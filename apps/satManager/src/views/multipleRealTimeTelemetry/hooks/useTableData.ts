import {
  CustomParamDataList,
  onWSAitMessageOBJ,
  ParamGroupRes,
} from '@common/api/sat-basic/types/ParamTypes'
import Bus from '@satManager/utils/eventbus'

import { computed, onUnmounted, ref, watch } from 'vue'

import { getUUID } from '@monorepo/utils'

import { multipleRealTimeTelemetryStore } from '@/store/modules/multipleRealTimeTelemetry'

/**
 * 表格数据管理 Hook
 */
export const useTableData = (props: {
  win: any
  packId: any
  tableData: any
}) => {
  const AITStore = multipleRealTimeTelemetryStore()

  // 消息映射
  const MSGMap = ref<{
    [key: string]: {
      obj: onWSAitMessageOBJ
      dataMap: {
        [key: string]: {
          paramValue: string | number
          rawValue: string | number
        }
      }
    }
  }>({})

  // 更新数据
  const changeData = (data: onWSAitMessageOBJ) => {
    MSGMap.value[data.packageId] = {
      obj: data,
      dataMap: {},
    }
    data.paramDataList.forEach((item) => {
      MSGMap.value[data.packageId].dataMap[item.paramId] = {
        paramValue: item.paramValue,
        rawValue: item.rawValue,
      }
    })
  }

  // 监听 WebSocket 消息（遥测包数据）
  Bus.$on('onWSMessage', (data: onWSAitMessageOBJ) => {
    if (data.paramDataList) {
      if (props.packId.value.includes(data.packageId)) {
        changeData(data)
      }
    }
  })

  // 监听 WebSocket 消息（自选参数数据）
  Bus.$on('onCustomParamWSMessage', (data: CustomParamDataList) => {
    AITStore.setCustomParamDataList(data)
  })

  // 监听遥测类型变化
  Bus.$on('changeTelemetryType', () => {
    MSGMap.value = {}
  })

  // 监听已选卫星变化，初始化数据
  watch(
    [() => props.tableData.value],
    () => {
      // 在这个页面中，dataMap 似乎是嵌套在 MSGMap 中的，
      // 所以不需要像 AIT 页面那样初始化一个扁平的 dataMap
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
    Bus.$off('onCustomParamWSMessage')
    Bus.$off('changeTelemetryType')
  })

  return {
    MSGMap,
    getTableData,
  }
}
