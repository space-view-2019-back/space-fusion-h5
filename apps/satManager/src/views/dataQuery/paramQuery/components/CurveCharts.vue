<template>
  <div class="curve-charts" ref="ChartRef">
    <div
      class="h-full w-full overflow-auto"
      :class="{ 'vxe-loading': loading }"
    >
      <div
        class="chart-container"
        v-if="PQStore.currentGroup && PQStore.currentGroup.value == '全部'"
      >
        <Chart
          v-for="item in PQStore.tableData"
          :key="item.value"
          class="chart-component"
          :groupName="item.value"
          :height="height"
        />
      </div>
      <div v-else-if="currentGroup" class="h-full w-full">
        <Chart
          class="chart-component"
          :groupName="currentGroup.value"
          :height="height"
        />
      </div>
    </div>

    <!-- 加载动画 -->
    <!-- <Skeleton width="100%" height="100%"/> -->
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import Sortable from 'sortablejs'

import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  watchEffect,
} from 'vue'

import { queryHistoryTelemetryApi } from '@/api/sat-telemetry/TelemetryFrameModel'
import { useParamQueryStore } from '@/store'
import { useAppStore } from '@/store/modules/app'
import { useParamQueryHook } from '@/store/modules/paramQuery'
import { formatByDefault } from '@/utils/dateUtils'
import Bus from '@/utils/eventbus'

import Chart from './Chart.vue'

const ChartRef = ref()
const { height } = useElementSize(ChartRef)

const PQStore = useParamQueryStore()
const app = useAppStore()

const currentGroup = computed(() => {
  return PQStore.tableData.find(
    (item) => item.value == PQStore.currentGroup.value
  )
})

/**
 * 拖拽
 */
const setSortable = () => {
  if (!document.querySelector('.curve-charts .chart-container')) {
    return setTimeout(() => {
      setSortable()
    }, 100)
  }
  var sortable = new Sortable(
    document.querySelector('.curve-charts .chart-container') as HTMLElement,
    {
      animation: 400,
      handle: '.grouping-name',
    }
  )
}

const query = ref()
const loading = ref(false)
const getChartData = async () => {
  if (!query.value) {
    return
  }
  loading.value = true
  try {
    const paramAll = PQStore.tableData.find((i) => i.value == '全部')
    if (paramAll) {
      const ids = paramAll.tableData.map((i: { v: string }) => i.v)
      const start = new Date(query.value.time[0])
      const end = new Date(query.value.time[1])
      const res = await queryHistoryTelemetryApi({
        satelliteId: app.satellite?.id || '',
        paramIds: ids,
        paramTypes: [1, 2],
        timeType: 2,
        searchTimeRange: [formatByDefault(start), formatByDefault(end)],
      })
    }
  } catch (error) {
    console.log('🚀 ~ getChartData ~ error:', error)
  } finally {
    loading.value = false
  }
}
watch(
  [() => PQStore.tableData],
  () => {
    getChartData()
  },
  {
    immediate: true,
  }
)
watchEffect(() => {
  if (PQStore.showDataQueryType == 'chart') {
    if (PQStore.currentGroup.value == '全部') {
      setSortable()
    }
  }
})

onMounted(() => {
  const debouncedGetData = debounce(getChartData, 100)
  Bus.$on('queryHistoryTelemetryChart', (search: any) => {
    query.value = search
    debouncedGetData()
  })
})
onBeforeUnmount(() => {
  Bus.$off('queryHistoryTelemetryChart')
})
</script>

<style scoped lang="scss">
.curve-charts {
  height: 100%;
  margin-bottom: 8px;

  .chart-container {
    display: flex;
    flex-wrap: wrap;
    width: 100%;
    height: 100%;

    .chart-component {
      /* 当只有一个组件时，宽度为100% */
      box-sizing: border-box;
      width: calc(50% - 4px); /* 默认情况下，每个组件宽度为25% */
      height: calc(50% - 4px);
    }

    .chart-component:only-child {
      width: 100%; /* 仅当只有一个组件时，宽度设为100% */
      height: 100%;
    }

    .chart-component:nth-child(2n + 1) {
      margin-right: 8px; /* 添加右边距 */
      margin-bottom: 8px; /* 添加下边距 */
    }
  }
}
</style>
