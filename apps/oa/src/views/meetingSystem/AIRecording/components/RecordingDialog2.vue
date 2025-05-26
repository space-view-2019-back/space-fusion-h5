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
      <div v-else class="flex h-full w-full flex-col overflow-auto p-4">
        <!-- 显示录音文字 -->
        <div class="mb-4 text-base">
          {{ text }}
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

import {
  computed,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
} from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage, ElMessageBox } from 'element-plus'

import { getToken } from '@monorepo/auth'
import { Button, Dialog, Tooltip } from '@monorepo/ui'

import { useAppStore } from '@/store'
import { useRecordingStore } from '@/store/modules/recording'
import { useUserStore } from '@/store/modules/user'
import eventbus from '@/utils/eventbus'
import { jsRecorder } from '@/utils/record2'

import RecordingIcon from './RecordingIcon.vue'

const text = ref('')
// const isRecording = ref(false)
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
      switch (error.message || error.name) {
        case 'PERMISSION_DENIED':
        case 'PermissionDeniedError':
          console.info('用户拒绝提供信息。')
          break
        case 'NOT_SUPPORTED_ERROR':
        case 'NotSupportedError':
          console.info('浏览器不支持硬件设备。')
          break
        case 'MANDATORY_UNSATISFIED_ERROR':
        case 'MandatoryUnsatisfiedError':
          console.info('无法发现指定的硬件设备。')
          break
        default:
          console.info('无法打开麦克风。异常信息:' + (error.code || error.name))
          break
      }
    })
}

const asrWebSocket = () => {
  //使用后端提供的地址
  const token = getToken()!
  const url = `ws://${import.meta.env.VITE_APP_WEBSOCKET_URL}/socket/office-audio?auth=${encodeURIComponent(token)}`

  //new 一个websocket
  websocket.value = new WebSocket(url)
  console.log(websocket.value, 'new websocket')
  websocket.value.onopen = () => {
    console.log('连接成功')
    //链接成功之后发送websocket请求参数
    sendStart()
  }
  // 客户端接收服务端返回的数据
  websocket.value.onmessage = (evt) => {
    if (evt.data) {
      const obj = JSON.parse(evt.data)
      console.log('websocket-asr返回的数据：', obj)
      //返回的数据看后端返回的是怎么样的，这是我的一些举例
      if (obj.type == 'server_error') {
        if (obj.error_msg.code == '10002') {
          //参数缺失
        } else if (obj.error_msg.code == '10003') {
          //鉴权失败，包括非法的appkey，余额不足等情况
        }
      } else if (obj.type == 'partial_result') {
        //实时结果返回 转成文字
        text.value = obj.content + ' '
      } else if (obj.type == 'onebox_header') {
        // 服务端发送对话结果前，会发送onebox_header通知消息。收到消息后，客户端需要准备对后续收到的websocket binary数据进行gzip解压得到字符串，并解析为json，为本轮对话结果
      } else if (obj.type == 'slience') {
        // slience server端监测到静音后
      } else if (obj.type == 'speech_end') {
        //服务端在解码结束后，会发送speech_end，并将最终结果存放在content字段。
        //监测到end后调用停止方法
        closeWebsocket()
      } else if (obj.type == 'result_end') {
        // 服务端在本轮结束时，会发送result_end通知消息，客户端close websocket连接
        // 非连续对话在这返回 continuous_decoding
      } else {
        // 当发生异常或输入不合法时，服务器会发送server error消息
      }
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
  closeWebsocket()
  visible.value = false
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
  height: calc(100vh - 132px);
  overflow: auto;
  // background-color: var(--fill-base);
}
</style>
