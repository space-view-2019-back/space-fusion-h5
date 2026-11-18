<template>
  <div ref="chartRef" class="e-chart"></div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts/core'
import { BarChart, GaugeChart, LineChart, PieChart } from 'echarts/charts'
import {
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'

echarts.use([
  BarChart,
  GaugeChart,
  LineChart,
  PieChart,
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
  CanvasRenderer,
])

const props = defineProps<{
  option: echarts.EChartsCoreOption
}>()

const chartRef = ref<HTMLDivElement>()
const chart = shallowRef<echarts.EChartsType>()
let observer: ResizeObserver | undefined

const render = () => {
  chart.value?.setOption(props.option, true)
}

onMounted(() => {
  if (!chartRef.value) return
  chart.value = echarts.init(chartRef.value)
  render()
  observer = new ResizeObserver(() => chart.value?.resize())
  observer.observe(chartRef.value)
})

watch(() => props.option, render)

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = undefined
  chart.value?.dispose()
  chart.value = undefined
})
</script>

<style scoped>
.e-chart {
  width: 100%;
  height: 100%;
}
</style>
