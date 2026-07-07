<template>
  <div class="telemetry-frame-monitor">
    <el-splitter @resize-end="handleSplitterResizeEnd">
      <el-splitter-panel :resizable="false">
        <div class="main-area right-panel">
          <!-- 搜索面板 -->
          <SearchPanel />

          <!-- 表格 + 图表区域（可拖拽分隔） -->
          <div class="content-area">
            <el-splitter
              layout="vertical"
              @resize-end="handleSplitterResizeEnd"
            >
              <!-- 表格面板 -->
              <el-splitter-panel>
                <FrameTable />
              </el-splitter-panel>

              <!-- 图表面板（最小高度为0，可折叠） -->
              <el-splitter-panel :min="0" size="200px" collapsible>
                <FrameChart />
              </el-splitter-panel>
            </el-splitter>
          </div>
        </div>
      </el-splitter-panel>
    </el-splitter>
    <WebSocket
      v-if="isPageActive"
      ref="webSocket"
      pageName="遥测帧监视"
      :url="`${websocketUrl}/socket/ait-info`"
      :sleep="10000"
      @reconnect="reconnectSocket"
      @on-w-s-message="onWSMessage"
      @on-ws-open="reconnectSocket"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue'

import { usePaneActive } from '@/hooks/usePageActive'
import { usePaneContainerSize } from '@/hooks/usePaneContainerSize'

import FrameChart from './components/FrameChart.vue'
import FrameTable from './components/FrameTable.vue'
import SearchPanel from './components/SearchPanel.vue'
import { provideFrameChart } from './hooks/useChart'
import { useFrameMonitorWebSocket } from './hooks/table'
import { provideFrameTable } from './hooks/useTable'
import { WebSocket } from '@monorepo/ui'
import { isIPAddress } from '@monorepo/utils'

defineOptions({
  name: '遥测帧监视',
})

const { isPageActive } = usePaneActive()
const { containerSize } = usePaneContainerSize()

// 商密网环境使用VITE_APP_WEBSOCKET_SM_URL
const websocketUrl =
  import.meta.env.PROD && isIPAddress()
    ? import.meta.env.VITE_APP_WEBSOCKET_SM_URL
    : import.meta.env.VITE_APP_WEBSOCKET_URL

const { initTable, recalculateTable } = provideFrameTable()
const { resizeChart } = provideFrameChart()
const { onWSMessage, reconnectSocket, webSocket } = useFrameMonitorWebSocket()

// splitter 拖动结束时更新表格和图表
const handleSplitterResizeEnd = () => {
  recalculateTable()
  resizeChart()
}

const handleLayoutPaneResize = () => {
  recalculateTable()
  resizeChart()
}

watch(
  () => [containerSize.value.width, containerSize.value.height],
  () => {
    handleSplitterResizeEnd()
  }
)

onMounted(() => {
  initTable()
  setTimeout(() => resizeChart(), 300)
  window.addEventListener('layout-pane-resize', handleLayoutPaneResize)
})

onUnmounted(() => {
  window.removeEventListener('layout-pane-resize', handleLayoutPaneResize)
})

</script>
<style scoped lang="scss">
.telemetry-frame-monitor {
  height: 100%;
  width: 100%;
  min-height: 0;
  min-width: 0;
  box-sizing: border-box;
  background: var(--bg-page);

  :deep(.el-splitter-bar__dragger) {
    &::before {
      background-color: transparent !important;
    }
  }

  .left-panel {
    height: 100%;
    box-sizing: border-box;
    padding-right: 4px;
  }

  .main-area {
    height: 100%;
    width: 100%;
    min-height: 0;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .right-panel {
    box-sizing: border-box;
    padding-left: 0;
  }

  .content-area {
    flex: 1;
    min-height: 0;
    overflow: hidden;
  }
}

// el-splitter 样式调整
:deep(.el-splitter-panel) {
  overflow: hidden;
}
</style>
