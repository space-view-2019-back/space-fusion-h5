<template>
  <div ref="chartRef" class="mini-curve-chart" @click="handleClick"></div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'

import { onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps<{
  data: number[]
  color: string
  months: string[]
}>()

const emit = defineEmits<{
  click: []
}>()

const chartRef = ref<HTMLElement>()
let chartInstance: echarts.ECharts | null = null

const handleClick = () => {
  emit('click')
}

const initChart = () => {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption({
    grid: { left: 4, right: 4, top: 6, bottom: 14 },
    xAxis: {
      type: 'category',
      data: props.months,
      axisLine: { lineStyle: { color: '#d9e3f1' } },
      axisTick: { show: false },
      axisLabel: {
        fontSize: 9,
        color: '#5a6880',
        interval: 0,
        formatter: (val: string) => val.slice(5),
      },
    },
    yAxis: {
      type: 'value',
      show: false,
    },
    series: [
      {
        type: 'line',
        data: props.data,
        smooth: true,
        symbol: 'circle',
        symbolSize: 4,
        lineStyle: { width: 2, color: props.color },
        itemStyle: { color: props.color },
      },
    ],
    tooltip: { show: false },
    animation: false,
  })
}

watch(
  () => props.data,
  () => {
    if (chartInstance) {
      chartInstance.setOption({
        series: [{ data: props.data }],
      })
    }
  }
)

onMounted(() => {
  initChart()
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
})

defineExpose({
  getChartDataURL: () => {
    if (!chartInstance) return ''
    return chartInstance.getDataURL({ type: 'png', pixelRatio: 2 })
  },
})
</script>

<style scoped lang="scss">
.mini-curve-chart {
  width: 160px;
  height: 68px;
  cursor: pointer;

  &:hover {
    opacity: 0.85;
  }
}
</style>
