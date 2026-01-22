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

  const option = {
    title: {
      text: '相对升交点赤经',
      left: 'center',
      top: 10,
    },
    legend: {
      data: [
        {
          name: '增大',
          icon: 'triangle',
          itemStyle: {
            color: '#ee6666',
          },
        },
        {
          name: '减小',
          icon: 'triangle',
          itemStyle: {
            color: '#43b682',
          },
        },
        {
          name: '无变化',
          icon: 'circle',
          itemStyle: {
            color: '#5470c6',
          },
        },
      ],
      orient: 'horizontal',
      left: 'center',
      top: 35,
      itemGap: 30,
      textStyle: {
        fontSize: 12,
        color: props.isDark ? '#ccc' : '#333',
      },
    },
    grid: {
      top: 80,
      bottom: 100,
    },
    tooltip: {
      formatter: (params: any) => {
        const satName = params.seriesName || ''
        const angle = params.data ? Math.abs(params.data[1]) : 0
        return satName + '<br/>角度: ' + angle + '°'
      },
    },
    yAxis: {
      type: 'value',
      name: '角度(°)',
      axisLabel: {
        formatter: '{value}°',
        margin: 15,
      },
      axisLine: {
        show: true,
      },
      boundaryGap: true,
      splitLine: {
        show: true,
        lineStyle: {
          type: 'dashed',
        },
      },
    },
    xAxis: {
      name: '卫星',
      type: 'category',
      data: props.chartData.map((item) => item.sat),
      axisLine: {
        show: true,
      },
      axisLabel: {
        rotate: 60,
        interval: 0,
      },
    },
    series: props.chartData.map((item) => {
      return {
        name: item.sat,
        type: 'scatter',
        symbolSize: 10,
        symbol:
          item.key2! > 0 ? 'triangle' : item.key2! < 0 ? 'triangle' : 'circle',
        symbolRotate: item.key2! > 0 ? 0 : item.key2! < 0 ? 180 : 0,
        itemStyle: {
          color:
            item.key2! > 0 ? '#ee6666' : item.key2! < 0 ? '#43b682' : '#5470c6',
        },
        data: [[item.sat, item.key1]],
        label: {
          show: item.key1 !== 0,
          position: item.key2! >= 0 ? 'top' : 'bottom',
          formatter: item.key1.toFixed(4) + '°',
          fontSize: 10,
        },
      }
    }),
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
