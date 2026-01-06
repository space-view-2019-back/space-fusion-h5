<template>
  <div
    class="surveillance-panel"
    :class="{ 'is-collapsed': isCollapsed }"
    ref="surveillancePanelRef"
  >
    <!-- 展开时的面板内容 -->
    <div class="panel-inner" v-show="!isCollapsed">
      <!-- <div
        class="toggle-btn absolute top-[10px] right-[10px] z-50"
        @click="toggleCollapse"
      >
        <Button link>
          <el-icon><CaretBottom /></el-icon>
        </Button>
      </div> -->

      <Tabs v-model="currentTab" @change="handleTabChange" class="h-full">
        <TabPane label="监视信息" name="1">
          <div class="h-full">
            <!-- 卫星列表 -->
            <div>
              <div
                class="flex h-[44px] w-full flex-nowrap items-center overflow-x-scroll overflow-y-hidden rounded-tl-[8px] rounded-tr-[8px] border-b border-(--border-dark) px-[10px] pt-[10px] pb-[8px] bg-(--tb-bg-page)"
              >
                <Checkbox
                  v-model="checkAll"
                  label="全选"
                  :indeterminate="isIndeterminate"
                  size="large"
                  v-if="selectedSatelliteList.length"
                  @change="changeAll"
                />

                <CheckboxGroup
                  v-model="checkedSatellite"
                  class="checkbox-group-wrapper flex w-full flex-nowrap overflow-x-scroll px-[20px]"
                  @change="handleCheckedCitiesChange"
                >
                  <Checkbox
                    v-for="value in selectedSatelliteList"
                    :key="value.value"
                    :label="value.label"
                    :value="value.value"
                  >
                    {{ value.label }}
                  </Checkbox>
                </CheckboxGroup>
              </div>
            </div>

            <!-- 表格 -->
            <div class="h-[calc(100%-38px)] w-full" ref="tableContainer">
              <vxe-table
                ref="TableRef"
                :data="surveillanceData"
                :height="surveillancePanelHeight - 84"
                :row-config="{ height: 30, isHover: true }"
                :auto-resize="false"
                :header-cell-config="{
                  height: 40,
                }"
                :scroll-y="{ enabled: true, gt: 1 }"
                border="none"
                show-overflow="tooltip"
              >
                <vxe-column
                  width="80"
                  align="center"
                  field="waterId"
                  title="id"
                ></vxe-column>
                <vxe-column
                  field="userName"
                  title="用户"
                  width="60"
                  align="center"
                ></vxe-column>
                <vxe-column
                  field="sendType"
                  title="发送类型"
                  width="80"
                  align="center"
                ></vxe-column>
                <vxe-column
                  field="starName"
                  title="卫星"
                  width="100"
                ></vxe-column>
                <vxe-column
                  field="commandCode"
                  title="指令代号"
                  width="80"
                ></vxe-column>
                <vxe-column
                  field="commandName"
                  title="指令名称"
                  minWidth="110"
                ></vxe-column>

                <vxe-column
                  field="commandDataBlock"
                  title="指令码"
                  minWidth="150"
                ></vxe-column>

                <vxe-column
                  field="preJudgeInfo"
                  title="前判信息"
                  minWidth="150"
                ></vxe-column>
                <vxe-column
                  field="postJudgeInfo"
                  title="后判信息"
                  minWidth="150"
                ></vxe-column>
                <vxe-column
                  field="cackDesc"
                  title="判读日志"
                  minWidth="150"
                ></vxe-column>
                <vxe-column
                  field="commandResult"
                  title="结果"
                  width="60"
                  align="center"
                >
                  <template #default="{ row }">
                    <div
                      v-if="!row.commandResult"
                      class="flex items-center justify-center"
                    >
                      <Tag type="info" size="small">-</Tag>
                    </div>
                    <div
                      v-else-if="row.commandResult == 48"
                      class="flex items-center justify-center"
                    >
                      <Tag type="success" size="small">成功</Tag>
                    </div>
                    <div v-else class="flex items-center justify-center">
                      <Tag type="danger" size="small">失败</Tag>
                    </div>
                  </template>
                </vxe-column>
                <vxe-column
                  field="sendCommandTime"
                  title="时间"
                  width="160"
                  align="center"
                ></vxe-column>
              </vxe-table>
            </div>
          </div>
        </TabPane>
        <TabPane label="常监视" name="2" :disabled="true"></TabPane>
        <TabPane label="帧中断报警" name="3" :disabled="true"></TabPane>
      </Tabs>
    </div>

    <!-- 收起状态下的展开按钮 -->
    <div class="expand-handle" v-show="isCollapsed" @click="toggleCollapse">
      <div class="expand-btn">
        <span>展开</span>
        <svg viewBox="0 0 1024 1024" width="12" height="12">
          <path d="M512 320l-384 384h768z" fill="currentColor"></path>
        </svg>
      </div>
    </div>

    <WebSocket
      ref="webSocket"
      pageName="AIT多星监视信息"
      :sleep="10000"
      :url="`${websocketUrl}/socket/ait-info`"
      @reconnect="reconnectSocket"
      @on-w-s-message="onWSMessage"
      @on-ws-open="reconnectSocket"
    />
  </div>
</template>
<script setup lang="ts">
import { CaretBottom, CaretTop } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import { VxeTableInstance } from 'vxe-table'
// 局部注册 vxe-table 组件，解决在 vue-drag-split 动态渲染环境中无法识别全局组件的问题
import { VxeColumn, VxeTable } from 'vxe-table'

import { computed, nextTick, ref, watch } from 'vue'

import {
  Button,
  Checkbox,
  CheckboxGroup,
  TabPane,
  Tabs,
  Tag,
  WebSocket,
} from '@monorepo/ui'
import { isIPAddress } from '@monorepo/utils'

import { useAppStore } from '@/store'
import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

import { useSurveillanceWebSocket } from '../hooks/useSurveillance'

// 商密网环境使用VITE_APP_WEBSOCKET_SM_URL
const websocketUrl =
  import.meta.env.PROD && isIPAddress()
    ? import.meta.env.VITE_APP_WEBSOCKET_SM_URL
    : import.meta.env.VITE_APP_WEBSOCKET_URL

// 定义 props 以接收来自 vue-drag-split 的参数
defineProps<{
  win?: any
}>()

const app = useAppStore()
const surveillancePanelRef = ref<HTMLElement>()
const tableContainer = ref<HTMLElement>()
const isCollapsed = ref(false)
const currentTab = ref('1')

const { height: surveillancePanelHeight } = useElementSize(surveillancePanelRef)

const AITStore = aitMultipleRealTimeTelemetryStore()
const {
  surveillanceData,
  onWSMessage,
  reconnectSocket,
  webSocket,
  checkedSatellite,
  checkedSatelliteList,
} = useSurveillanceWebSocket()

// 表格高度（监视面板高度270px - tabs头部高度约40px - 卫星列表38px）
const { height } = useElementSize(tableContainer)

const isFirst = ref(true)
const checkAll = ref(false)
const isIndeterminate = ref(true)
const changeAll = () => {
  isIndeterminate.value = false
  nextTick(() => {
    if (checkAll.value) {
      checkedSatellite.value = selectedSatelliteList.value.map((i) => i.value)
    } else {
      checkedSatellite.value = []
    }
  })
}

watch(
  [() => AITStore.selectedSatelliteList],
  () => {
    if (isFirst.value) {
      setTimeout(() => {
        checkAll.value = true
        changeAll()
      }, 200)
    }
  },
  {
    immediate: true,
  }
)

const TableRef = ref<VxeTableInstance>()

watch(
  [() => app.containerSize.width],
  debounce(() => {
    TableRef.value?.recalculate(true)
  }, 100)
)

const handleCheckedCitiesChange = (value: any[]) => {
  const checkedCount = value.length
  checkAll.value = checkedCount === selectedSatelliteList.value.length
  isIndeterminate.value =
    checkedCount > 0 && checkedCount < selectedSatelliteList.value.length
}

const currentPack = ref()
let timer: any
watch(
  [() => AITStore.selectedPackages, () => AITStore.selectedSatelliteList],
  () => {
    clearTimeout(timer)
    timer = setTimeout(() => {}, 100)
  },
  {
    deep: true,
    immediate: true,
  }
)

const selectedSatelliteList = computed(() => {
  if (!AITStore.selectedSatelliteList.length) {
    return []
  }

  // 去除没有包的卫星
  return AITStore.selectedSatelliteList
})

const handleTabChange = (tab: string) => {
  if (typeof tab == 'string') {
    currentTab.value = tab
  }
}

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

defineExpose({
  isCollapsed,
  collapsedHeight: 0,
  expandedHeight: 340, // Header(40) + Content(300)
})
</script>

<script lang="ts">
// 显式命名组件，确保在 vue-drag-split 动态渲染环境中可用
export default {
  name: 'Surveillance',
}
</script>

<style scoped lang="scss">
.surveillance-panel {
  width: 100%;
  height: 100%;

  background-color: var(--tb-bg-page);

  &.is-collapsed {
    height: 0;
    border: none;
    box-shadow: none;
    overflow: visible;
  }
}

.panel-inner {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

:deep(.el-tabs__header) {
  margin-bottom: 0 !important;
}

:deep(.el-tabs__content) {
  height: 100%;
  & > div {
    height: 100%;
  }
}

.checkbox-group-wrapper {
  overflow-x: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--fill-darker) var(--fill-light);
  overflow-y: hidden;
  margin-left: 10px;

  &::-webkit-scrollbar {
    width: 8px !important;
    height: 8px !important;
  }

  &::-webkit-scrollbar-track {
    background: var(--fill-light) !important;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: linear-gradient(
      135deg,
      var(--fill-darker) 0%,
      var(--border-dark) 100%
    ) !important;
    border-radius: 4px;
    transition: background 0.3s ease;

    &:hover {
      background: linear-gradient(
        135deg,
        var(--text-regular) 0%,
        var(--fill-darker) 100%
      ) !important;
    }
  }
}

.panel-header {
  height: 40px;
  min-height: 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  background: var(--fill-light) !important;
  border-bottom: 1px solid var(--border-dark);
  user-select: none;

  .header-left {
    display: flex;
    align-items: center;
    gap: 8px;

    .icon-indicator {
      width: 4px;
      height: 14px;
      background-color: var(--el-color-primary);
      border-radius: 2px;
    }

    .title {
      font-size: 14px;
      font-weight: 500;
      color: var(--text-primary);
    }
  }

  .header-right {
    cursor: pointer;
    display: flex;
    align-items: center;

    .action-btn {
      display: flex;
      padding: 4px;
      border-radius: 4px;
      color: var(--text-regular);
      transition: all 0.2s;

      &:hover {
        background-color: var(--fill-darker);
        color: var(--text-primary);
      }
    }
  }
}

.panel-content {
  flex: 1;
  background-color: var(--fill-base);
  overflow: hidden;
}

.content-wrapper {
  height: 100%;
  padding: 16px;
  color: var(--text-primary);
}

// 展开按钮容器（悬浮在底部）
.expand-handle {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 0;
  display: flex;
  justify-content: center;
  z-index: 101;
}

.expand-btn {
  position: absolute;
  bottom: -6px;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 20px;
  background-color: var(--fill-light);
  border: 1px solid var(--border-dark);
  border-bottom: none;
  border-radius: 8px 8px 0 0;
  cursor: pointer;
  color: var(--text-regular);
  font-size: 12px;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.2s;

  &:hover {
    color: var(--el-color-primary);
    background-color: var(--fill-base);
  }
}
</style>
