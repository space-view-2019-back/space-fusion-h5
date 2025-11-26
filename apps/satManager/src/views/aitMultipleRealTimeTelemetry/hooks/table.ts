import Bus from '@satManager/utils/eventbus'

import {
  computed,
  ComputedRef,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { useAppStore, useRealTimeTelemetryStore } from '@/store'
import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitRealTimeTelemetry'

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
  RealTimePackage = 21, // 实时遥测包
}

type WebSocketMessage = {
  params: number | string
  type: MessageType
}

const aitStore = aitMultipleRealTimeTelemetryStore()
export const useTableSocket = () => {
  const checkedSatellite = ref<string[]>([])

  const checkedSatelliteList = computed(() => {
    return aitStore.selectedSatelliteList.filter((e: any) =>
      checkedSatellite.value.includes(e.value)
    )
  })

  return {
    checkedSatellite,
    checkedSatelliteList,
  }
}

export const useTableWebSocket = () => {
  const webSocket = ref()

  // 实时遥测
  const telemetryType = ref(true)

  // 数据接收
  const onWSMessage = (data: any) => {
    if (!data) {
      return
    }
    Bus.$emit('onWSMessage', data)
  }

  watch([() => telemetryType.value], () => {
    reconnectSocket()
    Bus.$emit('changeTelemetryType')
  })

  const sendPackageId = ref<string[]>([])

  let timer: any = 0
  watch([() => sendPackageId.value], () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      reconnectSocket()
    }, 300)
  })

  Bus.$on('changeSubscribedPackages', () => {
    sendPackageId.value = Object.values(aitStore.subscribedPackages).flat()
    console.log('触发: sendPackageId', sendPackageId.value)
  })

  // 重连socket
  const reconnectSocket = () => {
    const data: WebSocketMessage = {
      type: telemetryType.value
        ? MessageType.TelemetryPackage
        : MessageType.RealTimePackage,
      params: sendPackageId.value.join(','),
    }

    if (!data.params) {
      return
    }
    console.log('发送事件:', data)

    webSocket.value?.sendMessage(data)
  }

  onMounted(() => {
    reconnectSocket()
  })

  onBeforeUnmount(() => {
    webSocket.value?.safeClose()
    Bus.$off('changeSubscribedPackages')
  })

  return {
    onWSMessage,
    reconnectSocket,
    webSocket,
    telemetryType,
  }
}
