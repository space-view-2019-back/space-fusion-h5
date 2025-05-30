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
        <Button
          class="!h-[48px] !w-[200px]"
          type="primary"
          @click="handleRecording"
        >
          开始记录
        </Button>
      </div>
      <div v-else class="flex h-full w-full flex-col gap-6 overflow-y-auto p-4">
        <!-- 显示录音文字 recordLivst -->
        <!-- <div
          v-for="(item, index) in recordList"
          v-auto-animate
          :key="index"
          :id="item.time"
        >
          <div class="mb-2 flex items-center gap-2">
            <span>发言人</span>
            <span>{{ item.time }}</span>
          </div>
          <div class="rounded-lg bg-(--primary-color-9) p-4 text-base">
            {{ item.text }}
          </div>
        </div> -->
        <Bubble.List :items="messages" />
      </div>
      <template #footer>
        <div class="flex items-center gap-4">
          <RecordingIcon class="mr-3" :is-recording="status === 'recording'" />
          <div class="mr-auto flex flex-col items-start gap-1">
            <div v-if="status === 'recording'">录音中…</div>
            <div v-else-if="status === 'pause'">录音已暂停</div>
            <div>{{ recordTime }}</div>
          </div>
          <Tooltip placement="top" content="结束录音">
            <Button @click="handleStop" :disabled="status === 'stop'">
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
import { User } from '@element-plus/icons-vue'
import { Bubble, BubbleProps } from 'ant-design-x-vue'
import dayjs from 'dayjs'

import { h, onBeforeMount, onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { getToken } from '@monorepo/auth'
import { Button, Dialog, Tooltip } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'
import { jsRecorder } from '@/utils/record.js'

import RecordingIcon from './RecordingIcon.vue'

const status = ref<'recording' | 'pause' | 'stop'>('stop')
const websocket = ref<WebSocket | null>(null)
const recStart = ref<any>(null)
const recStop = ref<any>(null)
const recPause = ref<any>(null)
const recResume = ref<any>(null)

const visible = ref(false)

const recordTime = ref('00:00')
const seconds = ref(0)
const timer = ref<number | null>(null)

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

onBeforeMount(() => {
  // 使用 jsRecorder 创建一个对象并进行解构操作
  const callback = (blob: any, encTime: any) => {
    //发送音频blob
    if (websocket.value && status.value === 'recording') {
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
    })
    .catch((error) => {
      status.value = 'stop'
      clearTimer()
      ElMessage.error('麦克风未打开！')
      // 麦克风未打开
      console.info('无法打开麦克风。异常信息:' + (error.code || error.name))
    })
}

const asrWebSocket = () => {
  //使用后端提供的地址
  const token = getToken()!
  // 开发环境ws,生产环境wss
  const protocol = import.meta.env.VITE_APP_ENV === 'development' ? 'ws' : 'wss'
  const url = `${protocol}://${import.meta.env.VITE_APP_WEBSOCKET_URL}/sf-api/socket/office-audio?auth=${encodeURIComponent(token)}`

  //new 一个websocket
  websocket.value = new WebSocket(url)
  websocket.value.onopen = () => {
    console.log('连接成功')
    //链接成功之后发送websocket请求参数
    sendStart()
  }
  // 客户端接收服务端返回的数据
  websocket.value.onmessage = (evt) => {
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
    // todo 重连机制触发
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
 * 结束录音
 */
const handleStop = () => {
  if (status.value === 'stop') {
    return
  }
  visible.value = false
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
  ]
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
  websocket.value?.send(
    JSON.stringify({
      signal: 'start',
    })
  )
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
