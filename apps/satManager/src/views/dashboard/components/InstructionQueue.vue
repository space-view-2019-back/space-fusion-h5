<template>
  <div class="instruction-queue__container" :class="identify">
    <div class="title">指令队列进度</div>
    <div
      class="scroll-container"
      @mouseover="isAutoFocus = false"
      @mouseout="isAutoFocus = true"
    >
      <el-timeline>
        <el-timeline-item
          placement="top"
          v-for="(item, index) in insTimeline.data"
          :key="item.id"
          :timestamp="item.updateTime ? item.updateTime : '...'"
          :class="getClass(insTimeline.data, index)"
          :id="getInstructionSendStatusId(item.processing)"
        >
          <!-- 指令发送次数 -->
          <div class="send-time">
            <span class="color-brown description">{{ item.description }}</span>
            <span class="color-cyan">(发送次数{{ item.resendCount }})</span>
          </div>

          <!-- 指令前判 -->
          <div
            v-if="item?.judgeLog?.beforJudge"
            class="send-time-line__judge-container"
          >
            <p class="color-brown">指令前判：</p>
            <div
              class="judge-log-list"
              v-for="(judgeItem, index) in item.judgeLog.beforJudge"
              :key="index"
            >
              <span
                :style="{
                  color: judgeItem.judgeStatus === 2 ? '#e60000' : '#b8b8b8',
                }"
                v-html="judgeItem.description"
              ></span>
              <el-icon :icon="Check" v-if="judgeItem.judgeStatus === 1" />
              <el-icon :icon="Close" v-if="judgeItem.judgeStatus === 2" />
              <el-icon :icon="Loading" v-if="judgeItem.judgeStatus === 0" />
            </div>
          </div>

          <!--  指令发送 -->
          <div
            v-if="item?.judgeLog?.sendStation"
            class="send-time-line__judge-container"
          >
            <p class="color-brown">指令发送：</p>
            <div
              class="judge-log-list"
              v-for="(judgeItem, index) in item.judgeLog.sendStation"
              :key="index"
            >
              <span
                :style="{
                  color: judgeItem.judgeStatus === 2 ? '#e60000' : '#b8b8b8',
                }"
                v-html="judgeItem.description"
              ></span>
              <el-icon :icon="Check" v-if="judgeItem.judgeStatus === 1" />
              <el-icon :icon="Close" v-if="judgeItem.judgeStatus === 2" />
              <el-icon :icon="Loading" v-if="judgeItem.judgeStatus === 0" />
            </div>
          </div>

          <!-- 指令后判 -->
          <div
            v-if="item?.judgeLog?.afterJudge"
            class="send-time-line__judge-container"
          >
            <p class="color-brown">指令后判：</p>
            <div
              class="judge-log-list"
              v-for="(judgeItem, index) in item.judgeLog.afterJudge"
              :key="index"
            >
              <span
                :style="{
                  color: judgeItem.judgeStatus === 2 ? '#e60000' : '#b8b8b8',
                }"
                v-html="judgeItem.description"
              ></span>
              <el-icon :icon="Check" v-if="judgeItem.judgeStatus === 1" />
              <el-icon :icon="Close" v-if="judgeItem.judgeStatus === 2" />
              <el-icon :icon="Loading" v-if="judgeItem.judgeStatus === 0" />
            </div>
          </div>
        </el-timeline-item>
      </el-timeline>
    </div>

    <WebSocket
      ref="webSocket"
      :pageName="'[指令队列]'"
      @reconnect="reconnectSocket"
      @on-w-s-message="onWSMessage"
    />
  </div>
</template>

<script setup lang="ts">
import { Check, Close, Loading } from '@element-plus/icons-vue'

import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { WebSocket } from '@monorepo/ui'
import { sleep } from '@monorepo/utils'

import { useInstructionSendStore } from '@/store/modules/InstructionSend'

// TODO: 需要查找 InstructionModel.getInsList 的替代方案
// import InstructionModel from '@/api/sat-instruction/InstructionModel'

interface CurrentPlan {
  satelliteId?: string
  id?: string
}

interface Props {
  identify?: string
  currentPlan?: CurrentPlan
}

interface JudgeItem {
  judgeStatus: number
  description: string
}

interface JudgeLog {
  beforJudge?: JudgeItem[]
  sendStation?: JudgeItem[]
  afterJudge?: JudgeItem[]
}

interface TimelineItem {
  id: string
  description: string
  resendCount: number
  updateTime?: string
  processing?: boolean
  sendStatus: number
  judgeLog?: JudgeLog
}

interface WSData {
  queueStatus?: number
  messageList?: TimelineItem[]
  paramData?: any[]
}

const props = withDefaults(defineProps<Props>(), {
  identify: '',
  currentPlan: () => ({}),
})

const instructionSendStore = useInstructionSendStore()
const webSocket = ref<InstanceType<typeof WebSocket>>()

const isAutoFocus = ref(true) // 是否自动聚焦到当前正发送指令
const isExit = ref(false) // 是否退出自动聚焦
/**
 * 圈次状态
 * 0-中止 1-暂停 2-正常 3-未过境
 */
const queueStatus = ref(0)
/**
 * 指令队列进度数据
 */
const insTimeline = ref<{
  data: TimelineItem[]
}>({
  data: [],
})
/* webSocket发生重连 */
const reconnectSocket = () => {
  subscribePlanWSData(props.currentPlan?.id)
}

/**
 * 用于页面刷新时，恢复页面状态
 */
const getInsList = () => {
  if (!props.currentPlan || !props.currentPlan.id) return
  // TODO: 需要查找 InstructionModel.getInsList 的替代方案
  // InstructionModel.getInsList(props.currentPlan.id)
}

/**
 * 数据接收
 */
const onWSMessage = (data: WSData) => {
  if (!data) {
    return
  }
  /* 获取当前圈次指令发送状态 */
  if (data.queueStatus !== undefined) {
    queueStatus.value = data.queueStatus
    instructionSendStore.setQueueStatus(data.queueStatus)
  }

  /* 给指令队列进度Table赋值 */
  if (data.messageList) {
    insTimeline.value.data = data.messageList
  }
  /* 实时判读遥测速览Table赋值 */
  if (data.paramData) {
    instructionSendStore.setJudgeParamData(data.paramData)
  }
}

/**
 * 自动聚焦到当前正发送指令
 */
const startAutoFocusOnCurrentIns = async () => {
  while (!isExit.value) {
    if (isAutoFocus.value) {
      let target: HTMLElement | null = null
      const container = document.querySelector(
        `.instruction-queue__container.${props.identify}`
      ) as HTMLElement

      if (!container) {
        await sleep(1000)
        continue
      }

      target = container.querySelector(`#currentSendingInstruction`)

      if (!target) {
        const itemList = container.querySelectorAll(`.el-timeline-item`)
        if (itemList.length > 0) {
          target = itemList[itemList.length - 1] as HTMLElement
        }
        if (!target) {
          await sleep(1000)
          continue
        }
      }
      /* 自动聚焦到当前正发送指令 */
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
    await sleep(1000 * 5)
  }
}

/**
 * 订阅当前圈次WebSocket数据
 */
const subscribePlanWSData = (planId?: string) => {
  if (!planId || !webSocket.value) return
  /* 通知后端页面订阅卫星 */
  const connectKey = {
    type: 1, // MessageType.Command
    params: planId,
  }
  webSocket.value.sendMessage(connectKey)
}

const getClass = (array: TimelineItem[], index: number) => {
  const currentItem = array[index]
  const nextItem =
    array[index + 1 < array.length ? index + 1 : array.length - 1]
  let classes = ''
  if (currentItem.sendStatus !== 0 && nextItem.sendStatus !== 0) {
    classes = 'active-node active-line'
  } else if (currentItem.sendStatus !== 0 && nextItem.sendStatus === 0) {
    classes = 'active-node no-active-line'
  } else {
    /* 获取前一个元素 */
    classes = 'no-active-node no-active-line'
  }
  return classes
}

/**
 * 获取各指令发送状态对应的类名
 */
const getInstructionSendStatusId = (processing?: boolean) => {
  if (processing) {
    return `currentSendingInstruction`
  }
  return undefined
}

watch(
  () => props.currentPlan,
  async (newValue) => {
    if (!newValue || !newValue.satelliteId || !newValue.id) return
    getInsList()
    subscribePlanWSData(newValue.id)
  },
  { immediate: true, deep: true }
)

onMounted(async () => {
  /* 订阅对应圈次WebSocket数据 */
  await sleep(1000)
  subscribePlanWSData(props.currentPlan?.id)
  /* 获取页面指令进度与实时判读遥测数据 */
  getInsList()
  startAutoFocusOnCurrentIns()
})

onBeforeUnmount(() => {
  isExit.value = true
})
</script>

<style lang="scss" scoped>
.instruction-queue__container {
  padding: 8px;
  height: calc(100% - 16px);
  font-family: 'Open Sans';
  .title {
    font-size: 12px;
    font-weight: 400;
    line-height: 16px;
    color: #fff;
  }
  .scroll-container {
    padding-top: 8px;
    margin-top: 8px;
    height: calc(100% - 16px - 30px - 8px);
    padding-bottom: 30px;
    overflow-y: auto;
    :deep(.el-timeline-item__tail) {
      height: calc(100% - 20px);
      top: 6px;
      left: 0;
      border-left: 1px solid #5d5d5d;
    }
    :deep(.el-timeline-item__node) {
      border-radius: initial;
      width: 13px;
      height: 2px;
      background: #6dffe9;
      top: 6px;
    }
    :deep(.el-timeline-item__timestamp) {
      font-size: 12px;
      font-weight: 700;
      color: #fff;
    }
    .send-time {
      width: 100%;
      display: flex;
      color: #fff;
      font-size: 12px;
      font-weight: 400;
      .description {
        max-width: 180px;
      }
      .color-brown {
        color: #f57136;
      }
      .color-cyan {
        color: #6dffe9;
      }
      .icon {
        font-size: 12px;
        vertical-align: 0;
        margin-left: auto;
        width: 12px;
        height: 12px;
        color: #b8b8b8;
        transform: scale(0.85);
      }
    }
    .send-time-line__judge-container {
      width: 100%;
      font-size: 12px;
      font-weight: 400;
      .judge-log-list {
        position: relative;
        width: calc(100% - 36px);
        padding: 0 18px;
        .item-icon {
          position: absolute;
          right: 0px;
          top: 4px;
          color: #b8b8b8;
          margin: 0;
        }
      }
      .color-brown {
        color: #f57136;
      }
    }
  }
}
</style>
