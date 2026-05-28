<template>
  <div ref="chartRef" class="quality-chart"></div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'

import { onMounted, ref, watch } from 'vue'

const props = defineProps<{
  rightCount: number
  errorCount: number
}>()

const chartRef = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null

const initEChart = () => {
  if (!chartRef.value) return

  if (chartInstance) {
    chartInstance.dispose()
  }

  chartInstance = echarts.init(chartRef.value)
  const option = {
    tooltip: {
      trigger: 'item',
    },
    legend: {
      orient: 'vertical',
      left: 'right',
      top: 'middle',
    },
    series: [
      {
        name: '数据质量',
        type: 'pie',
        radius: '50%',
        label: {
          show: true,
          position: 'inner',
          fontSize: 16,
          fontWeight: 400,
          formatter: '{d}%',
        },
        data: [
          {
            value: props.rightCount,
            name: '正确帧',
          },
          {
            value: props.errorCount,
            name: '异常帧',
          },
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      },
    ],
  }

  chartInstance.setOption(option)
}

onMounted(() => {
  initEChart()
})

watch(
  () => [props.rightCount, props.errorCount],
  () => {
    if (chartInstance) {
      const option = {
        series: [
          {
            data: [
              {
                value: props.rightCount,
                name: '正确帧',
              },
              {
                value: props.errorCount,
                name: '异常帧',
              },
            ],
          },
        ],
      }
      chartInstance.setOption(option)
    }
  }
)
</script>

<style scoped lang="scss">
.quality-chart {
  height: 300px;
  width: 100%;
}
</style>
