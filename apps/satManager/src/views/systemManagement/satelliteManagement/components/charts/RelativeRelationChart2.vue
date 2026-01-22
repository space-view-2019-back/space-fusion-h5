<template>
  <div class="relative-relation-chart" ref="chartContainerRef"></div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'

import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

interface ChartDataItem {
  sat: string
  key1: number
}

const props = defineProps<{
  chartData: ChartDataItem[]
  isDark?: boolean
}>()

const chartContainerRef = ref<HTMLDivElement>()
let chart: ECharts | null = null

const initChart = () => {
  if (!chartContainerRef.value) return

  if (chart) {
    chart.dispose()
  }
  chart = echarts.init(
    chartContainerRef.value,
    props.isDark ? 'dark' : undefined
  )

  const satName = props.chartData.map((item) => item.sat)
  const data = props.chartData.map((item) => item.key1)

  const option = {
    title: {
      text: '平均轨道高度',
      left: 'center',
      top: 10,
      textStyle: {
        fontSize: 12,
        color: props.isDark ? '#ccc' : '#333',
      },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      formatter: (params: any) => {
        const data = params[0]
        return `${data.name}：${data.value.toFixed(3)} km`
      },
    },
    grid: {
      top: 60,
      bottom: 60,
      left: 150,
      right: 60,
    },
    yAxis: {
      type: 'category',
      name: '卫星',
      data: satName,
    },
    xAxis: {
      type: 'value',
      name: 'km',
      nameLocation: 'end',
      min: 100,
      nameTextStyle: {
        padding: [0, 0, 0, 5],
      },
      axisLine: {
        show: true,
      },
      axisLabel: {
        formatter: '{value} km',
      },
    },
    series: [
      {
        data: data,
        type: 'bar',
        barWidth: 5,
        label: {
          show: true,
          position: 'right',
          formatter: (params: any) => {
            return params.value.toFixed(3)
          },
          fontSize: 10,
          color: props.isDark ? '#ccc' : '#333',
        },
      },
    ],
  }

  chart.setOption(option)
}

const resizeChart = () => {
  chart?.resize()
}

watch(
  () => props.chartData,
  () => {
    initChart()
  },
  { deep: true }
)

onMounted(() => {
  initChart()
  window.addEventListener('resize', resizeChart)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeChart)
  if (chart) {
    chart.dispose()
    chart = null
  }
})
</script>

<style lang="scss" scoped>
.relative-relation-chart {
  width: 100%;
  height: 100%;
  background-color: transparent;
}
</style>
