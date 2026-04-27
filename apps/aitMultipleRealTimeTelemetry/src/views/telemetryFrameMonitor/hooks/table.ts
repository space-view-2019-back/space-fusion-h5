import Bus from '@satManager/utils/eventbus'

import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

enum MessageType {
  Parameter = 3, // 参数
}

type WebSocketMessage = {
  params: number | string
  type: MessageType
}

export interface FrameMonitorMessage {
  satelliteId?: string | number
  frameIdx?: number
  gatherTime?: string
  tmFrameData?: string[]
  crcResult?: number
}

/**
 * 按“遥测帧行长度”将 tmFrameData 切分为表格行
 */
export const splitFrameRowsByLength = (
  message: FrameMonitorMessage,
  rowLength: number
) => {
  const safeRowLength = Math.max(1, Number(rowLength) || 1)
  const frameBytes = Array.isArray(message.tmFrameData) ? message.tmFrameData : []
  const frameStatus = message.crcResult === 0 ? '正常' : '异常'
  const rows: Array<Record<string, string | number>> = []

  for (let rowStart = 0; rowStart < frameBytes.length; rowStart += safeRowLength) {
    const row: Record<string, string | number> = {
      frameStatus,
      gatherTime: message.gatherTime || '',
      frameIdx: message.frameIdx ?? '',
    }

    for (let index = 0; index < safeRowLength; index += 1) {
      row[`W${index}`] = frameBytes[rowStart + index] ?? ''
    }

    rows.push(row)
  }

  return rows
}

/**
 * 遥测帧监视 WebSocket 订阅
 * - 订阅类型固定为 3（参数）
 * - 订阅参数固定为单个卫星 id
 */
export const useFrameMonitorWebSocket = () => {
  const AITStore = aitMultipleRealTimeTelemetryStore()
  const webSocket = ref()

  // 当前订阅卫星 id（单个）
  const sendSatelliteId = ref<string>('')

  // 数据接收
  const onWSMessage = (data: any) => {
    if (!data) return
    Bus.$emit('onFrameMonitorWSMessage', data)
  }

  const reconnectSocket = () => {
    const data: WebSocketMessage = {
      type: MessageType.Parameter,
      params: sendSatelliteId.value,
    }

    if (!data.params) return

    webSocket.value?.sendMessage(data)
  }

  // 单选卫星变化时重连订阅
  watch(
    () => AITStore.currentWindow,
    (satelliteId) => {
      sendSatelliteId.value = satelliteId ? String(satelliteId) : ''
      reconnectSocket()
    },
    { immediate: true }
  )

  onMounted(() => {
    reconnectSocket()
  })

  onBeforeUnmount(() => {
    webSocket.value?.safeClose()
  })

  return {
    onWSMessage,
    reconnectSocket,
    webSocket,
  }
}
