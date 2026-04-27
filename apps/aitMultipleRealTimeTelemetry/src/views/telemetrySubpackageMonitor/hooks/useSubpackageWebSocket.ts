import Bus from '@satManager/utils/eventbus'

import { computed, onBeforeUnmount, ref, watch } from 'vue'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

enum MessageType {
  RealTimeTelemetry = 4, // 实时遥测
  DelayTelemetry = 41, // 延时遥测
}

type WebSocketMessage = {
  params: string
  type: MessageType
}

export const useSubpackageWebSocket = () => {
  const AITStore = aitMultipleRealTimeTelemetryStore()
  const webSocket = ref()
  const lastSentSignature = ref('')
  const lastSentAt = ref(0)

  const selectedPackageId = computed(() => {
    const selectedPackage = AITStore.selectedPackages?.[0] as any
    if (!selectedPackage) {
      return ''
    }

    const pkgIdMap = selectedPackage.pkgId
    if (!pkgIdMap || typeof pkgIdMap !== 'object') {
      return ''
    }

    const currentSatelliteId = String(AITStore.currentWindow || '')
    if (currentSatelliteId && pkgIdMap[currentSatelliteId]) {
      return String(pkgIdMap[currentSatelliteId])
    }

    const firstPkgId = Object.values(pkgIdMap)[0]
    return firstPkgId ? String(firstPkgId) : ''
  })

  const reconnectSocket = (force = false) => {
    const params = selectedPackageId.value
    if (!params) {
      return
    }

    const data: WebSocketMessage = {
      type: AITStore.subpackageTelemetryRealtime
        ? MessageType.RealTimeTelemetry
        : MessageType.DelayTelemetry,
      params,
    }
    const signature = `${data.type}:${data.params}`
    const now = Date.now()
    // 防止短时间内相同订阅被重复发送（如 watch/on-ws-open/reconnect 连续触发）
    if (
      !force &&
      signature === lastSentSignature.value &&
      now - lastSentAt.value < 500
    ) {
      return
    }

    webSocket.value?.sendMessage(data)
    lastSentSignature.value = signature
    lastSentAt.value = now
  }

  const onWSMessage = (data: any) => {
    if (!data) return
    Bus.$emit('onSubpackageMonitorWSMessage', data)
  }

  watch(
    () => [
      AITStore.currentWindow,
      AITStore.subpackageTelemetryRealtime,
      selectedPackageId.value,
    ],
    () => {
      reconnectSocket()
    },
    { immediate: true }
  )

  Bus.$on('changeSubpackageMonitorSubscription', reconnectSocket)

  onBeforeUnmount(() => {
    webSocket.value?.safeClose()
    Bus.$off('changeSubpackageMonitorSubscription', reconnectSocket)
  })

  return {
    webSocket,
    reconnectSocket,
    onWSMessage,
  }
}
