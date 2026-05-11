<template>
  <div class="curve-chart-placeholder">
    <div ref="chartEl" class="curve-chart"></div>
  </div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import { useThemeStore } from '@common/store'
import { useResizeObserver } from '@vueuse/core'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ThemeEnum } from '@/enums/ThemeEnum'

defineOptions({ name: 'CurveChartPlaceholder' })

interface CurveSeriesItem {
  name: string
  color?: string
  points: Array<{
    value: [number, number | null]
    rawValue: number | null
    normalizedValue: number | null
  }>
}

interface ChartColors {
  primary: string
  primaryArea: string
  axisLine: string
  axisLabel: string
  splitLine: string
}

const props = defineProps<{
  series: CurveSeriesItem[]
  yAxisMin: number | null
  yAxisMax: number | null
  usePercentValue: boolean
}>()

const chartEl = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | null = null

const themeStore = useThemeStore()

const isDarkTheme = computed(() => themeStore.theme === ThemeEnum.DARK)

const currentColors = computed<ChartColors>(() => {
  if (isDarkTheme.value) {
    return {
      primary: '#279bd8',
      primaryArea: 'rgba(39, 155, 216, 0.15)',
      axisLine: 'rgba(255,255,255,0.25)',
      axisLabel: 'rgba(255,255,255,0.65)',
      splitLine: 'rgba(255,255,255,0.08)',
    }
  }

  return {
    primary: '#409EFF',
    primaryArea: 'rgba(64, 158, 255, 0.15)',
    axisLine: 'rgba(0,0,0,0.25)',
    axisLabel: 'rgba(0,0,0,0.65)',
    splitLine: 'rgba(0,0,0,0.08)',
  }
})

const buildOption = (colors: ChartColors): echarts.EChartsOption => {
  const series = props.series.map((item, idx) => ({
    name: item.name,
    type: 'line' as const,
    smooth: true,
    showSymbol: true,
    symbol: 'circle',
    symbolSize: 8,
    emphasis: {
      focus: 'series' as const,
      scale: true,
    },
    lineStyle: {
      width: 2,
      color: item.color || (idx === 0 ? colors.primary : undefined),
    },
    areaStyle:
      idx === 0
        ? { color: item.color ? `${item.color}33` : colors.primaryArea }
        : undefined,
    data: item.points,
  }))

  return {
    backgroundColor: 'transparent',
    animation: false,
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const list = Array.isArray(params) ? params : [params]
        if (!list.length) return ''
        const first = list[0]
        const timeText = first?.axisValueLabel || ''
        const lines = [timeText]
        list.forEach((item: any) => {
          const data = item?.data || {}
          const normalized = data?.normalizedValue
          const rawValue = data?.rawValue
          if (props.usePercentValue) {
            const normalizedText =
              normalized === null || normalized === undefined
                ? '-'
                : `${Number(normalized).toFixed(1)}%`
            const rawText =
              rawValue === null || rawValue === undefined
                ? '-'
                : Number(rawValue).toFixed(2)
            lines.push(
              `${item.seriesName} ${normalizedText} 原始值: ${rawText}`
            )
          } else {
            const rawText =
              rawValue === null || rawValue === undefined
                ? '-'
                : Number(rawValue).toFixed(2)
            lines.push(`${item.seriesName} ${rawText}`)
          }
        })
        return lines.join('<br/>')
      },
    },
    legend: {
      show: true,
      top: 0,
      textStyle: { color: colors.axisLabel },
    },
    grid: { left: 10, right: 10, top: 35, bottom: 60, containLabel: true },
    dataZoom: [
      {
        type: 'inside',
        xAxisIndex: 0,
        filterMode: 'none',
        zoomOnMouseWheel: true,
        moveOnMouseWheel: true,
        moveOnMouseMove: true,
      },
      {
        type: 'slider',
        xAxisIndex: 0,
        filterMode: 'none',
        height: 20,
        bottom: 10,
        borderColor: colors.axisLine,
        textStyle: { color: colors.axisLabel },
      },
    ],
    xAxis: {
      type: 'time',
      axisLine: { lineStyle: { color: colors.axisLine } },
      axisLabel: { color: colors.axisLabel },
    },
    yAxis: {
      type: 'value',
      min: props.usePercentValue ? 0 : (props.yAxisMin ?? undefined),
      max: props.usePercentValue ? 100 : (props.yAxisMax ?? undefined),
      splitLine: { lineStyle: { color: colors.splitLine } },
      axisLabel: {
        color: colors.axisLabel,
        formatter: (val: number) =>
          props.usePercentValue ? `${Number(val).toFixed(2)}%` : `${val}`,
      },
    },
    series,
  }
}

const applyOption = () => {
  if (!chart) return
  // 保留用户当前的 dataZoom 缩放/平移状态，避免每次数据更新被重置
  const prevOption = chart.getOption() as
    | { dataZoom?: Array<{ start?: number; end?: number }> }
    | undefined
  const prevZoomList = Array.isArray(prevOption?.dataZoom)
    ? prevOption!.dataZoom
    : []

  const nextOption = buildOption(currentColors.value)
  if (Array.isArray(nextOption.dataZoom) && prevZoomList.length) {
    nextOption.dataZoom = nextOption.dataZoom.map((item: any, idx: number) => {
      const prev = prevZoomList[idx]
      if (!prev) return item
      return {
        ...item,
        start: prev.start ?? item.start,
        end: prev.end ?? item.end,
      }
    })
  }
  chart.setOption(nextOption, true)
}

onMounted(() => {
  if (!chartEl.value) return
  chart = echarts.init(chartEl.value)
  applyOption()
})

useResizeObserver(chartEl, () => {
  chart?.resize()
})

watch(
  () => [
    themeStore.theme,
    props.series,
    props.yAxisMin,
    props.yAxisMax,
    props.usePercentValue,
  ],
  () => {
    applyOption()
  },
  { deep: true }
)

onBeforeUnmount(() => {
  chart?.dispose()
  chart = null
})
</script>

<style scoped lang="scss">
.curve-chart-placeholder {
  height: 100%;
  width: 100%;
  min-height: 0;
  min-width: 0;
}

.curve-chart {
  height: 99%;
  width: 99%;
}
</style>
