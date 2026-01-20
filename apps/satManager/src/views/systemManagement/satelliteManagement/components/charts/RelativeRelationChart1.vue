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
  key2?: number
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

  const legendData: string[] = []
  const seriesData: any[] = []

  // 创建图表数据
  for (const item of props.chartData) {
    const pointName = item.sat
    const theta = item.key2 // 角度值
    const r = item.key1 // 半径值

    legendData.push(pointName)

    // 连线系列
    seriesData.push({
      name: pointName,
      type: 'line',
      coordinateSystem: 'polar',
      data: [
        [0, theta],
        [r, theta],
      ],
      symbol: 'none',
      lineStyle: {
        width: 3,
      },
      z: 1,
    })

    // 端点符号系列
    seriesData.push({
      name: pointName,
      type: 'scatter',
      coordinateSystem: 'polar',
      data: [[r, theta]],
      symbol: 'circle',
      symbolSize: 8,
      itemStyle: {
        color: 'auto',
        borderWidth: 2,
        borderColor: props.isDark ? '#333' : '#fff',
      },
      z: 2,
    })
  }

  const option = {
    title: {
      text: '平半长轴',
      left: 'center',
      top: 10,
    },
    grid: {
      top: 60,
      bottom: 60,
    },
    legend: {
      data: legendData,
      left: 0,
      top: 'middle',
      orient: 'vertical',
      textStyle: {
        color: props.isDark ? '#ccc' : '#333',
      },
    },
    polar: {
      center: ['50%', '50%'],
      radius: '70%',
    },
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        let r, theta

        if (params.componentSubType === 'line') {
          if (params.dataIndex === 1 || params.data[0] > 0) {
            r = params.data[0]
            theta = params.data[1]
          } else {
            return ''
          }
        } else {
          r = params.data[0]
          theta = params.data[1]
        }

        const formattedR = r > 1000 ? (r / 1000).toFixed(2) + 'k' : r.toFixed(2)
        return `${params.seriesName}<br/>R: ${formattedR}<br/>θ: ${theta.toFixed(2)}°`
      },
    },
    angleAxis: {
      type: 'value',
      startAngle: 0,
      min: 0,
      max: 360,
      axisLabel: {
        formatter: '{value}°',
      },
    },
    radiusAxis: {
      axisLabel: {
        rotate: 45,
        formatter: (value: number) => {
          if (value > 1000) {
            return (value / 1000).toFixed(1) + 'k'
          }
          return value
        },
      },
    },
    series: seriesData,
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
