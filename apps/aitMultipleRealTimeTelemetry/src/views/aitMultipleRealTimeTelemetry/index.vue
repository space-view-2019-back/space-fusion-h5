<template>
  <div class="flex h-full w-full gap-[8px] bg-(--bg-page)">
    <PackageList @change="handlePackageListChange" />
    <DragSplit :selectedParams="selectedParams" />
  </div>
  <!-- <Test /> -->
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

import { useAppStore } from '@/store'
import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

import DragSplit from './components/DragSplit.vue'
import PackageList from './components/PackageList.vue'

const app = useAppStore()
const AITStore = aitMultipleRealTimeTelemetryStore()
// 存储选中的参数列表
const selectedParams = ref<string[]>([])

// 处理 PackageList 选中变化
const handlePackageListChange = (params: string[]) => {
  console.log('父组件接收到选中的参数:', params)
  selectedParams.value = params
}

onMounted(() => {
  // 获取卫星组
  // AITStore.getSatelliteGroup()
})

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
