<template>
  <div></div>
</template>

<script setup lang="ts">
import pako from 'pako'

import { onBeforeMount, onBeforeUnmount, ref, watch } from 'vue'

import { getToken } from '@monorepo/auth'
import { getUUID, isIPAddress, sleep } from '@monorepo/utils'

const props = defineProps({
  pageName: {
    type: String,
    default: '',
  },
  url: {
    type: String,
    default: '',
  },
  hideUUID: {
    type: Boolean,
    default: false,
  },
  sleep: {
    type: Number,
    default: 1000,
  }
})

enum MessageType {
  Heartbeat = 0, // 心跳
  Command = 1, // 指令
  TelemetryPackage = 2, // 遥测包
  Parameter = 3, // 参数
  User = 4, // 用户
  LapExceptionParameter = 5, // 圈次异常参数
  ParameterInterpretationRule = 6, // 参数判读规则
  VersionLog = 7, // 版本日志
}
interface WebSocketMessage {
  type: MessageType
  params: number | string
}

/**
 * 执行顺序
 * [keepAlive] -> [init] -> [onOpen] -> [sendMessage]
 * -> [onMessage] -> [safeClose] -> [onClose]
 */

const emit = defineEmits(['reconnect', 'onWSMessage', 'onWSClose', 'onWSOpen'])

// WebSocket 状态控制
const wsObj = ref<WebSocket | null>(null)
const isDestroy = ref(false)
const linkState = ref<-1 | 0 | 1 | 2>(0) // 0等待 1连接正常 -1断开 2重连

// 重连控制
const MAX_RETRY_COUNT = 10 // 最大重试次数
const RETRY_INTERVAL = 3000 // 重试间隔(ms)
const retryCount = ref(0)
const isRetrying = ref(false)

// 初始化 WebSocket 连接
const init = async () => {
  if (wsObj.value) {
    safeClose()
  }

  if (retryCount.value >= MAX_RETRY_COUNT) {
    isDestroy.value = true
    return
  }
  const token = getToken()!

  // 商密网环境使用VITE_APP_WEBSOCKET_SM_URL
  const wsBaseUrl =
    import.meta.env.PROD && isIPAddress()
      ? import.meta.env.VITE_APP_WEBSOCKET_SM_URL
      : import.meta.env.VITE_APP_WEBSOCKET_URL
  let url = `${wsBaseUrl}/${props.url}${props.hideUUID ? '' : `/${getUUID()}`}?auth=${token}`

  if (props.url.includes('ws')) {
    url = props.url
  }

  try {
    wsObj.value = new WebSocket(url)
    wsObj.value.onmessage = onMessage
    wsObj.value.onopen = onOpen
    wsObj.value.onerror = onError
    wsObj.value.onclose = onClose
  } catch (error) {
    console.error('WebSocket initialization error:', error)
    handleReconnect()
  }
}

// 处理重连逻辑
const handleReconnect = async () => {
  if (isRetrying.value || isDestroy.value) return

  isRetrying.value = true
  retryCount.value++

  await sleep(RETRY_INTERVAL)
  isRetrying.value = false
  init()
}

// WebSocket 事件处理器
const onOpen = () => {
  linkState.value = linkState.value === 0 ? 1 : 2
  retryCount.value = 0 // 重置重试计数
  emit('onWSOpen')
}

const onError = async () => {
  linkState.value = linkState.value === 0 ? 0 : -1
  handleReconnect()
}

const onMessage = (e: MessageEvent) => {
  const msg = e.data
  if (!msg || msg === 'success') {
    return
  }

  if (msg instanceof Blob) {
    // 处理 gzip 压缩过的消息
    const reader = new FileReader()
    reader.onload = () => {
      const arrayBuffer = reader.result
      try {
        if (arrayBuffer instanceof ArrayBuffer) {
          const data = pako.ungzip(new Uint8Array(arrayBuffer), {
            to: 'string',
          })
          const result = JSON.parse(data)
          emit('onWSMessage', result)
        }
      } catch (err) {
        console.error('Message processing error:', err)
      }
    }
    reader.readAsArrayBuffer(msg)
  } else {
    // 处理普通字符串消息
    try {
      emit('onWSMessage', JSON.parse(msg))
    } catch (err) {
      console.error('JSON parse error:', err)
    }
  }
}

const onClose = async () => {
  try {
    emit('onWSClose')
    if (!isDestroy.value) {
      handleReconnect()
    }
  } catch (e) {
    console.error('Close handler error:', e)
  }
}

// 发送消息
const sendMessage = async (message: WebSocketMessage) => {
  const readyState = wsObj.value?.readyState
  // readyState 0 连接中 1 连接成功 2 连接失败 3 连接关闭
  if (props.pageName && props.pageName == '[Test 测试窗口]') {
    // console.log(readyState, 'readyState', props.pageName);
  }
  if (readyState === WebSocket.OPEN) {
    try {
      wsObj.value?.send(JSON.stringify(message))
    } catch (err) {
      console.error('Send message error:', err)
      handleReconnect()
    }
  } else if (readyState === WebSocket.CONNECTING) {
    await sleep(400)
    await sendMessage(message)
  } else {
    handleReconnect()
  }
}

// 安全关闭连接
const safeClose = () => {
  if (!wsObj.value) {
    return
  }

  try {
    const readyState = wsObj.value.readyState
    if (readyState === WebSocket.OPEN || readyState === WebSocket.CONNECTING) {
      wsObj.value.close()
    }
  } catch (err) {
    console.error('Close connection error:', err)
  } finally {
    wsObj.value = null
  }
}

// 心跳检测
const keepAlive = async () => {
  while (!isDestroy.value) {
    try {
      if (wsObj.value?.readyState === WebSocket.OPEN) {
        await sendMessage({ type: MessageType.Heartbeat, params: '1' })
      } else if (wsObj.value?.readyState === WebSocket.CONNECTING) {
        // 等待连接完成
      } else if (!isRetrying.value && retryCount.value < MAX_RETRY_COUNT) {
        // 只有在没有进行重试且未超过最大重试次数时才初始化连接
        init()
      }
      await sleep(props.sleep)
    } catch (error) {
      console.error('KeepAlive error:', error)
    }
  }
}

// 重置连接
const reset = () => {
  isDestroy.value = false
  retryCount.value = 0
  isRetrying.value = false
  init()
}

// 生命周期钩子
onBeforeMount(() => {
  keepAlive()
})

onBeforeUnmount(() => {
  isDestroy.value = true
  safeClose()
})

// 监听连接状态变化
let timer: any = 0
watch(
  () => linkState.value,
  (newState) => {
    if (newState === 2) {
      clearTimeout(timer)
      timer = setTimeout(() => {
        emit('reconnect')
      }, 1000)
    }
  }
)

// 暴露方法给父组件
defineExpose({
  sendMessage,
  safeClose,
  init,
  reset,
})
</script>
