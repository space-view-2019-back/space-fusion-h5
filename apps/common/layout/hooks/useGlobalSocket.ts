import { GlobalSocketMessageType } from '@common/enums/GlobalSocket'
import eventbus from '@common/utils/eventbus'

import { ref } from 'vue'

import { ElMessage, ElNotification } from 'element-plus'

import { sleep } from '@monorepo/utils'

export const useGlobalSocket = () => {
  const globalSocket = ref()

  const onWSMessage = async (msg: { content: string; type: number }) => {
    // 权限发生变更，开始刷新页面
    if (msg?.type === GlobalSocketMessageType.PERMISSION_CHANGE) {
      await sleep(1000)
      ElMessage.success('权限发生变更，即将开始刷新页面')
      await sleep(1000)
      window.location.reload()
    }

    // 遥测入境提醒 如果在 指令发生页面 则刷新
    if (msg?.type === GlobalSocketMessageType.TELEMETRY_RECEIVE_START) {
      eventbus.$emit('onTelemetryReceiveStart', msg.content)
      ElNotification({
        title: msg.content,
        message: '',
        position: 'bottom-right',
        type: 'primary',
      })
      return
    }

    // 遥测出境提醒
    if (msg?.type === GlobalSocketMessageType.TELEMETRY_RECEIVE_END) {
      ElNotification({
        title: msg.content,
        message: '',
        position: 'bottom-right',
        type: 'primary',
      })
      return
    }
  }

  return {
    globalSocket,
    onWSMessage,
  }
}
