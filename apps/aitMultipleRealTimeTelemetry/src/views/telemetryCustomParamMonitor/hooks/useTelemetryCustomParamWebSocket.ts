import Bus from '@satManager/utils/eventbus'

import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { storeToRefs } from 'pinia'

import { telemetryCustomParamMonitorStore } from '@/store/modules/telemetryCustomParamMonitor'
import { MessageType } from '@/views/aitMultipleRealTimeTelemetry/hooks/table'

type WebSocketMessage = {
  params: number | string
  type: MessageType
}

/**
 * 自定义参数监视：按「参数」类型订阅，params 为 paramId 拼接串。
 * 仅打包「 SatelliteSelectBar 勾选」对应的卫星（store.checkedSatelliteIds），
 * 从 savedGroup.paramIdMap[satId] 取 pn->paramId；
 * SatelliteSelectBar 默认全选，与勾选条一致（参见 CustomParamDisplayTable + useSatelliteSelectBar）。
 */
export function useTelemetryCustomParamWebSocket() {
  const customStore = telemetryCustomParamMonitorStore()
  const { savedGroup, checkedSatelliteIds } = storeToRefs(customStore)

  const webSocket = ref()

  const onWSMessage = (data: unknown) => {
    if (!data) return
    Bus.$emit('onCustomParamMonitorWSMessage', data)
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  watch(
    [savedGroup, checkedSatelliteIds],
    () => {
      clearTimeout(timer)
      timer = setTimeout(() => reconnectSocket(), 300)
    },
    { deep: true }
  )

  const reconnectSocket = () => {
    const nested = savedGroup.value?.paramIdMap || {}
    const picked = checkedSatelliteIds.value.map(String).filter(Boolean)
    // 勾选为空则不订阅参数（例如用户清空勾选）
    if (!picked.length) return

    const ids = picked
      .flatMap((satId) => Object.values(nested[satId] || {}))
      .filter(Boolean) as string[]

    console.log('订阅了: ', ids.length, ' 个参数')

    const data: WebSocketMessage = {
      type: MessageType.LapExceptionParameter,
      params: ids.join(','),
    }
    if (!data.params) return
    webSocket.value?.sendMessage(data)
  }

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
