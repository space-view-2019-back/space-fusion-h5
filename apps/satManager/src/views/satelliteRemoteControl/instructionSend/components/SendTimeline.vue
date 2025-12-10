<template>
  <div class="ml-[4px] h-full">
    <el-card shadow="never" :body-style="{ padding: '0px', height: '100%' }">
      <div class="flex h-[10%] items-center justify-between px-[4%]">
        <p class="text-base font-bold text-[#5A5A5A]">指令队列进度</p>
        <div v-if="canManage">
          <Button
            v-if="queueStatus === enums.queueStatus.STOPPED.value"
            size="small"
            type="primary"
            plain
            @click="onSendStart"
          >
            继续
          </Button>
          <Button
            v-if="queueStatus === enums.queueStatus.STARTED.value"
            size="small"
            type="primary"
            plain
            @click="onSendPause"
          >
            暂停
          </Button>
        </div>
      </div>

      <div class="h-[88%] overflow-y-scroll px-[4%] pb-[2%]">
        <TimerLine>
          <TimerLineItem
            v-for="item in insTimeline.data"
            :key="item.id"
            placement="top"
            :timestamp="item.updateTime || '...'"
            :color="getColorByStatus(item.sendStatus)"
            :id="getInstructionSendStatusId(item.processing)"
          >
            <!-- 圈次未中止&&指令未开始发送则可以删除 -->
            <i
              v-if="
                queueStatus !== enums.queueStatus.INTERRUPTED.value &&
                item.sendStatus === enums.sendStatus.HANDLE_WAITING.value
              "
              class="el-icon-circle-close absolute top-[2px] left-[-2px] cursor-pointer text-slate-500"
              @click="onRemoveIns(item.id)"
            />
            <i v-else class="el-icon-remove-outline cursor-default" />

            <!-- 指令发送次数 -->
            <p
              v-html="
                `${item.description}<span style='color:green'>(发送次数${item.resendCount})</span>`
              "
            />

            <!-- 指令参数判读显示 -->
            <div
              v-if="item.sendStatus !== enums.sendStatus.HANDLE_WAITING.value"
            >
              <!-- 指令前判 -->
              <div
                v-if="item.judgeLog && item.judgeLog.beforJudge"
                class="send-time-line__judge-container flex"
              >
                <p class="w-[17%] font-bold">指令前判：</p>
                <div class="w-[73%]">
                  <span
                    v-for="(judgeItem, index) in item.judgeLog.beforJudge"
                    :key="index"
                    class="flex justify-between"
                  >
                    <span
                      :style="{
                        color:
                          judgeItem.judgeStatus === enums.judgeStatus.FAIL.value
                            ? '#e60000'
                            : 'unset',
                      }"
                      v-html="judgeItem.description"
                    />
                    <i
                      :class="
                        getInstructionJudgeStatusClass(judgeItem.judgeStatus)
                      "
                    />
                  </span>
                </div>
              </div>

              <!--  指令发送 -->
              <div
                v-if="item.judgeLog && item.judgeLog.sendStation"
                class="send-time-line__judge-container flex"
              >
                <p class="w-[17%] font-bold">指令发送：</p>
                <div class="w-[73%]">
                  <span
                    v-for="(judgeItem, index) in item.judgeLog.sendStation"
                    :key="index"
                    class="flex justify-between"
                  >
                    <span
                      :style="{
                        color:
                          judgeItem.judgeStatus === enums.judgeStatus.FAIL.value
                            ? '#e60000'
                            : 'unset',
                      }"
                      v-html="judgeItem.description"
                    />
                    <i
                      :class="
                        getInstructionJudgeStatusClass(judgeItem.judgeStatus)
                      "
                    />
                  </span>
                </div>
              </div>

              <!-- 指令后判 -->
              <div
                v-if="item.judgeLog && item.judgeLog.afterJudge"
                class="send-time-line__judge-container flex"
              >
                <p class="w-[17%] font-bold">指令后判：</p>
                <div class="w-[73%]">
                  <span
                    v-for="(judgeItem, index) in item.judgeLog.afterJudge"
                    :key="index"
                    class="flex justify-between"
                  >
                    <span
                      :style="{
                        color:
                          judgeItem.judgeStatus === enums.judgeStatus.FAIL.value
                            ? '#e60000'
                            : 'unset',
                      }"
                      v-html="judgeItem.description"
                    />
                    <i
                      :class="
                        getInstructionJudgeStatusClass(judgeItem.judgeStatus)
                      "
                    />
                  </span>
                </div>
              </div>
            </div>
          </TimerLineItem>
        </TimerLine>
      </div>
    </el-card>

    <!-- TODO: 需要找到新项目中的 WebSocket 组件 -->
    <!-- <web-socket ref="webSocketRef" :page-name="'[指令发送]'" @reconnect="reconnectSocket" /> -->
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { Button, TimeLine, TimerLineItem } from '@monorepo/ui'

import enums from '../enums/enums'
import { useInstructionSendStore } from '../store/useInstructionSendStore'

// TODO: 需要找到新项目中的 API
// import InstructionModel from '@/api/...'

const appStore = useAppStore()
const instructionSendStore = useInstructionSendStore()

const webSocketRef = ref()

const isAutoFocus = ref(true)
let autoFocusTimeoutId: any = null
const isExit = ref(false)
const queueStatus = ref(0)
const insTimeline = ref<{ data: any[] }>({ data: [] })

const satellite = computed(() => appStore.satellite)
const currentPlan = computed(() => instructionSendStore.currentPlan)

// TODO: 需要实现权限检查逻辑
const canManage = computed(() => {
  // return auth('manage', route, satellite.value)
  return true
})

const getColorByStatus = (status: number) => {
  if ([0, 43].indexOf(status) === -1) {
    return 'rgb(56,160,255)'
  }
  return 'rgb(255,255,255)'
}

const getInstructionSendStatusId = (processing: boolean) => {
  if (processing) {
    return 'currentSendingInstruction'
  }
  return ''
}

const getInstructionJudgeStatusClass = (judgeStatus: number) => {
  const classMap: Record<number, string> = {
    [enums.judgeStatus.JUDGING.value]: 'el-icon-loading',
    [enums.judgeStatus.SUCCESS.value]: 'el-icon-circle-check',
    [enums.judgeStatus.FAIL.value]: 'el-icon-circle-close',
  }
  return classMap[judgeStatus] || ''
}

const reconnectSocket = () => {
  subscribePlanWSData(currentPlan.value?.id)
}

const getInsList = () => {
  if (!currentPlan.value?.id) {
    return
  }
  // TODO: 实现 API 调用
  // InstructionModel.getInsList(currentPlan.value.id)
}

const onWSMessage = (data: any) => {
  if (!data) {
    return
  }

  // 获取当前圈次指令发送状态
  queueStatus.value = data.queueStatus
  instructionSendStore.setQueueStatus(queueStatus.value)

  // 给指令队列进度Table赋值
  insTimeline.value.data = data.messageList

  // 实时判读遥测速览Table赋值
  if (data.paramData) {
    instructionSendStore.setJudgeParamData(data.paramData)
  }
}

const onSendStart = async () => {
  // TODO: 实现事件总线或直接调用
  // this.$EventBus.$emit('refreshSelectedInsTable')
  // await InstructionModel.resumeInsSending(currentPlan.value.id)
  queueStatus.value = 2
}

const onSendPause = async () => {
  // TODO: 实现事件总线或直接调用
  // this.$EventBus.$emit('refreshSelectedInsTable')
  // await InstructionModel.suspendInsSending(currentPlan.value.id)
  queueStatus.value = 1
}

const onRemoveIns = async (insId: number) => {
  // TODO: 实现 API 调用
  // const suspendPromise = await InstructionModel.suspendInsSending(currentPlan.value.id)
  // if (!suspendPromise.data.status) {
  //   return
  // }
  // const promise = await InstructionModel.removeIns(currentPlan.value.id, insId)
  // if (promise.data.status) {
  //   ElMessage.success('指令删除成功！')
  //   const index = insTimeline.value.data.findIndex((item) => item.id === insId)
  //   insTimeline.value.data.splice(index, 1)
  // }
}

// 平滑滚动到指定位置
const smoothScrollTo = (
  element: HTMLElement,
  targetScrollTop: number,
  duration: number = 100
) => {
  const startScrollTop = element.scrollTop
  const distance = targetScrollTop - startScrollTop
  const startTime = Date.now()

  const animateScroll = () => {
    const elapsed = Date.now() - startTime
    const progress = Math.min(elapsed / duration, 1)
    // 使用缓动函数
    const ease = (t: number) => t * (2 - t)
    element.scrollTop = startScrollTop + distance * ease(progress)

    if (progress < 1) {
      requestAnimationFrame(animateScroll)
    }
  }

  animateScroll()
}

const startAutoFocusOnCurrentIns = async () => {
  while (true) {
    if (isExit.value) {
      break
    }

    if (isAutoFocus.value) {
      await nextTick()
      const timeLineContainer = document.querySelector(
        '.send-time-line__time-line-container'
      ) as HTMLElement

      if (!timeLineContainer) {
        await new Promise((resolve) => setTimeout(resolve, 300))
        continue
      }

      const scrollToContainer = timeLineContainer.querySelector(
        '#currentSendingInstruction'
      ) as HTMLElement

      if (!scrollToContainer) {
        await new Promise((resolve) => setTimeout(resolve, 300))
        continue
      }

      // 自动聚焦
      const containerRect = timeLineContainer.getBoundingClientRect()
      const targetRect = scrollToContainer.getBoundingClientRect()
      const targetScrollTop =
        timeLineContainer.scrollTop +
        (targetRect.top - containerRect.top) +
        (targetRect.height / 2 - containerRect.height / 2)

      smoothScrollTo(timeLineContainer, targetScrollTop, 100)
    }

    await new Promise((resolve) => setTimeout(resolve, 300))
  }
}

const smartSuspendAutoFocus = () => {
  const timelineElement = document.getElementsByClassName('el-timeline')[0]
  if (timelineElement) {
    timelineElement.addEventListener('wheel', () => {
      isAutoFocus.value = false
      if (autoFocusTimeoutId) {
        clearTimeout(autoFocusTimeoutId)
        autoFocusTimeoutId = null
      }

      // 开始自动聚焦启用计时器
      autoFocusTimeoutId = setTimeout(() => {
        isAutoFocus.value = true
      }, 3000)
    })
  }
}

const subscribePlanWSData = (planId: number) => {
  // 通知后端页面订阅卫星
  const connectKey = {
    type: 'instruction',
    params: planId,
  }
  // TODO: 实现 WebSocket 发送
  // webSocketRef.value?.sendMessage(JSON.stringify(connectKey))
}

watch(
  () => currentPlan.value,
  (newVal) => {
    if (!newVal) {
      // 无对应圈次清空数据
      insTimeline.value.data = []
      queueStatus.value = 0
      return
    }

    // 订阅对应圈次WebSocket数据
    subscribePlanWSData(newVal.id)

    // 获取页面指令进度与实时判读遥测数据
    getInsList()
  }
)

onMounted(() => {
  startAutoFocusOnCurrentIns()
  smartSuspendAutoFocus()
})

onBeforeUnmount(() => {
  isExit.value = true
  if (autoFocusTimeoutId) {
    clearTimeout(autoFocusTimeoutId)
  }
})
</script>

<style scoped lang="scss">
:deep(.el-card),
:deep(.el-card__body) {
  height: 100%;
}

:deep(.el-timeline-item) {
  padding: 0 0 2% 0;
  position: relative;

  .el-timeline-item__content {
    > p {
      font-size: 13px;
      color: saddlebrown;
    }

    > div {
      font-size: 12px;
      color: gray;
    }

    > i:nth-of-type(1) {
      position: absolute;
      left: -2px;
      top: 2px;
      color: lightslategray;
      cursor: pointer;
    }
  }
}

#currentSendingInstruction {
  :deep(.el-timeline-item__wrapper > .el-timeline-item__content) {
    > p,
    > div {
      background: #ffd4bf;
    }
  }
}

.send-time-line__judge-container {
  :deep(.el-icon-loading) {
    height: 11px;
    width: 12px;
  }
}
</style>
