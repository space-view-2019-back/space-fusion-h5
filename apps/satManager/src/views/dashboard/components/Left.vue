<template>
  <div>
    <div
      class="left-container"
      :class="{ 'hidden-left': !isShowKeyInformations }"
    >
      <!-- TODO: 需要迁移以下组件 -->
      <!-- 卫星统计 -->
      <sat-statistic :totalInfo="totalInfo" />
      <!-- 关键信息 -->
      <title-box iconUrl="key" titleCn="关键信息" titleEn="Key Messages" />
      <!-- 状态总览 -->
      <status-overview :overview="overview" />
      <!-- 卫星信息 -->
      <key-information
        ref="keyInformationRef"
        class="key-information"
        :key-informations="keyInformations"
        :satellite-options="satelliteOptions"
        @mouse-over="isAutoFocus = false"
        @mouse-out="isAutoFocus = true"
        @curve-query="curveQuery"
      />
      <!-- 报警信息图表 -->
      <alarm-chart />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'

import { getRandomId } from '@monorepo/utils'

import { useAppStore } from '@/store'
import { useMonitorCenterStore } from '@/store/modules/monitorCenter'
import eventbus from '@/utils/eventbus'
import { dingApi, paramApi, satelliteApi } from '@/utils/generatedRequest'

import AlarmChart from './AlarmChart.vue'
import KeyInformation from './KeyInformation.vue'
import SatStatistic from './SatStatistic.vue'
import StatusOverview from './StatusOverview.vue'
import TitleBox from './TitleBox.vue'

const appStore = useAppStore()
const totalInfo = ref<any>({
  runCount: 0,
  runTime: '0',
  runTime0: '-',
  runTime1: '-',
  satelliteList: [],
  totalCount: 0,
  totalTime: '0',
  totalTime0: '-',
  totalTime1: '-',
})

const isExit = ref(false)

const monitorCenterStore = useMonitorCenterStore()
const isShowKeyInformations = computed(
  () => monitorCenterStore.isShowKeyInformations
)
const showTransitInformation = computed(
  () => monitorCenterStore.showTransitInformation
)

const getTotalInfo = async () => {
  while (!isExit.value) {
    const { status, data } = await satelliteApi.satelliteControllerTotalInfo()
    if (status === 200 && data.status) {
      totalInfo.value = data.info
      const [runTime0, runTime1] = conversionMinute(
        Number(totalInfo.value.runTime)
      )
      const [totalTime0, totalTime1] = conversionMinute(
        Number(totalInfo.value.totalTime)
      )
      totalInfo.value.runTime0 = runTime0
      totalInfo.value.runTime1 = runTime1
      totalInfo.value.totalTime0 = totalTime0
      totalInfo.value.totalTime1 = totalTime1
    }
    await new Promise((resolve) => setTimeout(resolve, 1000 * 60))
  }
}

/**
 * 分钟 转成 x年x天 x小时x分
 * @param { Number } minutes
 */
const conversionMinute = (minutes: number) => {
  const years = Math.floor(minutes / 60 / 24 / 365)
  const days = Math.floor((minutes - years * 60 * 24 * 365) / 60 / 24)
  const hours = Math.floor(
    (minutes - years * 60 * 24 * 365 - days * 60 * 24) / 60
  )
  const mins = minutes - years * 60 * 24 * 365 - days * 60 * 24 - hours * 60
  return [`${years}年${days}天`, `${hours}小时${mins}分`]
}
onMounted(() => {
  getTotalInfo()
})

const overview = ref<any[]>([
  {
    title: '正常',
    key: 'normalCount',
    value: 0,
  },
  {
    title: '警告',
    key: 'warningCount',
    value: 0,
  },
  {
    title: '异常',
    key: 'exceptionCount',
    value: 0,
  },
  {
    title: '故障',
    key: 'errorCount',
    value: 0,
  },
])

const route = useRoute()
const messageId2 = ref('')

const getOverview = async (satelliteIds: string[]) => {
  const _messageId = getRandomId()
  messageId2.value = _messageId
  while (!isExit.value && messageId2.value === _messageId) {
    if (showTransitInformation.value) {
      await new Promise((resolve) => setTimeout(resolve, 1000 * 12))
      continue
    }
    if (satelliteIds.length === 0) {
      overview.value.forEach((item) => {
        item.value = 0
      })
      await new Promise((resolve) => setTimeout(resolve, 1000 * 3))
      continue
    }
    const { status, data } = await paramApi.paramControllerGetParamTotal({
      satelliteIds: satelliteIds,
    })
    if (status === 200 && data.status) {
      overview.value.forEach((item) => {
        // @ts-ignore
        item.value = data.info?.[item.key]
      })
    }
    await new Promise((resolve) => setTimeout(resolve, 1000 * 12))
  }
}

const keyInformationRef = ref<InstanceType<typeof KeyInformation>>()

// KeyInformation 虚拟化后末尾行可能未渲染，DOM 查询失效，
// 改调组件暴露的 scrollToBottom（内部走 virtualizer.scrollToIndex）。
// 仅在有新数据到达时触发一次（见 startAutoGetUserMessage 的签名比对）；
// 原 5s 定时器无条件滚动，动态测高模式下 scrollToIndex 的 rAF 重试循环
// 会反复追逐抖动的 getTotalSize，与轮询全量重渲染叠加导致滚动条上下乱跳
const scrollBottom = () => {
  if (isAutoFocus.value) {
    nextTick(() => keyInformationRef.value?.scrollToBottom())
  }
}

const keyInformations = ref<any[]>([])
const satelliteOptions = computed(() => appStore.satelliteGroupCascader)
const isAutoFocus = ref(true)
const messageId1 = ref('')

// 消息列表签名：内容未变时不替换数组引用。
// 3s 轮询此前即使数据相同也全量替换，引发连锁反应：
// deep watch 全量重建 → 全部行重渲染 → innerHTML 重写 → 动态测高抖动
// → getTotalSize 波动 → phantom 高度与校正滚动使滚动条来回跳动
const messageSignature = (list: any[]) =>
  JSON.stringify(list.map((i) => [i.id, i.insertTime, i.content]))
const lastMessageSig = ref('')

const startAutoGetUserMessage = async (satelliteIds: string[]) => {
  const _messageId = getRandomId()
  messageId1.value = _messageId

  while (!isExit.value && messageId1.value === _messageId) {
    if (showTransitInformation.value) {
      await new Promise((resolve) => setTimeout(resolve, 1000 * 12))
      continue
    }
    if (satelliteIds.length === 0) {
      keyInformations.value = []
      lastMessageSig.value = ''
      await new Promise((resolve) => setTimeout(resolve, 1000 * 3))
      continue
    }
    const promise = await dingApi.dingControllerMessageList({
      satelliteIds: satelliteIds,
      menuId: route.meta.id,
    } as any)
    if (promise?.data?.status) {
      const list = promise.data.info || []
      const sig = messageSignature(list)
      // 签名相同则保持原数组引用，滚动条不再因“相同数据”抖动
      if (sig !== lastMessageSig.value) {
        lastMessageSig.value = sig
        keyInformations.value = list
        scrollBottom()
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 1000 * 3))
  }
}

const curveQuery = (item: any) => {
  eventbus.$emit('openAlarmChart', item)
}

onMounted(() => {
  eventbus.$on('satelliteSelectChange', (satelliteIds: string[]) => {
    startAutoGetUserMessage(satelliteIds)
    getOverview(satelliteIds)
  })
})

onBeforeUnmount(() => {
  isExit.value = true
})
</script>

<style lang="scss" scoped>
@use '../styles/hud-mixins' as m;

.left-container {
  position: fixed;
  left: 0px;
  top: 72px;
  padding: 16px 4px;
  margin: 16px;
  width: calc(360px - 4 * 2px);
  height: calc(100vh - 72px - 16 * 2px);
  z-index: 8;
  font-family: var(--hud-font-body);
  transition: left var(--hud-dur-slow) var(--hud-ease);
  // HUD：切角面板 + 蓝图微网格 + L 形角标（无 backdrop-filter）
  @include m.hud-panel(14px, left);
  @include m.hud-corners;
  // 入场（一次性 transform/opacity）
  animation: hud-in var(--hud-dur-slow) var(--hud-ease) 0.06s both;

  .key-information {
    width: 100%;
    height: calc(100% - 226px - 43px - 76px);
  }
}
.hidden-left {
  left: -400px;
  transition: left var(--hud-dur-slow) var(--hud-ease);
}
</style>
