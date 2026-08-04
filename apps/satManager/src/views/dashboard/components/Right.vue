<template>
  <div
    class="right-container"
    :class="{ 'hidden-right': !isShowKeyInformations }"
  >
    <!-- TODO: 需要迁移以下组件 -->
    <title-box
      iconUrl="transit"
      titleCn="过境圈次信息"
      titleEn="Satellite list of Constellation"
    />
    <!-- 多星过境统计 -->
    <div class="multiple-transit-statistics" v-if="!isSingleTransitDetails">
      <transit-statistics class="transit-statistics" :statistics="statistics" />
      <div
        ref="informationScrollContainerRef"
        class="information-scroll-container"
        @mouseover="isAutoFocus = false"
        @mouseout="isAutoFocus = true"
      >
        <div
          :style="{ height: `${transitVirtualizer.getTotalSize()}px` }"
          class="relative"
        >
          <div
            v-for="virtualRow in transitVirtualizer.getVirtualItems()"
            :key="virtualRow.key"
            :style="{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualRow.size}px`,
              transform: `translateY(${virtualRow.start}px)`,
            }"
          >
            <transit-information
              :serial="virtualRow.index"
              :key="virtualRow.index"
              showTopInfo
              :transitDetails="transitDetailsArr[virtualRow.index]"
              @go-single-transit-details="
                goSingleTransitDetails(transitDetailsArr[virtualRow.index])
              "
              @locate="onLocateSatellite(transitDetailsArr[virtualRow.index])"
            />
          </div>
        </div>
      </div>
    </div>
    <!-- 单星详情 -->
    <SingleSatelliteTransit
      v-else
      :transitDetailsArr="getSingleTransitDetailsArr"
      :currentPlan="currentPlan"
      @go-multiple-transit-details="goMultipleTransitDetails"
    />
    <WebSocket
      ref="webSocket"
      :pageName="'[指令发送]'"
      url="socket/sat-info"
      @reconnect="reconnectSocket"
      @on-w-s-message="onWSMessage"
      @on-ws-open="reconnectSocket"
    />
  </div>
</template>

<script setup lang="ts">
import { useVirtualizer } from '@tanstack/vue-virtual'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'

import { WebSocket } from '@monorepo/ui'
import { getRandomId } from '@monorepo/utils'

import { useInstructionSendStore } from '@/store/modules/InstructionSend'
import { useMonitorCenterStore } from '@/store/modules/monitorCenter'
import eventbus from '@/utils/eventbus'
import { telemetryPlanApi } from '@/utils/generatedRequest'

import { useTableWebSocket } from '../hooks'
import { isActiveTransit } from '../hooks/transitStation'
import SingleSatelliteTransit from './SingleSatelliteTransit.vue'
import TitleBox from './TitleBox.vue'
import TransitInformation from './TransitInformation.vue'
import TransitStatistics from './TransitStatistics.vue'

const monitorCenterStore = useMonitorCenterStore()
const route = useRoute()
const isShowKeyInformations = computed(
  () => monitorCenterStore.isShowKeyInformations
)
const showTransitInformation = computed(
  () => monitorCenterStore.showTransitInformation
)

const { onWSMessage, reconnectSocket, webSocket } = useTableWebSocket()

const instructionSendStore = useInstructionSendStore()

const isExit = ref(false)
const isAutoFocus = ref(true)

const currentPlan = ref<any>(null)

const isSingleTransitDetails = ref(false)
const statistics = ref<any[]>([
  {
    title: '已过境',
    key: 'endCount',
    value: null,
  },
  {
    title: '过境中',
    key: 'startCount',
    value: null,
  },
  {
    title: '即将过境',
    key: 'soonStartCount',
    value: null,
  },
  {
    title: '未过境',
    key: 'unStartCount',
    value: null,
  },
])

const transitDetailsArr = ref<any[]>([])

/**
 * 过境 → 3D 交互链路桥接：上一次发射的活跃圈次 id 签名（排序 join）。
 * 活跃集合 = 已实际开始且未实际结束的圈次（isActiveTransit）；
 * 仅当签名变化时发射 transitActiveChange，避免 3s 轮询重复打扰订阅方
 */
const lastActiveSig = ref('')

const informationScrollContainerRef = ref<HTMLElement>()

const transitVirtualizer = useVirtualizer({
  get count() {
    return transitDetailsArr.value.length
  },
  getScrollElement: () => informationScrollContainerRef.value || null,
  estimateSize: () => 68,
  overscan: 3,
})

const getSingleTransitDetailsArr = computed(() => {
  if (currentPlan.value?.id) {
    return transitDetailsArr.value.filter((e) => e.id === currentPlan.value?.id)
  } else {
    return transitDetailsArr.value
  }
})

const messageId = ref('')
const getTelemetryPlanTotal = async (satelliteIds: string[]) => {
  const _messageId = getRandomId()
  messageId.value = _messageId

  while (!isExit.value && messageId.value === _messageId) {
    if (showTransitInformation.value) {
      await new Promise((resolve) => setTimeout(resolve, 1000 * 3))
      continue
    }
    if (satelliteIds.length === 0) {
      transitDetailsArr.value = []
      statistics.value.forEach((e) => {
        e.value = 0
      })
      // 过境 → 3D 交互链路桥接：卫星清空视同活跃集合为空，
      // 按 §3 契约签名变化即 emit（关闭自动并选的地面站）
      if (lastActiveSig.value) {
        lastActiveSig.value = ''
        eventbus.$emit('transitActiveChange', [])
      }
      await new Promise((resolve) => setTimeout(resolve, 1000 * 3))
      continue
    }
    const promise =
      await telemetryPlanApi.telemetryPlanControllerGetTelemetryPlanTotal({
        satelliteIds: satelliteIds,
        menuId: route.meta.id,
      } as any)

    if (promise?.data?.status) {
      transitDetailsArr.value = promise.data.info?.planList || []

      statistics.value.forEach((e) => {
        // @ts-ignore
        e.value = promise.data.info?.[e.key] || 0
      })

      // 过境 → 3D 交互链路桥接：派生活跃集合，与上次签名 diff 后发射
      // （含"过境结束→发射不含该项的数组"与"全部结束→emit []"路径）
      const activeItems = transitDetailsArr.value
        .filter(isActiveTransit)
        .map((p: any) => ({
          id: p.id,
          satelliteId: p.satelliteId,
          satelliteName: p.satelliteName,
          stationInfo: p.stationInfo,
        }))
      const sig = activeItems
        .map((a) => a.id)
        .sort()
        .join(',')
      if (sig !== lastActiveSig.value) {
        lastActiveSig.value = sig
        eventbus.$emit('transitActiveChange', activeItems)
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 1000 * 3))
  }
}

/**
 * 查找首条无实际结束时间的过境项
 */
const findTargetTransitIndex = (): number => {
  const list = transitDetailsArr.value
  if (!list.length) return -1

  return list.findIndex((item) => !item.actualEndTime)
}

const startAutoFocusOnTransiting = async () => {
  while (!isExit.value) {
    if (showTransitInformation.value) {
      await new Promise((resolve) => setTimeout(resolve, 5000))
      continue
    }
    if (isAutoFocus.value) {
      const targetIdx = findTargetTransitIndex()
      if (targetIdx !== -1) {
        transitVirtualizer.value.scrollToIndex(targetIdx, {
          align: 'start',
          behavior: 'smooth',
        })
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 5000))
  }
}

onMounted(() => {
  eventbus.$on('satelliteSelectChange', (satelliteIds: string[]) => {
    getTelemetryPlanTotal(satelliteIds)
  })

  setTimeout(() => {
    startAutoFocusOnTransiting()
  }, 4000)
})

onBeforeUnmount(() => {
  isExit.value = true
  messageId.value = ''
  eventbus.$off('satelliteSelectChange')
})

/**
 * ⌖ 定位桥接（spec sat-locate §2）：eventbus 发射给 EarthView
 * （相机转向对准 + 聚焦）。一次性动作走 eventbus，不落 store 状态位
 */
const onLocateSatellite = (item: any) => {
  if (item?.satelliteId) {
    eventbus.$emit('locateSatellite', item.satelliteId)
  }
}

/**
 * 切换到单星详情
 */
const goSingleTransitDetails = (item: any) => {
  currentPlan.value = item
  instructionSendStore.setCurrentPlan(item)
  reconnectSocket()
  isSingleTransitDetails.value = true
}

onMounted(() => {
  eventbus.$on('reconnectSocket', () => {
    instructionSendStore.setCurrentPlan(currentPlan.value)
    reconnectSocket()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('reconnectSocket')
})

const goMultipleTransitDetails = () => {
  currentPlan.value = null
  isSingleTransitDetails.value = false
}
</script>

<style lang="scss" scoped>
@use '../styles/hud-mixins' as m;

.right-container {
  position: fixed;
  right: 0px;
  top: 72px;
  padding: 16px 4px;
  margin: 16px;
  width: calc(400px - 4 * 2px);
  height: calc(100vh - 72px - 16 * 2px);
  z-index: 9;
  font-family: var(--hud-font-body);
  transition: right var(--hud-dur-slow) var(--hud-ease);
  // HUD：切角面板 + 蓝图微网格 + 左缘测量轨 + L 形角标（无 backdrop-filter）
  @include m.hud-panel(14px, left);
  @include m.hud-corners;
  // 入场（与左栏错峰）
  animation: hud-in var(--hud-dur-slow) var(--hud-ease) 0.14s both;

  .placeholder {
    padding: 20px;
    color: var(--hud-text-hi);
    text-align: center;
  }
  .multiple-transit-statistics {
    height: calc(100% - 43px);
    .information-scroll-container {
      width: 100%;
      height: calc(100% - 76px - 8px);
      overflow: auto;
      @include m.hud-scrollbar;
    }
  }
}
.hidden-right {
  right: -400px;
  transition: right var(--hud-dur-slow) var(--hud-ease);
}
</style>
