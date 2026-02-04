<template>
  <div class="h-full bg-(--fill-base)">
    <div class="h-full w-full" ref="timelineContainerRef">
      <div
        class="flex h-[40px] items-center justify-between border-b px-[10px] py-[5px]"
        style="border-color: var(--border-dark)"
      >
        <div
          class="flex items-center justify-between gap-3"
          :class="{
            'flex-1': !canManage || !queueStatus,
          }"
        >
          <p class="mr-[20px] font-bold text-(--text-primary)">指令队列进度</p>
          <!-- 超出宽度显示省略号 -->
          <div>
            <el-tag
              v-if="queueStatusDesc"
              :type="getQueueStatusTagType(queueStatus)"
              size="small"
              effect="plain"
            >
              <span
                class="inline-block overflow-hidden text-ellipsis whitespace-nowrap"
                :style="`max-width: ${width - 200}px`"
              >
                {{ queueStatusDesc }}
              </span>
            </el-tag>
          </div>
        </div>
        <div v-if="canManage">
          <Button
            v-if="queueStatus === enums.queueStatus.STOPPED.value"
            size="small"
            type="primary"
            plain
            @click="onSendStart"
            v-auth="['暂停继续', route, appStore.satellite?.id]"
          >
            继续
          </Button>
          <Button
            v-if="queueStatus === enums.queueStatus.STARTED.value"
            size="small"
            type="primary"
            plain
            @click="onSendPause"
            v-auth="['暂停继续', route, appStore.satellite?.id]"
          >
            暂停
          </Button>
        </div>
      </div>

      <div
        ref="scrollContainerRef"
        class="scroll-container h-[calc(100%-45px)] overflow-y-scroll px-[8px] pt-[12px] pb-[2%]"
        @mouseenter="onMouseEnter"
        @mouseleave="onMouseLeave"
      >
        <TimeLine
          v-if="insTimeline && insTimeline.data && insTimeline.data.length > 0"
        >
          <el-timeline-item
            v-for="item in insTimeline.data"
            :key="item.id"
            placement="top"
            :timestamp="formatTime(item.updateTime)"
            :color="getColorByStatus(item.sendStatus)"
            :id="getInstructionSendStatusId(item.processing)"
            :style="{ '--line-color': getColorByStatus(item.sendStatus) }"
            :activity="{
              content: item.description,
            }"
          >
            <template #dot>
              <div
                class="timeline-dot"
                :style="{
                  color: getColorByStatus(item.sendStatus),
                }"
              >
                <el-icon
                  :class="{
                    'is-loading':
                      queueStatus != enums.queueStatus.INTERRUPTED.value &&
                      (item.processing || isStepLoading(0, item.sendStatus)),
                    'is-waiting':
                      item.sendStatus === enums.sendStatus.HANDLE_WAITING.value,
                  }"
                >
                  <component :is="getTimelineDotIcon(item)" />
                </el-icon>
              </div>
            </template>

            <div
              class="instruction-item"
              :class="{
                'instruction-item--processing': item.processing,
                'instruction-item--pending':
                  item.sendStatus === enums.sendStatus.HANDLE_WAITING.value,
              }"
            >
              <!-- <span
                class="instruction-item__stripe"
                :style="{ background: getColorByStatus(item.sendStatus) }"
              /> -->
              <!-- 指令头部信息 -->
              <div class="instruction-item__header">
                <div class="instruction-item__header-left">
                  <!-- 序号 -->
                  <span class="instruction-item__sort">
                    {{ item.sort }}
                  </span>

                  <Button
                    size="small"
                    class="px-[5px]!"
                    @click.stop="onRemoveIns(item.id)"
                    v-auth="['移除指令', route, appStore.satellite?.id]"
                    v-if="
                      queueStatus == enums.queueStatus.STOPPED.value &&
                      isRemovable(item.sendStatus) &&
                      item.instructionSendType != 4
                    "
                  >
                    <el-icon class="instruction-item__delete-btn" size="small">
                      <CircleClose />
                    </el-icon>

                    <span class="ml-1">移除</span>
                  </Button>
                </div>
                <div class="instruction-item__header-right">
                  <div class="instruction-item__meta-row">
                    <span class="instruction-item__meta">
                      <span class="instruction-item__meta">
                        {{ getSendTypeLabel(item.instructionSendType) }}
                      </span>
                      <span class="ml-[5px]">次数:</span>
                      <span class="font-bold text-(--primary-color)">
                        {{ item.resendCount }}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              <!-- 指令描述 -->
              <div class="instruction-item__description">
                {{ item.description }}
              </div>

              <!-- 关键信息 -->

              <!-- 指令参数判读显示 -->
              <div class="instruction-item__judge">
                <Steps
                  direction="vertical"
                  :active="getStepsActive(item.sendStatus)"
                  size="small"
                >
                  <!-- 指令前判 -->
                  <Step
                    title="指令前判"
                    :status="getStepStatus(item.judgeLog?.beforeJudge)"
                    v-if="item.instructionSendType != 4"
                  >
                    <template #icon>
                      <el-icon
                        :class="{
                          'is-loading': isStepLoading(0, item.sendStatus),
                        }"
                      >
                        <component :is="getStepIcon(0, item.sendStatus)" />
                      </el-icon>
                    </template>
                    <template #description>
                      <div
                        v-if="
                          item.judgeLog && item.judgeLog.beforeJudge?.length
                        "
                        class="pb-2"
                      >
                        <div
                          v-for="(judgeItem, idx) in item.judgeLog.beforeJudge"
                          :key="idx"
                          class="judge-item"
                          :class="{
                            'judge-item--success':
                              judgeItem.judgeStatus ===
                              enums.judgeStatus.SUCCESS.value,
                            'judge-item--fail':
                              judgeItem.judgeStatus ===
                              enums.judgeStatus.FAIL.value,
                            'judge-item--judging':
                              judgeItem.judgeStatus ===
                              enums.judgeStatus.JUDGING.value,
                          }"
                        >
                          <el-icon
                            class="judge-item__icon"
                            :class="{
                              'is-loading':
                                getInstructionJudgeStatusClass(
                                  judgeItem.judgeStatus
                                ) === Loading,
                            }"
                          >
                            <component
                              :is="
                                getInstructionJudgeStatusClass(
                                  judgeItem.judgeStatus
                                )
                              "
                            />
                          </el-icon>
                          <span
                            class="judge-item__text"
                            v-html="judgeItem.description"
                          />
                        </div>
                      </div>
                    </template>
                  </Step>

                  <!-- 指令发送 -->
                  <Step
                    title="指令发送"
                    :status="getStepStatus(item.judgeLog?.sendStation)"
                  >
                    <template #icon>
                      <el-icon
                        :class="{
                          'is-loading': isStepLoading(1, item.sendStatus),
                        }"
                      >
                        <component :is="getStepIcon(1, item.sendStatus)" />
                      </el-icon>
                    </template>
                    <template #description>
                      <div
                        v-if="
                          item.judgeLog && item.judgeLog.sendStation?.length
                        "
                        class="pb-2"
                      >
                        <div
                          v-for="(judgeItem, idx) in item.judgeLog.sendStation"
                          :key="idx"
                          class="judge-item"
                          :class="{
                            'judge-item--success':
                              judgeItem.judgeStatus ===
                              enums.judgeStatus.SUCCESS.value,
                            'judge-item--fail':
                              judgeItem.judgeStatus ===
                              enums.judgeStatus.FAIL.value,
                            'judge-item--judging':
                              judgeItem.judgeStatus ===
                              enums.judgeStatus.JUDGING.value,
                          }"
                        >
                          <el-icon
                            class="judge-item__icon"
                            :class="{
                              'is-loading':
                                getInstructionJudgeStatusClass(
                                  judgeItem.judgeStatus
                                ) === Loading,
                            }"
                          >
                            <component
                              :is="
                                getInstructionJudgeStatusClass(
                                  judgeItem.judgeStatus
                                )
                              "
                            />
                          </el-icon>
                          <span
                            class="judge-item__text"
                            v-html="judgeItem.description"
                          />
                        </div>
                      </div>
                    </template>
                  </Step>

                  <!-- 指令后判 -->
                  <Step
                    title="指令后判"
                    :status="getStepStatus(item.judgeLog?.afterJudge)"
                    v-if="item.instructionSendType != 4"
                  >
                    <template #icon>
                      <el-icon
                        :class="{
                          'is-loading': isStepLoading(2, item.sendStatus),
                        }"
                      >
                        <component :is="getStepIcon(2, item.sendStatus)" />
                      </el-icon>
                    </template>
                    <template #description>
                      <div
                        v-if="item.judgeLog && item.judgeLog.afterJudge?.length"
                        class="pb-2"
                      >
                        <div
                          v-for="(judgeItem, idx) in item.judgeLog.afterJudge"
                          :key="idx"
                          class="judge-item"
                          :class="{
                            'judge-item--success':
                              judgeItem.judgeStatus ===
                              enums.judgeStatus.SUCCESS.value,
                            'judge-item--fail':
                              judgeItem.judgeStatus ===
                              enums.judgeStatus.FAIL.value,
                            'judge-item--judging':
                              judgeItem.judgeStatus ===
                              enums.judgeStatus.JUDGING.value,
                          }"
                        >
                          <el-icon
                            class="judge-item__icon"
                            :class="{
                              'is-loading':
                                getInstructionJudgeStatusClass(
                                  judgeItem.judgeStatus
                                ) === Loading,
                            }"
                          >
                            <component
                              :is="
                                getInstructionJudgeStatusClass(
                                  judgeItem.judgeStatus
                                )
                              "
                            />
                          </el-icon>
                          <span
                            class="judge-item__text"
                            v-html="judgeItem.description"
                          />
                        </div>
                      </div>
                    </template>
                  </Step>
                </Steps>
              </div>
            </div>
          </el-timeline-item>
        </TimeLine>

        <div
          v-if="
            !insTimeline || !insTimeline.data || insTimeline.data.length === 0
          "
          class="flex h-full items-center justify-center"
        >
          <div class="text-center">
            <p class="text-xs text-(--vxe-ui-input-placeholder-color)">
              暂无数据...
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import {
  CircleCheck,
  CircleClose,
  Clock,
  Loading,
  More,
} from '@element-plus/icons-vue'
import Bus from '@satManager/utils/eventbus'
import { instructionQueueApi } from '@satManager/utils/generatedRequest'
import { useElementSize } from '@vueuse/core'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'
import { ElIcon, ElTag } from 'element-plus'

import { Button, Step, Steps, Tag, TimeLine, TimerLineItem } from '@monorepo/ui'

import enums from '../enums/enums'
import { useInstructionSendStore } from '../store/useInstructionSendStore'

const appStore = useAppStore()
const instructionSendStore = useInstructionSendStore()
const route = useRoute()
const isAutoFocus = ref(true)
let autoFocusTimeoutId: any = null
const isHoverPaused = ref(false)
let hoverTimer: any = null
const isExit = ref(false)
const queueStatus = ref(0)
const queueStatusDesc = ref('')
const insTimeline = ref<{ data: any[] }>({ data: [] })
const timelineContainerRef = ref<HTMLElement | null>(null)
const scrollContainerRef = ref<HTMLElement | null>(null)
const currentPlan = computed(() => instructionSendStore.currentPlan)

// TODO: 需要实现权限检查逻辑
const canManage = computed(() => {
  // return auth('manage', route, satellite.value)
  return true
})

const { width } = useElementSize(timelineContainerRef)

const getColorByStatus = (status: number) => {
  // 走主题色，兼容亮/暗色
  if (status === enums.sendStatus.HANDLE_WAITING.value) {
    return 'var(--border-lighter)'
  }
  if (status === enums.sendStatus.HANDLE_SUCCESS.value) {
    return 'var(--success-color)'
  }
  if (
    [
      enums.sendStatus.PREJUDGE_WRONG.value,
      enums.sendStatus.SEND_ERROR.value,
      enums.sendStatus.AFTERJUDGE_ERROR.value,
    ].includes(status)
  ) {
    return 'var(--error-color)'
  }
  if (
    [
      enums.sendStatus.PREJUDGE_GOING.value,
      enums.sendStatus.AFTERJUDGE_GOING.value,
    ].includes(status)
  ) {
    return 'var(--warning-color)'
  }
  return 'var(--success-color)'
}

// 格式化时间显示
const formatTime = (time: string) => {
  if (!time || time === '...') return '...'
  return time
}

const getSendTypeLabel = (type: number): string => {
  const typeMap: Record<number, string> = {
    [enums.instructionSendType.AUTO_SEND.value]:
      enums.instructionSendType.AUTO_SEND.label,
    [enums.instructionSendType.MANUAL_SEND.value]:
      enums.instructionSendType.MANUAL_SEND.label,
  }
  return typeMap[type] || '未知'
}

// 获取队列状态标签类型
const getQueueStatusTagType = (
  status: number
): 'success' | 'danger' | 'warning' | 'info' => {
  if (status === enums.queueStatus.STARTED.value) {
    return 'success'
  }
  if (
    status === enums.queueStatus.INTERRUPTED.value ||
    status === enums.queueStatus.STOPPED.value
  ) {
    return 'danger'
  }
  return 'info'
}

const getInstructionSendStatusId = (processing: boolean) => {
  if (processing) {
    return 'currentSendingInstruction'
  }
  return ''
}

const getInstructionJudgeStatusClass = (judgeStatus: number) => {
  const classMap: Record<number, any> = {
    [enums.judgeStatus.JUDGING.value]: Loading,
    [enums.judgeStatus.SUCCESS.value]: CircleCheck,
    [enums.judgeStatus.FAIL.value]: CircleClose,
  }
  return classMap[judgeStatus]
}

const getTimelineDotIcon = (item: any) => {
  if (item.sendStatus === enums.sendStatus.HANDLE_SUCCESS.value) {
    return CircleCheck
  }
  if (
    [
      enums.sendStatus.PREJUDGE_WRONG.value,
      enums.sendStatus.SEND_ERROR.value,
      enums.sendStatus.AFTERJUDGE_ERROR.value,
    ].includes(item.sendStatus)
  ) {
    return CircleClose
  }
  if (item.processing) {
    return Loading
  }
  if (item.sendStatus === enums.sendStatus.HANDLE_WAITING.value) {
    return Clock
  }
  return CircleCheck // Default to success if it passed some stages
}

const getStepIcon = (stepIndex: number, status: number) => {
  console.log(stepIndex, status, 'stepIndex, status')

  // Step 0: Pre-judge
  if (stepIndex === 0) {
    if (status === enums.sendStatus.PREJUDGE_GOING.value) return Loading
    if (status === enums.sendStatus.PREJUDGE_WRONG.value) return CircleClose
    if (status >= enums.sendStatus.PREJUDGE_SUCCESS.value) return CircleCheck
    return Loading // Waiting
  }
  // Step 1: Send
  if (stepIndex === 1) {
    if (status === enums.sendStatus.SEND_ERROR.value) return CircleClose
    if (status >= enums.sendStatus.SEND_SUCCESS.value) return CircleCheck
    return Loading // Waiting
  }
  // Step 2: After-judge
  if (stepIndex === 2) {
    if (status === enums.sendStatus.AFTERJUDGE_GOING.value) return Loading
    if (status === enums.sendStatus.AFTERJUDGE_ERROR.value) return CircleClose
    if (status >= enums.sendStatus.HANDLE_SUCCESS.value) return CircleCheck
    return Loading // Waiting
  }
  return Loading
}

const isStepLoading = (stepIndex: number, status: number) => {
  if (stepIndex === 0 && status === enums.sendStatus.PREJUDGE_GOING.value) {
    return true
  }
  if (stepIndex === 2 && status === enums.sendStatus.AFTERJUDGE_GOING.value) {
    return true
  }
  return false
}

const getStepsActive = (status: number) => {
  if (status === enums.sendStatus.HANDLE_WAITING.value) return 0

  // Pre-judge phase
  if (status < 20) {
    if (status === enums.sendStatus.PREJUDGE_SUCCESS.value) return 1
    return 0
  }

  // Send phase
  if (status < 30) {
    if (status === enums.sendStatus.SEND_SUCCESS.value) return 2
    return 1
  }

  // After-judge phase
  if (status < 40) {
    return 2
  }

  return 3 // HANDLE_SUCCESS (41) etc.
}

const getStepStatus = (logList: any) => {
  if (logList) {
    // 包含等待中
    if (
      logList.some(
        (item: any) => item.judgeStatus === enums.judgeStatus.JUDGING.value
      )
    ) {
      return 'process'
    }
    // 包含失败
    if (
      logList.some(
        (item: any) => item.judgeStatus === enums.judgeStatus.FAIL.value
      )
    ) {
      return 'error'
    }
    // 包含成功
    if (
      logList.some(
        (item: any) => item.judgeStatus === enums.judgeStatus.SUCCESS.value
      )
    ) {
      return 'success'
    }
  }
  return 'wait'

  // // Step 0: Pre-judge
  // if (stepIndex === 0) {
  //   if (status === enums.sendStatus.PREJUDGE_GOING.value) return 'process'
  //   if (status === enums.sendStatus.PREJUDGE_WRONG.value) return 'error'
  //   if (status >= enums.sendStatus.PREJUDGE_SUCCESS.value) return 'success'
  //   return 'wait'
  // }

  // // Step 1: Send
  // if (stepIndex === 1) {
  //   if (status === enums.sendStatus.SEND_ERROR.value) return 'error'
  //   if (status >= enums.sendStatus.SEND_SUCCESS.value) return 'success'
  //   if (
  //     status >= enums.sendStatus.PREJUDGE_SUCCESS.value &&
  //     status < enums.sendStatus.SEND_SUCCESS.value
  //   ) {
  //     return 'process' // Active but waiting/sending
  //   }
  //   return 'wait'
  // }

  // // Step 2: After-judge
  // if (stepIndex === 2) {
  //   return 'process'

  //   // if (status === enums.sendStatus.AFTERJUDGE_GOING.value) return 'process'
  //   // if (status === enums.sendStatus.AFTERJUDGE_ERROR.value) return 'error'
  //   // if (status >= enums.sendStatus.HANDLE_SUCCESS.value) return 'success'
  //   // if (
  //   //   status >= enums.sendStatus.SEND_SUCCESS.value &&
  //   //   status < enums.sendStatus.HANDLE_SUCCESS.value
  //   // ) {
  //   //   return 'process' // Active but waiting
  //   // }
  //   // return 'wait'
  // }
}

const reconnectSocket = () => {
  subscribePlanWSData(currentPlan.value?.id)
}

watch([() => currentPlan.value?.id], () => {
  onWSMessage({})
})

const onWSMessage = (data: any) => {
  if (!data) {
    queueStatus.value = enums.queueStatus.NOT_START.value
    queueStatusDesc.value = ''
    instructionSendStore.setQueueStatus(queueStatus.value)
    insTimeline.value.data = []
    instructionSendStore.setJudgeParamData([])

    return
  }
  queueStatus.value = data.queueStatus
  queueStatusDesc.value = data.queueStatusDesc || ''
  instructionSendStore.setQueueStatus(queueStatus.value)
  insTimeline.value.data = data.messageList
  instructionSendStore.setJudgeParamData(data.paramData)
  console.log(insTimeline.value, 'onWSMessagedata')
}

onWSMessage({})

const onSendStart = async () => {
  if (!currentPlan.value?.id) {
    ElMessage.error('无过境圈次！')
    return
  }

  const resumePromise =
    await instructionQueueApi.instructionQueueControllerResumeInsSending({
      telemetryPlanId: currentPlan.value.id,
      satelliteId: appStore.satellite?.id || '',
    })
  if (!resumePromise.data.status) {
    return
  }
  ElMessage.success('圈次继续成功！')

  queueStatus.value = 2
}

const onSendPause = async () => {
  if (!currentPlan.value?.id) {
    ElMessage.error('无过境圈次！')
    return
  }

  // 暂停圈次
  const suspendPromise =
    await instructionQueueApi.instructionQueueControllerSuspendInsSending({
      telemetryPlanId: currentPlan.value.id,
      satelliteId: appStore.satellite?.id || '',
    })
  if (!suspendPromise.data.status) {
    return
  }

  ElMessage.warning('圈次暂停！')
  queueStatus.value = 1
}

const onRemoveIns = async (insId: number) => {
  // 暂停圈次
  const suspendPromise =
    await instructionQueueApi.instructionQueueControllerSuspendInsSending({
      telemetryPlanId: currentPlan.value.id,
      satelliteId: appStore.satellite?.id || '',
    })
  if (!suspendPromise.data.status) {
    return
  }
  // 删除指令
  const promise = await instructionQueueApi.instructionQueueControllerRemoveIns(
    {
      telemetryPlanId: currentPlan.value.id,
      satelliteId: appStore.satellite?.id || '',
      dataId: insId.toString(),
    }
  )
  if (promise.data.status) {
    ElMessage.success('指令删除成功！')
    const index = insTimeline.value.data.findIndex((item) => item.id === insId)
    insTimeline.value.data.splice(index, 1)
  }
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

// 滚动到底部
const scrollToBottom = () => {
  if (scrollContainerRef.value) {
    const targetScrollTop =
      scrollContainerRef.value.scrollHeight -
      scrollContainerRef.value.clientHeight

    smoothScrollTo(scrollContainerRef.value, targetScrollTop, 300)
  }
}

Bus.$on('scrollToBottom', scrollToBottom)

const onMouseEnter = () => {
  isHoverPaused.value = true
  if (hoverTimer) {
    clearTimeout(hoverTimer)
    hoverTimer = null
  }
}

const onMouseLeave = () => {
  hoverTimer = setTimeout(() => {
    isHoverPaused.value = false
  }, 3000)
}

const startAutoFocusOnCurrentIns = async () => {
  while (true) {
    if (isExit.value) {
      break
    }

    if (queueStatusDesc.value.includes('遥测接收-终止')) {
      break
    }

    // console.log(2)
    if (isAutoFocus.value && !isHoverPaused.value) {
      await nextTick()
      const timeLineContainer = timelineContainerRef.value?.querySelector(
        '.scroll-container'
      ) as HTMLElement
      // console.log(3)
      if (!timeLineContainer) {
        await new Promise((resolve) => setTimeout(resolve, 1000))
        continue
      }

      // console.log(4)
      const scrollToContainer = timeLineContainer.querySelector(
        '#currentSendingInstruction'
      ) as HTMLElement

      // console.log(5)
      if (scrollToContainer) {
        // 自动聚焦
        // console.log(6)
        const containerRect = timeLineContainer.getBoundingClientRect()
        const targetRect = scrollToContainer.getBoundingClientRect()
        const targetScrollTop =
          timeLineContainer.scrollTop +
          (targetRect.top - containerRect.top) +
          (targetRect.height / 2 - containerRect.height / 2)

        smoothScrollTo(timeLineContainer, targetScrollTop, 100)
      } else {
        // 如果整个都判断完成则滚动到末尾
        const data = insTimeline.value.data
        // console.log(7)
        if (data && data.length > 0) {
          const lastItem = data[data.length - 1]
          // 判断最后一个节点是否处于完成状态
          const isCompleted =
            lastItem.sendStatus === enums.sendStatus.HANDLE_SUCCESS.value ||
            lastItem.sendStatus === enums.sendStatus.PREJUDGE_WRONG.value ||
            lastItem.sendStatus === enums.sendStatus.SEND_ERROR.value ||
            lastItem.sendStatus === enums.sendStatus.AFTERJUDGE_ERROR.value ||
            lastItem.sendStatus === enums.sendStatus.STOP_SEND.value ||
            lastItem.sendStatus === enums.sendStatus.REMOVE.value ||
            lastItem.sendStatus === enums.sendStatus.SKIP_SEND.value

          console.log(isCompleted, 'isCompleted')

          if (isCompleted) {
            smoothScrollTo(
              timeLineContainer,
              timeLineContainer.scrollHeight,
              100
            )
          }
        }
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 1000))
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

// 是否可移除
const isRemovable = (status: number) => {
  return ![
    enums.sendStatus.STOP_SEND.value,
    enums.sendStatus.REMOVE.value,
    enums.sendStatus.SKIP_SEND.value,
    enums.sendStatus.HANDLE_SUCCESS.value,
  ].includes(status)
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
      queueStatusDesc.value = ''
      return
    }

    // 订阅对应圈次WebSocket数据
    subscribePlanWSData(newVal.id)
  }
)

Bus.$on('onInstructionSendWSMessage', onWSMessage)

onMounted(() => {
  startAutoFocusOnCurrentIns()
  smartSuspendAutoFocus()
})

onBeforeUnmount(() => {
  isExit.value = true
  if (autoFocusTimeoutId) {
    clearTimeout(autoFocusTimeoutId)
  }
  if (hoverTimer) {
    clearTimeout(hoverTimer)
  }
  Bus.$off('scrollToBottom')
})
</script>

<style scoped lang="scss">
:deep(.el-card),
:deep(.el-card__body) {
  height: 100%;
}

:deep(.el-timeline-item) {
  padding: 0 0 16px 0;
  position: relative;

  .el-timeline-item__dot {
    left: -5px;
  }

  .el-timeline-item__tail {
    left: 5px;
    border-left: 2px solid var(--line-color, var(--border-dark));
  }
}

.timeline-dot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  background: var(--fill-base);
  border: 2px solid var(--border-lighter);
  border-radius: 50%;
  z-index: 10;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);

  &:hover {
    transform: scale(1.1);
  }

  .el-icon {
    font-size: 14px;
    font-weight: bold;

    &.is-loading,
    &.is-waiting {
      color: var(--text-primary);
    }
  }
}

.instruction-item {
  background: var(--bg-page);
  border: 1px solid var(--border-dark);
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 8px;
  transition: all 0.3s;
  position: relative;

  // &:hover {
  //   box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  // }

  &__stripe {
    position: absolute;
    left: 0;
    top: 0;
    width: 4px;
    height: 100%;
    border-radius: 6px 0 0 6px;
  }

  &--processing {
    background: var(--warning-color-9);
    border-color: var(--warning-color-8);
  }

  &--pending {
    background: var(--bg-page);
    border-color: var(--border-lighter);
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  &__header-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__header-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__sort {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 18px;
    min-width: 18px;
    padding: 0 3px 0 2px;
    background: var(--icon-regular);
    color: var(--bg-page);
    border-radius: 4px;
    font-size: 12px;
    font-weight: bold;
    flex-shrink: 0;
  }

  &__status-tag {
    font-size: 12px;
  }

  &__delete-btn {
    color: var(--error-color);
    font-size: 16px;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      color: var(--error-color);
      opacity: 0.8;
      transform: scale(1.1);
    }
  }

  &__resend-count {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: var(--text-regular);
  }

  &__description {
    font-size: 14px;
    color: var(--text-primary);
    font-weight: 500;
    margin-bottom: 12px;
    line-height: 1.5;
  }

  &__meta-row {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    font-size: 12px;
    color: var(--text-regular);
  }

  &__meta {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--text-regular);
  }

  &__judge {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid var(--border-lighter);
  }
}

.judge-section {
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }

  &__title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 8px;

    i {
      color: var(--primary-color);
    }
  }

  &__content {
    padding-left: 20px;
  }
}

.judge-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 6px 0;
  font-size: 12px;
  line-height: 1.6;

  &__icon {
    flex-shrink: 0;
    margin-top: 2px;
    font-size: 14px;
  }

  &__text {
    flex: 1;
    color: var(--text-primary);
  }

  &--success {
    .judge-item__icon {
      color: var(--success-color);
    }
  }

  &--fail {
    .judge-item__icon {
      color: var(--error-color);
    }
    .judge-item__text {
      color: var(--error-color);
    }
  }

  &--judging {
    .judge-item__icon {
      color: var(--warning-color);
    }
  }
}

:deep(.el-step__title) {
  font-size: 13px;
  font-weight: 500;
  line-height: 24px;
}

:deep(.el-step__description) {
  padding-right: 0;
  margin-bottom: 5px;
}

:deep(.el-step.is-vertical .el-step__line) {
  width: 2px;
  left: 11px;
}

:deep(.el-step__head) {
  display: flex;
  justify-content: center;
  width: 18px;
  .el-step__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    border-radius: 4px;
    background: var(--fill-base);
    border: 2px solid var(--border-lighter);
    font-size: 12px;
    font-weight: 500;
    line-height: 18px;
  }
}
</style>
