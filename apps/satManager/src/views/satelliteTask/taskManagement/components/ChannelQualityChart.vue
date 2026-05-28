<template>
  <div :class="['quality-chart', channelName]" ref="chartRef"></div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'

import { onMounted, ref, watch } from 'vue'

const props = defineProps<{
  channelName: string
  chartData: any[]
}>()

const chartRef = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null

/**
 * 数据预处理
 */
const preprocessData = () => {
  const colorArr = ['#5470C6', '#FAC858']
  const processedData: any[] = []
  const chartHeight = 1

  props.chartData.forEach((data) => {
    const isContinuous = data.type === 1
    processedData.push({
      value: [
        data.systemCountStart,
        data.systemCountEnd,
        chartHeight,
        data.frameCountStart,
        data.frameCountEnd,
        data.frameAddressRange,
        isContinuous ? '连续帧' : '不连续帧',
      ],
      itemStyle: {
        color: colorArr[isContinuous ? 0 : 1],
      },
    })
  })

  return processedData
}

const initEChart = () => {
  if (!chartRef.value) return

  if (chartInstance) {
    chartInstance.dispose()
  }

  chartInstance = echarts.init(chartRef.value)
  const data = preprocessData()

  const option = {
    title: {
      text: props.channelName,
      left: 'center',
    },
    tooltip: {},
    xAxis: {
      max: 'dataMax',
      splitLine: {
        show: false,
      },
    },
    dataZoom: [
      {
        type: 'inside',
      },
      {
        type: 'slider',
      },
    ],
    yAxis: {
      max: 1,
    },
    series: [
      {
        type: 'custom',
        animation: false,
        renderItem: function (params: any, api: any) {
          const yValue = api.value(2)
          const start = api.coord([api.value(0), yValue])
          const size = api.size([api.value(1) - api.value(0), yValue])
          return {
            type: 'rect',
            shape: {
              x: start[0],
              y: start[1],
              width: size[0],
              height: size[1],
            },
            style: api.style(),
          }
        },
        dimensions: [
          '系统帧序号开始',
          '系统帧序号结束',
          '固定高度',
          '帧序号开始',
          '帧序号结束',
          '帧地址范围',
          '连续性标识',
        ],
        encode: {
          x: [0, 1],
          y: 2,
          tooltip: [3, 4, 5],
          itemName: 6,
        },
        data: data,
      },
    ],
  }

  chartInstance.setOption(option)
}

onMounted(() => {
  initEChart()
})

watch(
  () => [props.chartData, props.channelName],
  () => {
    initEChart()
  },
  { deep: true }
)
</script>

<style scoped lang="scss">
.quality-chart {
  height: 300px;
  width: 900px;
}
</style>
