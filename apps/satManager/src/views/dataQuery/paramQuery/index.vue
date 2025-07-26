<template>
  <div class="data-query-search flex flex-col">
    <!-- 参数查询 -->
    <DataQuerySearch />

    <!-- 参数查询表格 -->
    <div v-if="queryType == 'table'" class="flex-1">
      <Table class="h-full" />
    </div>
    <!-- 曲线图表 -->
    <div
      class="mt-[8px] flex flex-1 flex-col overflow-hidden"
      v-else-if="queryType == 'chart'"
    >
      <div class="flex-1 overflow-hidden">
        <CurveCharts />
      </div>

      <!-- 图表参数控制 -->
      <div
        class="transition-all duration-[0.5s]"
        :class="{
          'h-[240px]': PQStore.tableExpand,
          'h-[0]': !PQStore.tableExpand,
        }"
      >
        <div class="flex pt-[8px]">
          <ConfigContent class="h-full w-[635px]" :height="228" />
          <paramControlTable class="h-full flex-1" :height="228" />
        </div>
      </div>
    </div>

    <!-- 数据查询配置曲线分组弹起 -->
    <div
      v-if="!PQStore.tableExpand && queryType == 'chart'"
      class="expand-btn absolute right-[50%] bottom-0 z-10 flex -translate-x-1/2 cursor-pointer items-center justify-center"
      @click="PQStore.setTableExpand"
    >
      <div class="expand-btn-icon rotate-90">
        <svg-icon
          class="top-1 left-1"
          icon-class="arrowtriangle"
          size="14px"
          color="#a9dfd8"
        />
      </div>
    </div>

    <!-- 区间查询 -->
    <div v-else-if="queryType == 'interval'" class="h-[calc(100%-60px)]">
      <ChartsInterval />
    </div>
  </div>
</template>

<script setup lang="ts">
// import { SvgIcon } from '@monorepo/svgIcon'
import { computed, onBeforeUnmount, onMounted, watchEffect } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'

import ConstellationPageHeader from '@/components/ConstellationPageHeader/index.vue'

import { useAppStore } from '@/store/modules/app'
import { useParamQueryHook } from '@/store/modules/paramQuery'

import ChartsInterval from './components/ChartsInterval.vue'
import ConfigContent from './components/ConfigContent.vue'
import CurveCharts from './components/CurveCharts.vue'
import paramControlTable from './components/ParamControlTable.vue'
import DataQuerySearch from './components/Search.vue'
import Table from './components/Table.vue'
import { deepGetHeight } from './hooks/index'

const PQStore = useParamQueryHook()
const app = useAppStore()

const queryType = computed(() => {
  return PQStore.showDataQueryType
})

onMounted(() => {
  app.setConstellationPageHeaderVisible(true)
  PQStore.setShowDataQueryType('table')
  window.addEventListener('resize', () => {
    deepGetHeight('data-query-charts')
  })
})

watchEffect(() => {
  if (PQStore.showDataQueryType) {
    deepGetHeight('data-query-charts')
  }
})

onBeforeUnmount(() => {
  // 清空
  PQStore.setShowDataQueryType('table')
  PQStore.setTableData([])
})
</script>

<style scoped lang="scss">
.data-query-search {
  width: 100%;

  #data-query-search-tabs {
    :deep(.p-tablist) {
      min-height: 32px !important;
      max-height: 32px !important;
      background-color: var(--bg-page) !important;
      // transform: none !important;
    }

    :deep(.p-tabpanels) {
      padding: 12px !important;
      background-color: var(--p-searchBar-background);
      border: 1px solid #565656 !important;
      border-top: 0 !important;
      border-bottom-right-radius: 12px;
      border-bottom-left-radius: 12px;

      .p-tabpanel {
        height: 100%;
      }
    }

    :deep(.p-tablist-tab-list) {
      background-color: #232227 !important;
      border-bottom: 0 !important;

      .p-tab {
        background-color: var(--bg-page) !important;
        border: 1px solid #555 !important;
      }

      .p-tab-active {
        span {
          color: var(--primary-color) !important;
        }
      }
    }
  }

  .p-tabs {
    height: auto !important;
  }

  :deep(.p-tablist-active-bar) {
    height: 3px;
    background: linear-gradient(to right, #a8ded7, #5c7a76);
  }

  :deep(.p-tablist-tab-list) {
    background-color: var(--bg-page) !important;
    border-bottom: 0 !important;

    .p-tab {
      all: unset;
      padding: 6px 16px;
      margin-right: 8px;
      cursor: auto;
      cursor: pointer;
      background-color: var(--bg-page) !important;
      // border: 1px solid #555 !important;
      // border-bottom: 1px solid #555 !important;
      border-top-left-radius: 12px;
      border-top-right-radius: 12px;

      span {
        color: var(--primary-color) !important;
      }

      .clear {
        &:hover {
          color: #a9dfd8 !important;
        }
      }
    }

    .p-tab-active {
      span {
        color: var(--primary-color) !important;
      }
    }
  }

  .expand-btn {
    width: 48px;
    height: 13px;
    cursor: pointer;
    background-color: #3d3c40;
    border-radius: 24px;
  }
}
</style>
