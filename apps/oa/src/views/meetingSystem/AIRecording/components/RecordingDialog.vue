<template>
  <div>
    <Dialog
      v-model:visible="visible"
      fullscreen
      :close-on-click-modal="false"
      :title="title"
      @close="handleClose"
    >
      <div
        class="flex h-full w-full items-center justify-center"
        v-if="status === 'stop'"
      >
        <Button
          class="!h-[48px] !w-[200px]"
          type="primary"
          @click="handleRecording"
          :loading="recordingStore.isConnecting"
          :disabled="recordingStore.isConnecting"
        >
          {{ recordingStore.isConnecting ? '连接中...' : '开始记录' }}
        </Button>
      </div>
      <div v-else class="flex h-full w-full flex-col overflow-auto p-4">
        <!-- 连接错误提示 -->
        <div
          v-if="recordingStore.connectionError"
          class="mb-4 rounded bg-red-50 p-3 text-red-600"
        >
          连接错误: {{ recordingStore.connectionError }}
        </div>

        <!-- 显示录音文字 -->
        <div
          v-for="(text, index) in recordingStore.recordingTexts"
          :key="index"
          class="mb-4 text-base"
        >
          {{ text.content || text.text || '' }}
        </div>
      </div>
      <template #footer>
        <div
          class="flex items-center gap-4"
          v-show="status === 'recording' || status === 'pause'"
        >
          <RecordingIcon class="mr-3" :is-recording="status === 'recording'" />
          <div class="mr-auto flex flex-col items-start gap-1">
            <div v-if="status === 'recording'">录音中…</div>
            <div v-if="status === 'pause'">录音已暂停</div>
            <div>{{ recordTime }}</div>
          </div>
          <Tooltip placement="top" content="结束录音">
            <Button @click="handleStop">
              <SvgIcon icon-class="stop" color="var(--error-color)" size="16" />
            </Button>
          </Tooltip>
          <Tooltip placement="top" content="继续录音" v-if="status === 'pause'">
            <Button class="!w-[48px]" @click="handleResume">
              <SvgIcon
                icon-class="record"
                color="var(--primary-color)"
                size="16"
              />
            </Button>
          </Tooltip>
          <Tooltip
            placement="top"
            content="暂停录音"
            v-if="status === 'recording'"
          >
            <Button class="!w-[48px]" @click="handlePause">
              <SvgIcon icon-class="pause-screen" color="var(--primary-color)" />
            </Button>
          </Tooltip>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { VideoPause } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { cloneDeep } from 'lodash-es'

import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { getToken } from '@monorepo/auth'
import { Button, Dialog, Tooltip } from '@monorepo/ui'

import { useAppStore } from '@/store'
import { useRecordingStore } from '@/store/modules/recording'
import { useUserStore } from '@/store/modules/user'
import eventbus from '@/utils/eventbus'
import record from '@/utils/record'

import RecordingIcon from './RecordingIcon.vue'

const status = ref<'recording' | 'pause' | 'stop'>('stop')
// 添加标志位，标记是否在进行连接和录音
const isProcessing = ref(false)

const app = useAppStore()
const recordingStore = useRecordingStore()
const userStore = useUserStore()

const visible = ref(false)

const recordTime = ref('00:00')
const seconds = ref(0)
const timer = ref<number | null>(null)

// 监听connectionError，当有错误时，确保状态为stop
watch(
  () => recordingStore.connectionError,
  (newError) => {
    if (newError) {
      // 如果有连接错误，确保录音停止
      status.value = 'stop'
      isProcessing.value = false
      clearTimer()
    }
  }
)

// 更新录音时间显示
const updateRecordTime = () => {
  const minutes = Math.floor(seconds.value / 60)
  const secs = seconds.value % 60
  recordTime.value = `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// 开始计时
const startTimer = () => {
  clearTimer()
  timer.value = window.setInterval(() => {
    seconds.value++
    updateRecordTime()
  }, 1000)
}

// 清除计时器
const clearTimer = () => {
  if (timer.value) {
    clearInterval(timer.value)
    timer.value = null
  }
}

// 重置计时器
const resetTimer = () => {
  clearTimer()
  seconds.value = 0
  updateRecordTime()
}

const handleClose = () => {
  visible.value = false
  if (status.value !== 'stop') {
    handleStop()
  }
}

const openRecordingDialog = (r: any) => {
  visible.value = true
  // 确保每次打开对话框时重置状态
  status.value = 'stop'
  isProcessing.value = false
  recordingStore.setConnectionStatus(false, false, null)
  recordingStore.clearRecordingTexts()

  // 设置会话信息，如果有的话
  if (r && typeof r === 'object') {
    const userId = r.userId || userStore.userInfo?.id || 'anonymous'
    const meetingId = r.meetingId || ''
    recordingStore.setSessionInfo(userId, meetingId)

    // 如果提供了自定义标题，使用它
    if (r.title) {
      title.value = r.title
    } else {
      title.value = dayjs().format('YYYY-MM-DD HH:mm') + ' 记录'
    }
  } else {
    // 使用默认值
    const userId = userStore.userInfo?.id || 'anonymous'
    recordingStore.setSessionInfo(userId, '')
    title.value = dayjs().format('YYYY-MM-DD HH:mm') + ' 记录'
  }
}

const handleRecording = () => {
  // 防止重复点击或处理中再次触发
  if (isProcessing.value) {
    console.log('录音处理中，请稍候...')
    return
  }

  isProcessing.value = true
  // 确保开始前状态是stop
  status.value = 'stop'
  resetTimer()

  record.getPermission(function (permiss: any) {
    if (permiss.status == 'fail') {
      ElMessage.warning(permiss.data)
      status.value = 'stop'
      isProcessing.value = false
      clearTimer()
    } else {
      // 尝试建立WebSocket连接
      record
        .startRecorder()
        .then(() => {
          // 只有在没有连接错误时才设置为recording状态
          if (!recordingStore.connectionError) {
            status.value = 'recording'
            startTimer()
          } else {
            // 如果有连接错误，确保状态为stop
            status.value = 'stop'
            clearTimer()
          }
          isProcessing.value = false
        })
        .catch((error: Error) => {
          // WebSocket连接失败
          console.error('WebSocket连接或录音启动失败:', error)
          status.value = 'stop'
          isProcessing.value = false
          clearTimer()
          ElMessage.error('连接服务器失败，请稍后再试')
        })
    }
  })
}

const handleStop = () => {
  if (isProcessing.value) return

  status.value = 'stop'
  isProcessing.value = true
  clearTimer()

  try {
    record.stopRecorder(null)
    ElMessage.success('录音已结束')
  } catch (error: unknown) {
    console.error('停止录音时出错:', error)
    ElMessage.error('停止录音时出错')
  } finally {
    visible.value = false
    isProcessing.value = false
  }
}

const handlePause = () => {
  if (isProcessing.value) return
  isProcessing.value = true

  try {
    status.value = 'pause'
    clearTimer()
    record.pauseRecorder()
  } catch (error: unknown) {
    console.error('暂停录音时出错:', error)
    ElMessage.error('暂停录音时出错')
  } finally {
    isProcessing.value = false
  }
}

const handleResume = () => {
  if (isProcessing.value) return
  isProcessing.value = true

  try {
    status.value = 'recording'
    startTimer()
    record.resumeRecorder()
  } catch (error: unknown) {
    console.error('恢复录音时出错:', error)
    ElMessage.error('恢复录音时出错')
  } finally {
    isProcessing.value = false
  }
}

const title = ref('')
title.value = dayjs().format('YYYY-MM-DD HH:mm') + ' 记录'

onMounted(() => {
  eventbus.$on('openRecordingDialog', openRecordingDialog)
})
onBeforeUnmount(() => {
  eventbus.$off('openRecordingDialog')
  clearTimer()
})
</script>

<style lang="scss" scoped>
:deep(.el-dialog__body) {
  height: calc(100vh - 132px);
  overflow: auto;
  // background-color: var(--fill-base);
}
</style>
