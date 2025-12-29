<template>
  <div class="home-layout flex h-full overflow-hidden">
    <!-- 左侧树形结构 -->
    <div class="h-full w-[280px] shrink-0">
      <ModelTree :data="treeData" />
    </div>

    <!-- 右侧内容区域 -->
    <div
      class="home-container flex h-full flex-1 flex-col gap-[8px] overflow-hidden px-[8px]"
    >
      <!-- 上半部分：图表 -->
      <div class="flex h-[50%] min-h-0 flex-1 gap-[8px]">
        <!-- 线上型号情况统计 -->
        <OnlineModelPieChart :data="pieData" />

        <!-- 型号情况统计 -->
        <ModelStatisticsBarChart :data="barData" />
      </div>

      <!-- 下半部分：表格 -->
      <div class="flex h-[50%] min-h-0 flex-1 gap-[8px] overflow-hidden">
        <!-- 待检查数据 -->
        <CheckDataTable :data="checkData" />

        <!-- 型号实施情况统计 -->
        <ImplementationTable :data="implementData" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

import CheckDataTable from './components/CheckDataTable.vue'
import ImplementationTable from './components/ImplementationTable.vue'
import ModelStatisticsBarChart from './components/ModelStatisticsBarChart.vue'
import ModelTree from './components/ModelTree.vue'
import OnlineModelPieChart from './components/OnlineModelPieChart.vue'
import { useHomeData } from './hooks/useHomeData'

const { checkData, implementData, pieData, barData, treeData, fetchHomeData } =
  useHomeData()

onMounted(() => {
  fetchHomeData()
})
</script>

<style scoped lang="scss">
.home-container {
  background-color: var(--bg-page);

  :deep(.vxe-cell) {
    font-size: var(--text-12);
  }

  :deep(.vxe-table--render-wrapper) {
    .vxe-table--header-wrapper {
      background-color: var(--fill-base) !important;
      // border-top-left-radius: 8px;
      // border-top-right-radius: 8px;
    }

    color: var(--text-primary);
    .vxe-header--column {
      background-color: var(--fill-base) !important;
    }
    .vxe-table--layout-wrapper {
      background-color: transparent !important;
    }
    .vxe-table--header-inner-wrapper {
      background-color: var(--fill-base) !important;
    }
    .vxe-table--body-inner-wrapper {
      background-color: var(--fill-base) !important;
    }
    .vxe-table--scroll-y-virtual {
      display: none;
    }
  }
}
</style>
