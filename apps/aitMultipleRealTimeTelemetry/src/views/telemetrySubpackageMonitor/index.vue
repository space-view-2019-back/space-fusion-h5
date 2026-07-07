<template>
  <div class="telemetry-subpackage-monitor">
    <el-splitter>
      <el-splitter-panel :min="0" size="280px" collapsible :resizable="false">
        <div class="left-panel">
          <PackageList />
        </div>
      </el-splitter-panel>
      <el-splitter-panel :resizable="false">
        <div class="right-panel">
          <div class="main-content">
            <Search />
            <SubpackageParamTable />
          </div>
        </div>
      </el-splitter-panel>
    </el-splitter>
    <WebSocket
      v-if="isPageActive"
      ref="webSocket"
      pageName="分包监视"
      :url="`${websocketUrl}/socket/ait-info`"
      :sleep="10000"
      @reconnect="reconnectSocket"
      @on-w-s-message="onWSMessage"
      @on-ws-open="reconnectSocket"
    />
  </div>
</template>

<script setup lang="ts">
import { WebSocket } from '@monorepo/ui'
import { isIPAddress } from '@monorepo/utils'

import { usePaneActive } from '@/hooks/usePageActive'

import PackageList from './components/PackageList.vue'
import Search from './components/Search.vue'
import SubpackageParamTable from './components/SubpackageParamTable.vue'
import { useSubpackageWebSocket } from './hooks/useSubpackageWebSocket'

// 商密网环境使用VITE_APP_WEBSOCKET_SM_URL
const websocketUrl =
  import.meta.env.PROD && isIPAddress()
    ? import.meta.env.VITE_APP_WEBSOCKET_SM_URL
    : import.meta.env.VITE_APP_WEBSOCKET_URL

const { onWSMessage, reconnectSocket, webSocket } = useSubpackageWebSocket()
const { isPageActive } = usePaneActive()

defineOptions({
  name: '遥测监视',
})
</script>

<style scoped lang="scss">
:deep(.el-splitter-bar__dragger) {
  &::before {
    background-color: transparent !important;
  }
}

.telemetry-subpackage-monitor {
  height: 100%;
  width: 100%;
  min-height: 0;
  min-width: 0;
  background: var(--bg-page);
}

.main-content {
  display: flex;
  height: 100%;
  width: 100%;
  min-height: 0;
  min-width: 0;
  flex-direction: column;
  gap: 8px;
}

:deep(.left-panel) {
  height: 100%;
  padding-right: 8px;
  box-sizing: border-box;
  border-radius: 8px;
  overflow: hidden;
}

:deep(.right-panel) {
  height: 100%;
  padding-left: 8px;
  box-sizing: border-box;
}

:deep(.el-splitter-panel) {
  overflow: hidden;
}
</style>
