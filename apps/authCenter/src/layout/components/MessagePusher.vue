<template>
  <web-socket
    ref="webSocket"
    :page-name="'[全局消息推送]'"
    @ws-open="onWSOpen"
    @ws-message="onWSMessage"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { ElMessage } from 'element-plus'

import { eventbus } from '@monorepo/utils'

import WebSocket from '@/components/WebSocket.vue'

import { TOKEN_KEY } from '@/enums/CacheEnum'
import { MessageType } from '@/enums/SocketEnum'

interface MessageObject {
  title: string
  msgType?: number
  message: string
  type?: number
  param?: string
}

interface TelemetryParam {
  telemetryPlanId: string | number
  stationId: string | number
}

const webSocket = ref()

// WebSocket 连接建立后的回调
const onWSOpen = () => {
  webSocket.value?.sendMessage({
    params: localStorage.getItem(TOKEN_KEY),
    type: MessageType.User,
  })
}

// WebSocket 消息处理
const onWSMessage = (messageObj: MessageObject) => {
  const { title: msgTitle, msgType = 1, message, type = 1, param } = messageObj

  // 确定消息类型
  let infoType: 'info' | 'warning' | 'error' = 'info'
  switch (type) {
    case 2:
      infoType = 'warning'
      break
    case 3:
      infoType = 'error'
      break
    default:
      infoType = 'info'
  }

  const title = `${msgTitle}(${new Date().toLocaleTimeString()})`
  // 处理不同类型的消息
  switch (msgType) {
    case 1:
      // 普通消息
      ElMessage[infoType](message)
      break

    case 2: {
      // 地面站切换提示
      ElMessage[infoType](message)
      // const notificationInstance = notification.show(
      //   title,
      //   {
      //     content: message,
      //     actions: [
      //       {
      //         text: '切换',
      //         onClick: () => {
      //           if (param) {
      //             const { telemetryPlanId, stationId } = JSON.parse(
      //               param
      //             ) as TelemetryParam
      //             StationModel.changeTelemetryPlanStation(
      //               telemetryPlanId,
      //               stationId
      //             )
      //             notificationInstance.close()
      //           }
      //         },
      //       },
      //       {
      //         text: '取消',
      //         onClick: () => {
      //           notificationInstance.close()
      //         },
      //       },
      //     ],
      //   },
      //   {
      //     type: infoType,
      //     duration: 20000,
      //   }
      // )
      break
    }

    case 3:
      // 公告推送
      eventbus.$emit('onNotice', JSON.parse(message))
      break

    default:
      break
  }
}
</script>
