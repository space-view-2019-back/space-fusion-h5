import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { MessageType } from '@/views/aitMultipleRealTimeTelemetry/hooks/table'

type WebSocketMessage = {
  params: number | string
  type: MessageType
}

export function useTelemetryRealtimeHistoryCurveWebSocket(params: {
  selectedParamIds: () => string[]
  useDelayMode: () => boolean
  onMessage: (data: unknown) => void
}) {
  const webSocket = ref()

  const onWSMessage = (data: unknown) => {
    if (!data) return
    params.onMessage(data)
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  watch(
    [params.selectedParamIds, params.useDelayMode],
    () => {
      clearTimeout(timer)
      timer = setTimeout(() => reconnectSocket(), 300)
    },
    { deep: true }
  )

  const reconnectSocket = () => {
    const ids = params.selectedParamIds().map(String).filter(Boolean)
    if (!ids.length) return
    const data: WebSocketMessage = {
      type: params.useDelayMode()
        ? MessageType.RealTimePackage
        : MessageType.TelemetryPackage,
      params: ids.join(','),
    }
    webSocket.value?.sendMessage(data)
  }

  onMounted(() => {
    reconnectSocket()
  })

  onBeforeUnmount(() => {
    clearTimeout(timer)
    webSocket.value?.safeClose()
  })

  return {
    webSocket,
    reconnectSocket,
    onWSMessage,
  }
}
