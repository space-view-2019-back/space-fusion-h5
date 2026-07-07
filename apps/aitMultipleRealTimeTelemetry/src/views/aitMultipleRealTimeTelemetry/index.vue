<template>
  <div class="ait-multiple-monitor">
    <el-splitter>
      <el-splitter-panel :min="0" size="280px" collapsible :resizable="false">
        <div class="left-panel">
          <PackageList @change="handlePackageListChange" />
        </div>
      </el-splitter-panel>
      <el-splitter-panel :resizable="false">
        <div class="right-panel">
          <DragSplit :selectedParams="selectedParams" />
        </div>
      </el-splitter-panel>
    </el-splitter>
  </div>
  <!-- <Test /> -->
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

import { useAppStore } from '@/store'
import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

import DragSplit from './components/DragSplit.vue'
import PackageList from './components/PackageList.vue'

defineOptions({
  name: 'AIT多星遥测',
})

const app = useAppStore()
const AITStore = aitMultipleRealTimeTelemetryStore()
// 存储选中的参数列表
const selectedParams = ref<string[]>([])

// 处理 PackageList 选中变化
const handlePackageListChange = (params: string[]) => {
  console.log('父组件接收到选中的参数:', params)
  selectedParams.value = params
}

onBeforeUnmount(() => {
  // 设置导航栏可见
  app.setConstellationPageHeaderVisible(false)
  // 设置卫星多选
  app.setSatelliteMultiSelect(false)
  // 清空已选的包参数
  AITStore.setSelectedPackages([])
})
</script>

<style scoped lang="scss">
:deep(.el-splitter-bar__dragger) {
  width: 8px !important;
  &::before {
    background-color: transparent !important;
  }
}

.ait-multiple-monitor {
  height: 100%;
  width: 100%;
  min-height: 0;
  min-width: 0;
  background: var(--bg-page);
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
  box-sizing: border-box;
}

:deep(.el-splitter-panel) {
  overflow: hidden;
}

:deep(.el-tabs__nav-wrap::after) {
  background-color: transparent !important;
}

:deep(.vxe-table--render-wrapper) {
  .vxe-table--header-wrapper {
    background-color: var(--tb-bg-page) !important;
    .vxe-table--column {
      border-bottom: 1px solid var(--border-dark);
    }
  }

  // color: var(--text-primary);
  font-size: var(--text-12);
  background-color: var(--tb-bg-page) !important;
  .vxe-header--column {
    background-color: var(--tb-bg-page) !important;
  }
  .vxe-table--header-inner-wrapper {
    background-color: var(--tb-bg-page) !important;
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--tb-bg-page) !important;
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }

  .vxe-table--body-wrapper {
    background-color: var(--tb-bg-page) !important;
  }
}
</style>
