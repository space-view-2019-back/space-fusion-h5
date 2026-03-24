<template>
  <!--
    curve-charts 组件整体容器，ref="ChartRef" 用于后续动态获取高度，实现自适应布局。
  -->
  <div class="curve-charts" ref="ChartRef">
    <div class="h-full w-full overflow-auto">
      <!--
        如果当前分组为“全部”，则遍历所有分组数据，渲染多个 Chart 组件。
        每个 Chart 组件对应一个分组。
      -->
      <div
        class="chart-container"
        v-if="PQStore.currentGroup && PQStore.currentGroup == '全部'"
      >
        <Chart
          v-for="item in PQStore.tableData"
          :key="item.value"
          class="chart-component"
          :groupName="item.value"
          :height="height"
          :class="{ 'use-vxe-loading': loading }"
        />
      </div>
      <!--
        否则只渲染当前选中的分组对应的 Chart 组件。
      -->
      <div
        v-else-if="currentGroup"
        class="h-full w-full"
        :class="{ 'use-vxe-loading': loading }"
      >
        <Chart
          class="chart-component"
          :groupName="currentGroup"
          :height="height"
        />
      </div>
    </div>

    <!-- 加载动画（可选） -->
    <!-- <Skeleton width="100%" height="100%"/> -->
  </div>
</template>

<script setup lang="ts">
// 引入自适应高度 hook
import { useElementSize } from '@vueuse/core'
// lodash 的防抖函数，用于优化高频操作
import { debounce } from 'lodash-es'
// Sortable.js 用于实现拖拽排序
import Sortable from 'sortablejs'

import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  watchEffect,
} from 'vue'

// 查询历史遥测数据的 API
import { queryHistoryTelemetryApi } from '@/api/sat-telemetry/TelemetryFrameModel'
// 参数查询相关的全局 store
import { useAppStore, useParamQueryStore } from '@/store'
import { formatByDefault } from '@/utils/dateUtils'
import Bus from '@/utils/eventbus'

// 单个曲线图表组件
import Chart from './Chart.vue'

// 曲线图表容器的 DOM 引用，用于获取高度
const ChartRef = ref()
// 动态获取容器高度，实现自适应
const { height } = useElementSize(ChartRef)

// 全局 store 实例
const PQStore = useParamQueryStore()
const app = useAppStore()

// 计算当前选中的分组对象（非“全部”时）
const currentGroup = computed(() => {
  return (
    PQStore.tableData.find((item) => item.value == PQStore.currentGroup)
      ?.label || ''
  )
})

/**
 * 拖拽排序功能
 * 仅在“全部”分组下，允许用户拖动各个分组的曲线图表进行排序。
 */
const setSortable = () => {
  // 等待 chart-container 渲染完成
  if (!document.querySelector('.curve-charts .chart-container')) {
    return setTimeout(() => {
      setSortable()
    }, 100)
  }
  // 初始化 Sortable 实例，绑定到 chart-container
  var sortable = new Sortable(
    document.querySelector('.curve-charts .chart-container') as HTMLElement,
    {
      animation: 400, // 拖拽动画时长
      handle: '.grouping-name', // 仅允许通过分组名拖拽
    }
  )
}

// 查询参数（如时间范围等）
const query = ref()
// 加载状态
const loading = ref(false)

/**
 * 获取曲线图表数据
 * 1. 仅在 query.value 存在时发起请求。
 * 2. 查找“全部”分组，批量请求所有参数的历史数据。
 * 3. 请求完成后关闭 loading。
 */
const getChartData = async () => {
  if (!query.value) {
    return
  }
  loading.value = true
  try {
    // 查找“全部”分组，批量获取所有参数 ID
    const paramAll = PQStore.tableData.find((i) => i.value == '全部')

    console.log(paramAll, 'paramAll')

    if (paramAll) {
      const ids = paramAll.tableData
        .filter((i: any) => i.k != '-101')
        .map((i: { v: string }) => i.v)

      const algorithmIds = paramAll.tableData
        .filter((i: any) => i.k == '-101')
        .map((i: { v: string }) => i.v)

      if (!ids.length && !algorithmIds.length) {
        return
      }

      const start = new Date(query.value.time[0])
      const end = new Date(query.value.time[1])
      // 发起历史遥测数据查询
      const res = await queryHistoryTelemetryApi({
        satelliteId: app.satellite?.id || '',
        paramIds: ids,
        algorithmParamIds: algorithmIds,
        paramTypes: query.value.paramTypes,
        timeType: 2,
        searchTimeRange: [formatByDefault(start), formatByDefault(end)],
      })

      // 将数据存储到 store 的 chartDataMap 中（会先清空原有数据）
      PQStore.setChartDataMap(res.info || {})

      console.log(PQStore.chartDataMap, 'PQStore.chartDataMap')

      Bus.$emit('refresh')
    }
  } catch (error) {
    console.log('🚀 ~ getChartData ~ error:', error)
  } finally {
    loading.value = false
  }
}

// 监听 tableData 变化，自动获取曲线数据
// watch(
//   [() => PQStore.tableData],
//   () => {
//     console.log('PQStore.tableData---------- 执行了 ')

//     getChartData()
//   },
//   {
//     immediate: true, // 首次立即执行
//   }
// )

// 监听显示类型和分组变化，切换到“全部”时启用拖拽
watchEffect(() => {
  if (PQStore.showDataQueryType == 'chart') {
    if (PQStore.currentGroup == '全部') {
      setSortable()
    }
  }
})

// 组件挂载时，监听全局事件总线，响应外部查询请求
onMounted(() => {
  // 使用防抖优化高频查询
  const debouncedGetData = debounce(getChartData, 100)
  Bus.$on('queryHistoryTelemetryChart', (search: any) => {
    query.value = search
    debouncedGetData()
  })
})
onBeforeUnmount(() => {
  // 组件卸载时移除事件监听，防止内存泄漏
  Bus.$off('queryHistoryTelemetryChart')
  // 清空图表数据，释放内存
  PQStore.clearChartDataMap()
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
      background-color: var(--fill-base);

      &::before {
        z-index: 10 !important;
      }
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
