import { ref } from 'vue'

import { defineStore } from 'pinia'

// 定义录音消息接口
export interface RecordingMessage {
  content?: string
  text?: string
  [key: string]: any // 其他可能的字段
}

export const useRecordingStore = defineStore('recording', () => {
  // 存储录音返回的文字列表
  const recordingTexts = ref<RecordingMessage[]>([])

  // 添加一条新的录音文字
  const addRecordingText = (message: RecordingMessage) => {
    recordingTexts.value.push(message)
  }

  // 清空录音文字
  const clearRecordingTexts = () => {
    recordingTexts.value = []
  }

  // WebSocket实例
  const webSocket = ref<WebSocket | null>(null)

  // WebSocket连接状态
  const isConnecting = ref(false)
  const isConnected = ref(false)
  const connectionError = ref<string | null>(null)

  // 会话标识符
  const userId = ref<string>('')
  const meetingId = ref<string>('')

  // 设置会话标识符
  const setSessionInfo = (newUserId: string, newMeetingId: string) => {
    userId.value = newUserId
    meetingId.value = newMeetingId
  }

  // 设置WebSocket实例
  const setWebSocket = (ws: WebSocket | null) => {
    webSocket.value = ws
    if (!ws) {
      isConnected.value = false
      isConnecting.value = false
    }
  }

  // 设置连接状态
  const setConnectionStatus = (
    connecting: boolean,
    connected: boolean,
    error: string | null = null
  ) => {
    isConnecting.value = connecting
    isConnected.value = connected
    connectionError.value = error
  }

  return {
    recordingTexts,
    addRecordingText,
    clearRecordingTexts,
    webSocket,
    setWebSocket,
    isConnecting,
    isConnected,
    connectionError,
    setConnectionStatus,
    userId,
    meetingId,
    setSessionInfo,
  }
})
