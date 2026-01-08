import { useAppStore } from '@satManager/store/index'
import { useInstructionSendStore } from '@satManager/store/modules/InstructionSend'
import Bus from '@satManager/utils/eventbus'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

/**
 * 获取表格数据
 */
export const useGetTableData = () => {}

/**
 * Websocket 数据
 */
export interface WebSocketData {
  packageId: string
  satelliteTime: string
  insertTime: string
  paramDataList: ParamDataList[]
}

interface ParamDataList {
  paramId: string
  rawValue: string
  paramValue: string
  insertTime?: string
  satelliteTime?: string
}

enum MessageType {
  Heartbeat = 0, // 心跳
  Command = 1, // 指令
  TelemetryPackage = 2, // 遥测包
  Parameter = 3, // 参数
  User = 4, // 用户
  LapExceptionParameter = 5, // 圈次异常参数
  ParameterInterpretationRule = 6, // 参数判读规则
  VersionLog = 7, // 版本日志
  realTimeTelemetryFrame = 8, // 实时遥测帧
  RealTimePackage = 21, // 实时遥测包
}

type WebSocketMessage = {
  params: number | string
  type: MessageType
}

const ISStore = useInstructionSendStore()
const appStore = useAppStore()
export const useTableSocket = () => {
  const checkedSatellite = ref<string[]>([])

  const checkedSatelliteList = computed(() => {
    return appStore.satelliteMultiSelectList.filter((e: any) =>
      checkedSatellite.value.includes(e.id)
    )
  })

  return {
    checkedSatellite,
    checkedSatelliteList,
  }
}

export const useRealTimeWebSocket = () => {
  const telemetryWebSocket = ref()
  const realTimeData = ref<any>({
    timeList: [],
    rightList: [],
    emptyList: [],
    tags: [],
  })

  // 数据接收
  const onWSMessage = (data: any) => {
    if (!data || !data.timeList) {
      realTimeData.value = {
        timeList: [],
        rightList: [],
        emptyList: [],
        tags: [],
      }

      return
    }
    realTimeData.value = data
    Bus.$emit('onRealTimeWSMessage', data)
  }

  watch(
    () => appStore.satellite?.id,
    () => {
      realTimeData.value = {
        timeList: [],
        rightList: [],
        emptyList: [],
        tags: [],
      }
    }
  )

  let timer: any = 0
  watch([() => appStore.satellite?.id, () => ISStore.currentPlan?.id], () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      reconnectSocket()
    }, 300)
  })

  // 重连socket
  const reconnectSocket = () => {
    const data: WebSocketMessage = {
      type: MessageType.realTimeTelemetryFrame,
      params: ISStore.currentPlan?.id || '',
    }

    console.log('reconnectSocket params:', data.params)

    if (!data.params) {
      return
    }

    console.log('sending message to telemetryWebSocket:', data)
    if (!telemetryWebSocket.value) {
      console.warn('telemetryWebSocket ref is null')
    }
    telemetryWebSocket.value?.sendMessage(data)
  }

  onMounted(() => {
    reconnectSocket()
  })

  onBeforeUnmount(() => {
    telemetryWebSocket.value?.safeClose()
  })

  return {
    realTimeData,
    onWSMessage,
    reconnectSocket,
    telemetryWebSocket,
  }
}
