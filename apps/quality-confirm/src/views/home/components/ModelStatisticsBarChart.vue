<template>
  <div
    class="flex flex-[1.5] flex-col rounded-lg border border-(--border-lighter) bg-(--fill-base) p-4 shadow-sm"
  >
    <div class="chart-title mb-2">
      <div class="title-bar"></div>
      <span class="text-[16px] font-bold text-(--text-primary)">
        型号情况统计
      </span>
    </div>
    <div class="min-h-0 flex-1" ref="chartRef"></div>
  </div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import { useThemeStore } from '@common/store'
import { useAppStore } from '@quality/store'

import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps<{
  data: any
}>()

const themeStore = useThemeStore()
const app = useAppStore()
// 主题颜色配置
const themeColors = computed(() => {
  const isDark = themeStore.theme === 'dark'

  return {
    backgroundColor: isDark ? '#0e0f11' : '#f5f7fa',
    textColor: isDark ? '#ffffff' : '#333333',
    legendTextColor: isDark ? '#e7eff9' : '#333333',
    iconColor: isDark ? '#8e8e8e' : '#666666',
    tooltipBg: isDark ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.95)',
    downloadBg: isDark ? '#3d3c40' : '#f5f5f5',
    dataZoomBg: isDark ? '#242424' : '#f0f0f0',
    normalFrameColor: '#5bb1a6',
    errorFrameColor: '#f56c6c',
    abnormalFrameColor: '#feb85b',
    // 自定义补充颜色
    axisLineColor: isDark ? '#4B4B4B' : '#E0E6F1',
    barPlanning: isDark ? '#337ecc' : '#409EFF',
    barCollecting: isDark ? '#feb85b' : '#fee77f',
    barCompleted: isDark ? '#5bb1a6' : '#078a5a',
  }
})

const chartRef = ref<HTMLElement>()
let chart: echarts.ECharts | null = null

const initChart = () => {
  if (!chartRef.value || !props.data || !Array.isArray(props.data)) {
    // 清空图表数据
    chart?.dispose()
    chart = null
    return
  }

  // Dispose existing instance if any
  if (chart) {
    chart.dispose()
  }

  chart = echarts.init(chartRef.value)

  const colors = themeColors.value

  const option = {
    color: [colors.barPlanning, colors.barCollecting, colors.barCompleted],
    tooltip: {
      trigger: 'axis',
      backgroundColor: colors.tooltipBg,
      textStyle: {
        color: colors.textColor,
      },
      axisPointer: {
        type: 'shadow',
      },
      formatter: (params: any) => {
        if (!params || params.length === 0) return ''
        const dataIndex = params[0].dataIndex
        const item = props.data[dataIndex]
        const fullName = `${item.processPlanName}_${item.executionTitle}`
        let result = `<div style="font-weight:bold;margin-bottom:5px;">${fullName}</div>`
        params.forEach((param: any) => {
          result += `${param.marker} ${param.seriesName}: ${param.value}<br/>`
        })
        return result
      },
    },
    legend: {
      data: ['策划中', '采集中', '已完成'],
      top: 0,
      right: 10,
      itemWidth: 10,
      itemHeight: 10,
      icon: 'roundRect',
      textStyle: {
        color: colors.legendTextColor,
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: props.data.map(
        (item: any) => `${item.processPlanName}_${item.executionTitle}`
      ),
      axisTick: {
        alignWithLabel: true,
        lineStyle: {
          color: colors.axisLineColor,
        },
      },
      axisLine: {
        lineStyle: {
          color: colors.axisLineColor,
        },
      },
      axisLabel: {
        interval: 0,
        color: colors.textColor,
        rotate: 30,
        width: 60,
        overflow: 'truncate',
        ellipsis: '...',
      },
    },
    yAxis: {
      type: 'value',
      splitLine: {
        lineStyle: {
          color: colors.axisLineColor,
          type: 'dashed',
        },
      },
      axisLabel: {
        color: colors.textColor,
      },
    },
    series: [
      {
        name: '已完成',
        type: 'bar',
        stack: 'total',
        barMaxWidth: 30,
        barMinWidth: 20,
        itemStyle: { color: colors.barCompleted },
        data: props.data.map((item: any) => item.completedFormCount),
      },
      {
        name: '采集中',
        type: 'bar',
        stack: 'total',
        barMaxWidth: 30,
        barMinWidth: 20,
        itemStyle: { color: colors.barCollecting },
        data: props.data.map((item: any) => item.collectingFormCount),
      },
    ],

    dataZoom: [
      {
        show: true,
        start: 0,
        end: 100,
        height: 20,
      },
      {
        type: 'inside',
        start: 0,
        end: 100,
        height: 20,
      },
    ],
  }

  chart.setOption(option)
}

const resizeChart = () => {
  chart?.resize()
}

watch(
  [() => props.data, () => themeStore.theme, () => app.containerSize.width],
  () => {
    initChart()
  },
  { deep: true }
)

onMounted(() => {
  setTimeout(() => {
    initChart()
  }, 100)
  window.addEventListener('resize', resizeChart)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeChart)
  chart?.dispose()
})
</script>

<style scoped lang="scss">
.chart-title {
  display: flex;
  align-items: center;
  gap: 8px;

  .title-bar {
    width: 4px;
    height: 16px;
    background-color: var(--el-color-primary);
    border-radius: 2px;
  }
}
</style>
