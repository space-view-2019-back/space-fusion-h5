<template>
  <div class="telemetry h-full w-full bg-(--bg-page)">
    <div class="flex h-full w-full">
      <Splitter
        class="flex w-full items-center"
        ref="splitterRef"
        @resizeend="onResizeEnd"
      >
        <SplitterPanel id="telemetry-parameter-content" :size="tableSize">
          <div class="h-full">
            <!-- 实时遥测帧柱状图 -->
            <div class="max-h-[278px]">
              <TelemetryFrame
                ref="splitterPanelRef"
                :data="telemetryFrameData"
                :systemTime="app.systemTime"
                :isPlanSelect="false"
                :isStationSelect="false"
                :defaultShowChartPanel="false"
                :showCollapseBtn="true"
                :expandHeight="238"
              />
            </div>

            <TelemetryParameter
              class="mt-[8px] rounded-[12px] border border-(--border-dark)"
              :style="{ height: tableHeight + 'px' }"
              :tableHeight="tableHeight"
              :tableWidth="panelWidth"
            />
          </div>
        </SplitterPanel>
        <SplitterPanel :size="chartGroupSize" id="chart-grouping">
          <div class="h-full">
            <!-- 图表分组 -->
            <ChartGrouping
              v-show="isShowCurveGroup"
              class="overflow-hidden"
              @curve-group-length="curveGroupLength"
            />
          </div>
        </SplitterPanel>
      </Splitter>
    </div>

    <!-- 收藏 -->
    <CollectDialog />

    <!-- 设置收藏分组弹窗 -->
    <SetCurveGroupDialog />

    <WebSocket
      ref="webSocket"
      :pageName="'[实时遥测]'"
      url="socket/sat-info"
      @reconnect="onRealTimeReconnectSocket"
      @on-w-s-message="onRealTimeWSMessage"
      @on-ws-open="onRealTimeReconnectSocket"
    />
  </div>
</template>

<script setup lang="ts">
// import TelemetryFrame from './components/TelemetryFrame.vue'
import TelemetryFrame from '@satManager/components/TelemetryFrame/index.vue'
import { useElementSize } from '@vueuse/core'
import { Splitter, SplitterPanel } from 'primevue'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { WebSocket } from '@monorepo/ui'

import { useAppStore, useRealTimeTelemetryStore } from '@/store'

import ChartGrouping from './components/ChartGrouping.vue'
import CollectDialog from './components/CollectDialog.vue'
import PackageList from './components/PackageList.vue'
// import ConstellationParam from './components/ConstellationParam.vue'
import SetCurveGroupDialog from './components/SetCurveGroupDialog.vue'
import TelemetryParameter from './components/TelemetryParameter.vue'
import { useQueryAuthedParamGroup } from './hooks/index'
import { useSplitter } from './hooks/splitter'
import { useTelemetryFrameWebsocket } from './hooks/TelemetryFrame'
import { useSystemTime } from './hooks/useSystemTime'

const app = useAppStore()

// 拖拽面板
const {
  splitterRef,
  tableSize,
  chartGroupSize,
  leftPanelSize,
  onResizeEnd,
  chartLength,
  curveGroupLength,
} = useSplitter()

// 表格高度
const splitterPanelRef = ref(null)
const { height: panelHeight, width: panelWidth } =
  useElementSize(splitterPanelRef)
const tableHeight = computed(() => {
  return app.containerSize.height - panelHeight.value - 25
})

const isShowCurveGroup = computed(() => {
  return app.containerSize.width > panelWidth.value + 40
})

// 获取系统时间
useSystemTime()

const {
  onWSMessage: onRealTimeWSMessage,
  reconnectSocket: onRealTimeReconnectSocket,
  socketData: realTimeData,
  webSocket,
} = useTelemetryFrameWebsocket()

const RTTStore = useRealTimeTelemetryStore()
const telemetryFrameData = computed(() => {
  return {
    chartData: realTimeData.value,
    telemetryPlan: RTTStore.lastTelemetryPlan,
  }
})

watch([() => app.satellite?.id], () => {
  if (!app.satellite?.id) {
    return
  }
  sessionStorage.removeItem('collect-group')
})

// 获取收藏参数
useQueryAuthedParamGroup()

// 处理页面刷新/关闭时清除 collect-group
const handleBeforeUnload = () => {
  sessionStorage.removeItem('collect-group')
}

onMounted(() => {
  app.setConstellationPageHeaderVisible(true)
  window.addEventListener('beforeunload', handleBeforeUnload)
})
onBeforeUnmount(() => {
  app.setConstellationPageHeaderVisible(false)
  sessionStorage.removeItem('collect-group')
  window.removeEventListener('beforeunload', handleBeforeUnload)
})
</script>

<style scoped lang="scss">
.p-splitter {
  height: 100%;
  background-color: var(--bg-page) !important;
  border: none !important;

  :deep(.p-splitterpanel) {
    height: 100%;
  }

  :deep(.p-splitter-gutter) {
    width: 8px !important;
    height: 40px !important;
    line-height: 40px;
    cursor: col-resize;
    background-color: var(--bg-page) !important;
    border-radius: 8px;
    transform: translateX(-50%) scale(1.5);
    border: 1px solid var(--border-dark);

    &::after {
      display: block;
      height: 40px;
      content: url('@/assets/images/splitter.png');
      transform: scale(0.7);
    }
  }
}
</style>
