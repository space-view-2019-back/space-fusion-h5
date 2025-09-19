<template>
  <div>
    <Dialog
      v-model:visible="visible"
      fullscreen
      :close-on-click-modal="false"
      :title="title"
      :before-close="handleBeforeClose"
    >
      <div
        class="flex h-full w-full items-center justify-center"
        v-if="status === 'stop'"
      >
        <div class="flex flex-col items-center space-y-4">
          <!-- 选择的会议信息 -->
          <div
            v-if="selectedMeeting"
            class="mb-4 w-[280px] rounded-lg bg-(--primary-color-9) p-4"
          >
            <div class="mb-3 flex items-center justify-between">
              <h4>已选择会议：</h4>
              <Button link :icon="Close" @click="clearSelectedMeeting" />
            </div>
            <div class="space-y-1 px-3 text-sm">
              <div>{{ selectedMeeting.subject }}</div>
              <div>
                {{
                  formatMeetingTime(
                    selectedMeeting.startTime,
                    selectedMeeting.endTime
                  )
                }}
              </div>
              <div>{{ selectedMeeting.meetingRoomName }}</div>
            </div>
            <div class="mt-2 flex justify-end gap-2">
              <Button
                type="primary"
                size="small"
                link
                class="mt-2"
                @click="openMeetingSelect"
              >
                重新选择
              </Button>
            </div>
          </div>

          <!-- 按钮组 -->
          <div class="flex flex-col items-end gap-4">
            <Button
              class="!h-[48px] !w-[200px]"
              type="primary"
              @click="openMeetingSelect"
              v-if="!selectedMeeting"
            >
              选择会议
            </Button>
            <Button
              class="!h-[48px] !w-[200px]"
              type="primary"
              @click="handleRecording"
              v-if="selectedMeeting"
            >
              开始记录
            </Button>
            <Button
              class="!h-[48px] !w-[200px]"
              @click="handleRecordingWithoutMeeting"
              v-else
            >
              直接开始记录
            </Button>
          </div>
        </div>
      </div>
      <template v-else>
        <div class="flex h-full w-full flex-col gap-6 overflow-y-auto p-4">
          <Bubble.List :items="messages" />
        </div>
      </template>
      <template #footer>
        <div class="flex items-center gap-4">
          <RecordingIcon class="mr-3" :is-recording="status === 'recording'" />
          <div class="mr-auto flex flex-col items-start gap-1">
            <div v-if="status === 'recording'">录音中…</div>
            <div v-else-if="status === 'pause'">录音已暂停</div>
            <div>{{ recordTime }}</div>
          </div>
          <!-- 移动端 -->
          <template v-if="isMobile">
            <Button @click="confirmStop" :disabled="status === 'stop'">
              <SvgIcon icon-class="stop" color="var(--error-color)" size="16" />
            </Button>
            <Button
              v-if="status === 'pause'"
              class="!w-[48px]"
              @click="handleResume"
            >
              <SvgIcon
                icon-class="record"
                color="var(--primary-color)"
                size="16"
              />
            </Button>
            <Button
              v-if="status === 'recording'"
              class="!w-[48px]"
              @click="handlePause"
            >
              <SvgIcon
                icon-class="pause-screen"
                size="16"
                color="var(--primary-color)"
              />
            </Button>
          </template>
          <!-- PC -->
          <template v-else>
            <Tooltip placement="top" content="结束录音">
              <Button @click="confirmStop" :disabled="status === 'stop'">
                <SvgIcon
                  icon-class="stop"
                  color="var(--error-color)"
                  size="16"
                />
              </Button>
            </Tooltip>
            <Tooltip
              placement="top"
              content="继续录音"
              v-if="status === 'pause'"
            >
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
                <SvgIcon
                  icon-class="pause-screen"
                  color="var(--primary-color)"
                />
              </Button>
            </Tooltip>
          </template>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { Close, User } from '@element-plus/icons-vue'
import { useWakeLock } from '@vueuse/core'
import { Bubble, BubbleProps } from 'ant-design-x-vue'
import dayjs from 'dayjs'

import {
  computed,
  h,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
} from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { getToken } from '@monorepo/auth'
import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Dialog, Tooltip } from '@monorepo/ui'
import { isIPAddress } from '@monorepo/utils'

import { MeetingRoomVo } from '@oa/api/space-cloud-office-platform/managementMeetings/types'
import { useAppStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { jsRecorder } from '@oa/utils/record.js'

import RecordingIcon from './RecordingIcon.vue'

const appStore = useAppStore()
const isMobile = computed(() => appStore.isMobile)
const status = ref<'recording' | 'pause' | 'stop'>('stop')
const websocket = ref<WebSocket | null>(null)

// 屏幕唤醒锁
const {
  isSupported: wakeLockSupported,
  isActive,
  request,
  release,
} = useWakeLock()
const recStart = ref<any>(null)
const recStop = ref<any>(null)
const recPause = ref<any>(null)
const recResume = ref<any>(null)

const visible = ref(false)

const recordTime = ref('00:00')
const seconds = ref(0)
const timer = ref<number | null>(null)

// 选中的会议
const selectedMeeting = ref<MeetingRoomVo | null>(null)

const messages = ref<BubbleProps[]>([
  {
    loading: true,
    content: '',
    avatar: {
      icon: h(User),
      style: {
        width: '24px',
        height: '24px',
        color: 'var(--text-regular)',
      },
    },
  },
])

// 测试功能
// const logList = ref<string[]>([])

onBeforeMount(() => {
  // 使用 jsRecorder 创建一个对象并进行解构操作
  const callback = (blob: any, encTime: any) => {
    //发送音频blob
    if (websocket.value && status.value === 'recording') {
      // if (logList.value.length > 5) {
      //   logList.value.shift()
      // }
      // logList.value.push(dayjs().format('HH:mm:ss.SSS'))
      websocket.value.send(blob)
    }
  }
  const recorder = jsRecorder(callback)
  // 开始录音、结束录音方法
  recStart.value = recorder.recStart
  recStop.value = recorder.recStop
  recPause.value = recorder.recPause
  recResume.value = recorder.recResume
})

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

const handleBeforeClose = (done: () => void) => {
  if (status.value !== 'stop') {
    ElMessageBox.confirm('确定要关闭吗？').then(() => {
      handleStop()
      done()
    })
  } else {
    // 清除已选择的会议信息
    selectedMeeting.value = null
    done()
  }
}

const openRecordingDialog = (r: any) => {
  visible.value = true
  status.value = 'stop'
  recordTime.value = '00:00'
  // isRecording.value = false
}

const handleRecording = () => {
  if (status.value === 'recording') {
    console.log('录音处理中，请稍候...')
    return
  }

  status.value = 'stop'
  resetTimer()

  // 判断麦克风是否打开
  navigator.mediaDevices
    .getUserMedia({ audio: true })
    .then((stream) => {
      //调用websocket方法
      // 如果需要加一些图片验证或者其他验证在这里加一些逻辑，成功之后调用websocket
      status.value = 'recording'
      // 调用录音方法
      recStart.value()
      asrWebSocket()
      startTimer()

      // 激活屏幕唤醒锁
      if (wakeLockSupported.value) {
        request('screen')
      }
    })
    .catch((error) => {
      status.value = 'stop'
      clearTimer()
      console.log(error)
      ElMessage.error('麦克风未打开！')
      // 麦克风未打开
      console.info('无法打开麦克风。异常信息:' + (error.code || error.name))
    })
}

const asrWebSocket = () => {
  //使用后端提供的地址
  const token = getToken()!
  // 开发环境ws,生产环境wss
  // 商密网环境使用VITE_APP_WEBSOCKET_SM_URL
  const wsBaseUrl =
    import.meta.env.PROD && isIPAddress()
      ? import.meta.env.VITE_APP_WEBSOCKET_SM_URL
      : import.meta.env.VITE_APP_WEBSOCKET_URL
  const url = `${wsBaseUrl}/socket/office-audio?auth=${encodeURIComponent(token)}&meetingRecordId=${selectedMeeting.value?.id}`
  //new 一个websocket
  websocket.value = new WebSocket(url)
  websocket.value.onopen = () => {
    console.log('连接成功')
    //链接成功之后发送websocket请求参数
    sendStart()
  }
  // 客户端接收服务端返回的数据
  websocket.value.onmessage = (evt) => {
    console.log('接收消息', evt)
    if (evt.data) {
      const obj = JSON.parse(evt.data)
      // console.log('websocket-asr返回的数据：', obj)
      // 将返回的数据添加到 recordList 中
      messages.value.splice(-1, 0, {
        content: obj?.text,
        header: obj?.time,
        avatar: {
          icon: h(User),
          style: {
            width: '24px',
            height: '24px',
            color: 'var(--text-regular)',
          },
        },
        typing: {
          step: 2,
          interval: 50,
        },
      })
    }
  }
  websocket.value.onerror = (evt) => {
    console.error('websocket-asr错误：', evt)
    ElMessage.error('websocket连接错误，请刷新页面重试')
    // 关闭录音
    closeWebsocket()
  }
  // 关闭连接
  websocket.value.onclose = (evt) => {
    console.log('websocket-asr关闭：', evt)
  }
}

const sendStart = () => {
  websocket.value?.send(
    JSON.stringify({
      signal: 'start',
      contentType: 'audio/x-wav;codec=pcm;bit=16;rate=16000', //音频格式,支持pcm、wav
      partial_result: 'enable', //是否需要解码中间结果，通常只在实时语音识别场景中使用。
      silence_detection: 'disable', //是否开启服务端静音监测，一般建议开启。
    })
  )
}

/**
 * 确认结束录音
 */
const confirmStop = () => {
  if (status.value === 'stop') {
    return
  }

  ElMessageBox.confirm(
    '确定要结束当前录音吗？结束后将保存录音内容。',
    '结束录音确认',
    {
      confirmButtonText: '确定结束',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(() => {
      handleStop()
      ElMessage({
        type: 'success',
        message: '录音已结束并保存',
      })
    })
    .catch(() => {})
}

/**
 * 结束录音
 */
const handleStop = () => {
  if (status.value === 'stop') {
    return
  }
  visible.value = false
  // 清除已选择的会议信息
  selectedMeeting.value = null
  messages.value = [
    {
      loading: true,
      content: '',
      avatar: {
        icon: h(User),
        style: {
          width: '24px',
          height: '24px',
          color: 'var(--text-regular)',
        },
      },
    },
  ] as any
  closeWebsocket()
  setTimeout(() => {
    eventbus.$emit('refreshAudioList')
  }, 500)
}

const closeWebsocket = () => {
  //关闭录音
  recStop.value()
  status.value = 'stop'
  clearTimer()

  // 释放屏幕唤醒锁
  if (isActive.value) {
    release()
  }

  // websocket关闭参数
  websocket.value?.send(
    JSON.stringify({
      signal: 'end',
    })
  )
  websocket.value?.close(1000, '用户主动关闭连接')
}

/**
 * 暂停录音
 */
const handlePause = () => {
  recPause.value()
  status.value = 'pause'
  messages.value.pop()
  clearTimer()

  // 释放屏幕唤醒锁
  if (isActive.value) {
    release()
  }

  websocket.value?.send(
    JSON.stringify({
      signal: 'end',
    })
  )
}

/**
 * 继续录音
 */
const handleResume = () => {
  recResume.value()
  status.value = 'recording'
  messages.value.push({
    loading: true,
    content: '',
    avatar: {
      icon: h(User),
      style: {
        width: '24px',
        height: '24px',
        color: 'var(--text-regular)',
      },
    },
  })
  startTimer()

  // 重新激活屏幕唤醒锁
  if (wakeLockSupported.value) {
    request('screen')
  }

  websocket.value?.send(
    JSON.stringify({
      signal: 'start',
    })
  )
}

const title = ref('会议记录')

// 格式化会议时间
const formatMeetingTime = (startTime: string, endTime: string) => {
  const start = dayjs(startTime)
  const end = dayjs(endTime)

  if (start.isSame(end, 'day')) {
    return `${start.format('YYYY-MM-DD')} ${start.format('HH:mm')}-${end.format('HH:mm')}`
  } else {
    return `${start.format('YYYY-MM-DD HH:mm')} 至 ${end.format('YYYY-MM-DD HH:mm')}`
  }
}

// 打开会议选择对话框
const openMeetingSelect = () => {
  eventbus.$emit('openMeetingSelectDialog')
}

// 清除选中的会议
const clearSelectedMeeting = () => {
  selectedMeeting.value = null
}

// 不选择会议直接开始记录
const handleRecordingWithoutMeeting = () => {
  selectedMeeting.value = null
  handleRecording()
}

// 处理会议选择
const handleMeetingSelected = (meeting: MeetingRoomVo) => {
  selectedMeeting.value = meeting
  console.log(selectedMeeting.value)
}

onMounted(() => {
  eventbus.$on('openRecordingDialog', openRecordingDialog)
  eventbus.$on('meetingSelected', handleMeetingSelected)
})
onBeforeUnmount(() => {
  eventbus.$off('openRecordingDialog')
  eventbus.$off('meetingSelected')
  clearTimer()
})
</script>

<style lang="scss" scoped>
:deep(.el-dialog__body) {
  height: calc(100vh - 152px);
  overflow: hidden;
  background-color: var(--fill-base);
  border-radius: 16px;
  .ant-bubble-header {
    color: var(--text-regular);
  }
  .ant-bubble-content {
    color: var(--text-primary);
  }
  .ant-bubble-content-filled {
    background-color: var(--primary-color-9);
  }
}
</style>
