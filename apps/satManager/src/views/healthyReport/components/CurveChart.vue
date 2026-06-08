<template>
  <div
    ref="chartRef"
    :class="['curve-chart', { sparkline }]"
    :style="chartStyle"
  ></div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useThemeStore } from '@common/store/modules/theme'
import { ThemeEnum } from '@common/enums/ThemeEnum'

/** 单条曲线数据：[时间, 数值, 扩展信息] */
type DataPoint = Array<string | number | null | undefined>

interface NormalizedDataPoint {
  time: string
  value: number
  displayValue: number
  extraValue?: number
  displayExtraValue?: number
  description?: string
}

const props = withDefaults(
  defineProps<{
    /** 曲线数据列表，每项为 [时间, 数值, 扩展信息] */
    paramDataList?: DataPoint[]
    /** 图表高度 */
    height?: string
    /** 是否为迷你图模式（表格内嵌时使用） */
    sparkline?: boolean
    /** 主题色 */
    color?: string
    /** 数据最大值（markLine 位置，可拖拽） */
    maxValue?: number
    /** 数据最小值（markLine 位置，可拖拽） */
    minValue?: number
    /** 视图最大值（拖拽结束后的上边界） */
    maxViewValue?: number
    /** 视图最小值（拖拽结束后的下边界） */
    minViewValue?: number
    /** 主曲线在图例/系列中的名称（默认「数值」） */
    paramName?: string
    /** 渲染器（导出 Word 时使用 svg 以便转 SVG） */
    renderer?: 'canvas' | 'svg'
  }>(),
  {
    paramDataList: () => [],
    height: '100%',
    sparkline: false,
    renderer: 'canvas',
    color: '#409eff',
    maxValue: undefined,
    minValue: undefined,
    maxViewValue: undefined,
    minViewValue: undefined,
    paramName: '数值',
  }
)

const emit = defineEmits<{
  'update:maxValue': [value: number]
  'update:minValue': [value: number]
}>()

/** 数值曲线固定为绿色 */
const DATA_LINE_COLOR = '#52b83f'
/** 最大值标线固定为黄色，避免与数值曲线撞色 */
const MARK_LINE_MAX_COLOR = '#e6a23c'
const MARK_LINE_MIN_COLOR = '#f56c6c'

const chartRef = ref<HTMLElement>()
let chartInstance: echarts.ECharts | null = null

const chartStyle = computed(() => ({
  height: props.height,
  minHeight: props.sparkline ? '40px' : '300px',
}))

const toFiniteNumber = (value: unknown): number | undefined => {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : undefined
}

/** 四舍五入保留四位小数（拖拽阈值等场景） */
const roundTo4 = (value: number) => Math.round(value * 10000) / 10000

const formatDisplayValue = (value: number): string => {
  const rawValue = value / scaleFactor.value
  if (!Number.isFinite(rawValue)) return '--'
  const rounded = roundTo4(rawValue)
  if (Number.isInteger(rounded)) return String(rounded)
  return rounded.toFixed(4)
}

/** Y 轴刻度：按量级控制精度并去掉多余尾零，提升可读性 */
const formatAxisLabel = (value: number): string => {
  const rawValue = value / scaleFactor.value
  if (!Number.isFinite(rawValue)) return '--'

  const abs = Math.abs(rawValue)
  let decimals = 4
  if (abs >= 1000) decimals = 0
  else if (abs >= 100) decimals = 1
  else if (abs >= 10) decimals = 2
  else if (abs >= 1) decimals = 3

  const rounded = Number(rawValue.toFixed(decimals))
  if (Number.isInteger(rounded)) return String(rounded)
  return String(rounded)
}

/** 根据主题动态切换轴配色：深色背景用浅色文字，浅色背景用深色文字 */
const themeStore = useThemeStore()
const isDarkTheme = computed(() => themeStore.theme === ThemeEnum.DARK)

const Y_AXIS_LABEL_COLOR = computed(() =>
  isDarkTheme.value ? '#e7eff9' : '#555'
)
const Y_AXIS_LINE_COLOR = computed(() =>
  isDarkTheme.value ? 'rgba(231, 239, 249, 0.35)' : 'rgba(0, 0, 0, 0.25)'
)
const Y_AXIS_SPLIT_LINE_COLOR = computed(() =>
  isDarkTheme.value ? 'rgba(231, 239, 249, 0.12)' : 'rgba(0, 0, 0, 0.08)'
)

const dataRange = computed(() => {
  let min: number | undefined
  let max: number | undefined

  for (const item of props.paramDataList || []) {
    const value = toFiniteNumber(item?.[1])
    if (value === undefined) continue

    min = min === undefined ? value : Math.min(min, value)
    max = max === undefined ? value : Math.max(max, value)
  }

  return { min, max }
})

/** 仅根据遥测数据范围决定是否放大显示，避免拖拽阈值改变 scaleFactor */
const isDataScaled = computed(() => {
  const { min, max } = dataRange.value
  if (max === undefined || min === undefined) return false
  return Math.abs(max - min) < 1 && Math.abs(max) + Math.abs(min) < 1
})

const scaleFactor = computed(() => (isDataScaled.value ? 10000 : 1))

/** 兼容多种 paramDataList 结构，统一为图表可消费的数据 */
const normalizedData = computed<NormalizedDataPoint[]>(() =>
  (props.paramDataList || []).map((item) => {
    const time = String(item?.[0] ?? '')
    const value = toFiniteNumber(item?.[1]) ?? 0
    const thirdValue = toFiniteNumber(item?.[2])
    const fourthValue = toFiniteNumber(item?.[3])

    let extraValue: number | undefined
    let description = ''

    if (thirdValue !== undefined) {
      extraValue = thirdValue
      description = String(item?.[3] ?? '')
    } else {
      description = String(item?.[2] ?? '')
      extraValue = fourthValue
    }

    return {
      time,
      value,
      displayValue: value * scaleFactor.value,
      extraValue,
      displayExtraValue:
        extraValue === undefined ? undefined : extraValue * scaleFactor.value,
      description: description.trim(),
    }
  })
)

/**
 * LTTB (Largest Triangle Three Buckets) 降采样算法
 * 在保留曲线视觉特征的前提下大幅减少数据点数量
 */
const lttbDownsample = (
  data: NormalizedDataPoint[],
  threshold: number
): NormalizedDataPoint[] => {
  const len = data.length
  if (len <= threshold) return data

  const sampled: NormalizedDataPoint[] = [data[0]]
  const bucketSize = (len - 2) / (threshold - 2)

  let prevIndex = 0

  for (let i = 1; i < threshold - 1; i++) {
    const bucketStart = Math.floor((i - 1) * bucketSize) + 1
    const bucketEnd = Math.min(Math.floor(i * bucketSize) + 1, len - 1)
    const nextBucketEnd = Math.min(
      Math.floor((i + 1) * bucketSize) + 1,
      len - 1
    )

    // 计算下一个桶的平均值
    let avgX = 0
    let avgY = 0
    const nextCount = nextBucketEnd - bucketEnd || 1
    for (let j = bucketEnd; j < nextBucketEnd; j++) {
      avgX += j
      avgY += data[j]?.displayValue || 0
    }
    avgX /= nextCount
    avgY /= nextCount

    // 在当前桶中找到与前一点和下一桶均值形成最大三角形的点
    const prevX = prevIndex
    const prevY = data[prevIndex]?.displayValue || 0
    let maxArea = -1
    let maxIndex = bucketStart

    for (let j = bucketStart; j < bucketEnd; j++) {
      const currY = data[j]?.displayValue || 0
      const area = Math.abs(
        (prevX - avgX) * (currY - prevY) - (prevX - j) * (avgY - prevY)
      )
      if (area > maxArea) {
        maxArea = area
        maxIndex = j
      }
    }

    sampled.push(data[maxIndex])
    prevIndex = maxIndex
  }

  sampled.push(data[len - 1])
  return sampled
}

/** 降采样后的数据（迷你图最多 60 点，完整图最多 500 点） */
const processedData = computed(() => {
  if (!normalizedData.value.length) return []
  const threshold = props.sparkline ? 60 : 500
  return lttbDownsample(normalizedData.value, threshold)
})

const exportTimeRangeText = computed(() => {
  const firstTime = normalizedData.value[0]?.time?.trim()
  const lastTime =
    normalizedData.value[normalizedData.value.length - 1]?.time?.trim()

  if (firstTime && lastTime) return `${firstTime}至${lastTime}`
  return ''
})

const exportImageName = computed(() => {
  const name = props.paramName?.trim() || '数值'
  return exportTimeRangeText.value
    ? `${name}_${exportTimeRangeText.value}`
    : name
})

/** 时间轴标签 */
const labels = computed(() =>
  processedData.value.map((d) => {
    const time = d.time || ''
    // 迷你图只显示时间部分（去掉日期）
    if (props.sparkline && time.length > 10) {
      return time.substring(11, 16)
    }
    return time
  })
)

/** 均值系列数据 */
const avgSeries = computed(() =>
  processedData.value.map((d) => {
    return Number.isFinite(d.displayValue) ? d.displayValue : 0
  })
)

/** 兼容旧格式的扩展数值系列 */
const extraSeries = computed(() =>
  processedData.value.map((d) => d.displayExtraValue)
)

const hasExtraSeries = computed(() =>
  extraSeries.value.some((value, index) => {
    if (!Number.isFinite(value)) return false
    return value !== avgSeries.value[index]
  })
)

const scaledMaxValue = computed(() => {
  const value = toFiniteNumber(props.maxValue)
  return value === undefined ? undefined : value * scaleFactor.value
})

const scaledMinValue = computed(() => {
  const value = toFiniteNumber(props.minValue)
  return value === undefined ? undefined : value * scaleFactor.value
})

const scaledMaxViewValue = computed(() => {
  const value = toFiniteNumber(props.maxViewValue)
  return value === undefined ? undefined : value * scaleFactor.value
})

const scaledMinViewValue = computed(() => {
  const value = toFiniteNumber(props.minViewValue)
  return value === undefined ? undefined : value * scaleFactor.value
})

/** 构建 markLine 数据（仅在完整图模式下显示，只含最大值/最小值两条线） */
const markLineData = computed(() => {
  const lines: any[] = []

  // 最大值标线：仅与数值线互换颜色，线型保持虚线
  if (Number.isFinite(localMaxValue.value)) {
    const maxValue = localMaxValue.value as number
    lines.push({
      yAxis: maxValue,
      name: '最大值线',
      lineStyle: {
        color: MARK_LINE_MAX_COLOR,
        width: 2,
        type: 'dashed' as const,
      },
      label: {
        show: true,
        formatter: `最大值: ${formatDisplayValue(maxValue)}`,
        position: 'insideEndTop' as const,
        color: MARK_LINE_MAX_COLOR,
        fontSize: 12,
        backgroundColor: 'rgba(128, 128, 128, 0.12)',
        padding: [4, 8],
        borderRadius: 4,
      },
    })
  }
  if (Number.isFinite(localMinValue.value)) {
    const minValue = localMinValue.value as number
    lines.push({
      yAxis: minValue,
      name: '最小值线',
      lineStyle: {
        color: MARK_LINE_MIN_COLOR,
        width: 2,
        type: 'dashed' as const,
      },
      label: {
        show: true,
        formatter: `最小值: ${formatDisplayValue(minValue)}`,
        position: 'insideEndTop' as const,
        color: MARK_LINE_MIN_COLOR,
        fontSize: 12,
        backgroundColor: 'rgba(245, 108, 108, 0.1)',
        padding: [4, 8],
        borderRadius: 4,
      },
    })
  }

  return lines
})

const chartOption = computed(() => {
  const lineColor = props.color
  const mainSeriesName = props.paramName?.trim() || '数值'

  // ── 迷你图模式：极简配置（含最大/最小值标线） ──
  if (props.sparkline) {
    const hasMarkLines =
      Number.isFinite(localMaxValue.value) ||
      Number.isFinite(localMinValue.value)
    const hasRangeArea =
      Number.isFinite(localMinValue.value) &&
      Number.isFinite(localMaxValue.value)
    const { min: resolvedYAxisMin, max: resolvedYAxisMax } = hasMarkLines
      ? getResolvedYAxisBounds()
      : { min: undefined, max: undefined }
    const sparkMarkLineData = markLineData.value.map((line) => ({
      ...line,
      lineStyle: { ...line.lineStyle, width: 1 },
      label: { show: false },
    }))

    return {
      animation: false,
      grid: {
        left: 2,
        right: 2,
        top: 2,
        bottom: 2,
      },
      xAxis: {
        type: 'category',
        data: labels.value,
        show: false,
        boundaryGap: false,
      },
      yAxis: {
        type: 'value',
        show: false,
        scale: true,
        ...(hasMarkLines
          ? { min: resolvedYAxisMin, max: resolvedYAxisMax }
          : {
              min: (value: any) =>
                value.min - Math.abs(value.min) * 0.05 || -0.5,
              max: (value: any) =>
                value.max + Math.abs(value.max) * 0.05 || 0.5,
            }),
      },
      series: [
        {
          type: 'line',
          data: avgSeries.value,
          showSymbol: false,
          lineStyle: { width: 1.5, color: lineColor },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: lineColor + '30' },
              { offset: 1, color: lineColor + '05' },
            ]),
          },
          large: true,
          largeThreshold: 100,
          markLine: sparkMarkLineData.length
            ? { silent: true, symbol: 'none', data: sparkMarkLineData }
            : undefined,
          markArea: hasRangeArea
            ? {
                silent: true,
                data: [
                  [
                    {
                      yAxis: localMinValue.value,
                      itemStyle: {
                        color: 'rgba(64, 158, 255, 0.12)',
                        borderWidth: 0,
                      },
                    },
                    { yAxis: localMaxValue.value },
                  ],
                ],
              }
            : undefined,
        },
      ],
    }
  }

  // ── 完整图模式 ──
  const hasRangeArea =
    Number.isFinite(localMinValue.value) && Number.isFinite(localMaxValue.value)

  const tooltipFormatter = (params: any) => {
    const firstParam = Array.isArray(params) ? params[0] : params
    const lineData = processedData.value[firstParam?.dataIndex]
    if (!lineData) return ''

    const sections = [
      `<div><strong>时间:</strong> ${lineData.time}</div>`,
      `<div><strong>数值:</strong> ${formatDisplayValue(
        lineData.displayValue
      )}</div>`,
    ]

    if (lineData.description) {
      sections.push(`<div><strong>描述:</strong> ${lineData.description}</div>`)
    } else if (
      Number.isFinite(lineData.displayExtraValue) &&
      lineData.displayExtraValue !== lineData.displayValue
    ) {
      sections.push(
        `<div><strong>扩展值:</strong> ${formatDisplayValue(
          lineData.displayExtraValue as number
        )}</div>`
      )
    }

    return `<div>${sections.join('')}</div>`
  }

  const { min: resolvedYAxisMin, max: resolvedYAxisMax } =
    getResolvedYAxisBounds()

  const dataLineColor = DATA_LINE_COLOR

  const series: any[] = [
    {
      name: mainSeriesName,
      type: 'line',
      data: avgSeries.value,
      smooth: false,
      symbol: 'circle',
      symbolSize: 6,
      showSymbol: true,
      lineStyle: { width: 3, color: dataLineColor },
      itemStyle: {
        color: (params: any) => {
          const value = processedData.value[params.dataIndex]?.displayValue
          if (!Number.isFinite(value)) return dataLineColor
          if (
            Number.isFinite(localMaxValue.value) &&
            value > (localMaxValue.value as number)
          ) {
            return '#fa5279'
          }
          if (
            Number.isFinite(localMinValue.value) &&
            value < (localMinValue.value as number)
          ) {
            return '#fa5279'
          }
          return dataLineColor
        },
      },
      markLine: markLineData.value.length
        ? {
            silent: false,
            data: markLineData.value,
          }
        : undefined,
      markArea: hasRangeArea
        ? {
            silent: true,
            data: [
              [
                {
                  name: '正常范围',
                  yAxis: localMinValue.value,
                  itemStyle: {
                    color: 'rgba(64, 158, 255, 0.15)',
                    borderWidth: 0,
                  },
                },
                {
                  yAxis: localMaxValue.value,
                },
              ],
            ],
          }
        : undefined,
    },
  ]

  if (hasExtraSeries.value) {
    series.push({
      name: '扩展值',
      type: 'line',
      data: extraSeries.value.map((value) =>
        Number.isFinite(value) ? value : null
      ),
      symbol: 'none',
      connectNulls: false,
      lineStyle: { width: 2, color: '#e6a23c', type: 'dashed' },
      itemStyle: { color: '#e6a23c' },
    })
  }

  return {
    animation: true,
    grid: {
      left: '3%',
      right: '4%',
      bottom: '8%',
      top: '10%',
      containLabel: true,
    },
    legend: {
      data: hasExtraSeries.value
        ? [mainSeriesName, '扩展值']
        : [mainSeriesName],
      textStyle: {
        fontSize: 12,
      },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: '#6a7985',
          formatter: (params: any) => {
            // 仅格式化数值轴标签，类目轴保持原值
            if (params?.axisDimension === 'y') {
              const numeric = Number(params.value)
              return Number.isFinite(numeric)
                ? formatAxisLabel(numeric)
                : String(params.value ?? '--')
            }
            return String(params.value ?? '--')
          },
        },
      },
      formatter: tooltipFormatter,
    },
    toolbox: {
      feature: {
        saveAsImage: {
          name: exportImageName.value,
        },
      },
    },
    xAxis: {
      type: 'category',
      data: labels.value,
      boundaryGap: false,
      axisLabel: {
        fontSize: 10,
        rotate: 45,
        color: Y_AXIS_LABEL_COLOR.value,
        formatter: (value: string) => value.split(' ')[1] || value,
      },
      axisLine: {
        lineStyle: {
          color: Y_AXIS_LINE_COLOR.value,
        },
      },
    },
    yAxis: {
      type: 'value',
      min: resolvedYAxisMin,
      max: resolvedYAxisMax,
      scale: true,
      axisLabel: {
        fontSize: 12,
        fontWeight: 500,
        color: Y_AXIS_LABEL_COLOR.value,
        margin: 10,
        formatter: (value: number) => formatAxisLabel(value),
      },
      axisLine: {
        show: true,
        lineStyle: {
          color: Y_AXIS_LINE_COLOR.value,
        },
      },
      axisTick: {
        show: true,
        lineStyle: {
          color: Y_AXIS_LINE_COLOR.value,
        },
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: Y_AXIS_SPLIT_LINE_COLOR.value,
          type: 'dashed',
        },
      },
    },
    dataZoom: [
      {
        type: 'inside',
        start: 0,
        end: 100,
      },
      {
        type: 'slider',
        start: 0,
        end: 100,
        height: 18,
        bottom: 8,
      },
    ],
    series,
  } as EChartsOption
})

const initChart = () => {
  if (!chartRef.value) return
  if (chartInstance) {
    chartInstance.dispose()
  }
  chartInstance = echarts.init(chartRef.value, undefined, {
    renderer: props.renderer,
  })
  chartInstance.setOption(chartOption.value)

  // 非迷你图模式下注册 markLine 拖拽事件
  if (!props.sparkline) {
    addDragFunctionality()
  }
}

/** 数据变化时增量更新（避免完全重建） */
const updateChart = () => {
  if (!chartInstance) {
    initChart()
    return
  }
  // 拖拽中跳过全量更新，避免 notMerge 覆盖正在拖拽的 markLine 导致闪烁
  if (isDragging.value) return
  chartInstance.setOption(chartOption.value, { notMerge: true })
}

const handleResize = () => {
  chartInstance?.resize()
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
})

// 轻量监听键：避免对大数组 deep watch，同时覆盖 markLine 阈值变化
watch(
  () => [
    props.sparkline,
    props.color,
    props.maxValue,
    props.minValue,
    props.maxViewValue,
    props.minViewValue,
    scaleFactor.value,
    themeStore.theme,
  ],
  () => {
    nextTick(updateChart)
  },
  { immediate: true }
)

watch(
  () => props.paramDataList,
  () => {
    nextTick(updateChart)
  },
  { deep: true }
)

watch(
  () => props.height,
  () => {
    nextTick(() => chartInstance?.resize())
  }
)

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  if (chartInstance) {
    // 清理拖拽事件
    const zr = chartInstance.getZr()
    zr.off('mousedown')
    zr.off('mousemove')
    zr.off('mouseup')
    zr.off('mouseleave')
    cancelMarkLinePatch()
    chartInstance.dispose()
    chartInstance = null
  }
})

/** ── MarkLine 拖拽功能（参考 BacktrackDialog 的 getZr 事件方案） ── */

/**
 * 本地 ref：拖拽过程中直接更新，无需等待 prop 从父组件回传
 * 与 BacktrackDialog 的 minNum / maxNum 角色相同
 */
const localMinValue = ref<number>()
const localMaxValue = ref<number>()

const computeBaseYAxisBounds = () => {
  const yAxisCandidates = [
    ...avgSeries.value,
    ...extraSeries.value.filter((value): value is number =>
      Number.isFinite(value)
    ),
    localMinValue.value,
    localMaxValue.value,
    scaledMinValue.value,
    scaledMaxValue.value,
  ].filter((value): value is number => Number.isFinite(value))

  const yAxisMin =
    scaledMinViewValue.value ??
    (yAxisCandidates.length ? Math.min(...yAxisCandidates) : 0)
  const yAxisMax =
    scaledMaxViewValue.value ??
    (yAxisCandidates.length ? Math.max(...yAxisCandidates) : 1)
  const yAxisPadding = Math.abs(yAxisMin || 1) * 0.1 || 1
  const resolvedMin = yAxisMin === yAxisMax ? yAxisMin - yAxisPadding : yAxisMin
  const resolvedMax = yAxisMin === yAxisMax ? yAxisMax + yAxisPadding : yAxisMax
  return { min: resolvedMin, max: resolvedMax }
}

const getResolvedYAxisBounds = () => computeBaseYAxisBounds()

const getMinMarkGapScaled = () => {
  const base = Math.max(
    Math.abs(localMaxValue.value ?? 0),
    Math.abs(localMinValue.value ?? 0),
    scaleFactor.value
  )
  return Math.max(base * 0.001, 1e-4 * scaleFactor.value)
}

/**
 * 解析拖拽上下限（scaled）。
 * 遥测 view 边界可能过窄（数据集中在 1 附近时 minView=maxView=1），
 * 需纳入标线、props 与数据范围并留 padding，避免松手后被钳到同一点。
 */
const resolveScaledDragLimits = () => {
  let maxLimit = scaledMaxViewValue.value
  let minLimit = scaledMinViewValue.value
  const sf = scaleFactor.value

  const includeMax = (v: number | undefined) => {
    if (!Number.isFinite(v)) return
    maxLimit = maxLimit === undefined ? v : Math.max(maxLimit, v as number)
  }
  const includeMin = (v: number | undefined) => {
    if (!Number.isFinite(v)) return
    minLimit = minLimit === undefined ? v : Math.min(minLimit, v as number)
  }

  includeMax(localMaxValue.value)
  includeMax(scaledMaxValue.value)
  includeMax(
    dataRange.value.max === undefined ? undefined : dataRange.value.max * sf
  )
  includeMin(localMinValue.value)
  includeMin(scaledMinValue.value)
  includeMin(
    dataRange.value.min === undefined ? undefined : dataRange.value.min * sf
  )

  if (maxLimit !== undefined && minLimit !== undefined) {
    if (maxLimit <= minLimit) {
      const mid = (maxLimit + minLimit) / 2
      const pad = Math.max(Math.abs(mid) * 0.1, 0.05) * sf
      minLimit = mid - pad
      maxLimit = mid + pad
    } else {
      const pad = Math.max((maxLimit - minLimit) * 0.05, 0.01 * sf)
      minLimit -= pad
      maxLimit += pad
    }
  }

  return { maxLimit, minLimit }
}

const isDragging = ref(false)
const dragTarget = ref<'max' | 'min' | ''>('')

/** 外部 props 变化时同步本地 ref（拖拽中跳过，避免干扰） */
watch(
  () => [
    props.maxValue,
    props.minValue,
    props.maxViewValue,
    props.minViewValue,
    scaleFactor.value,
  ],
  ([max, min]) => {
    if (isDragging.value) return
    localMaxValue.value =
      max === undefined ? undefined : (max as number) * scaleFactor.value
    localMinValue.value =
      min === undefined ? undefined : (min as number) * scaleFactor.value
  },
  { immediate: true }
)

/** 获取当前 Y 轴实际渲染范围（用于百分比阈值计算） */
const getYAxisRange = (): number => {
  if (!chartInstance) return 1
  const option = chartInstance.getOption() as any
  const yAxis = option.yAxis?.[0]
  if (!yAxis) return 1
  const max = Number(yAxis.max) || 0
  const min = Number(yAxis.min) || 0
  return Math.abs(max - min) || 1
}

/** 拖拽中仅合并 markLine / markArea，不重绘曲线本体 */
let markLinePatchRaf = 0

const patchMarkLinesOnly = () => {
  if (!chartInstance || !isDragging.value) return

  const hasRangeArea =
    Number.isFinite(localMinValue.value) && Number.isFinite(localMaxValue.value)

  chartInstance.setOption(
    {
      series: [
        {
          markLine: markLineData.value.length
            ? { silent: false, data: markLineData.value }
            : undefined,
          markArea: hasRangeArea
            ? {
                silent: true,
                data: [
                  [
                    {
                      name: '正常范围',
                      yAxis: localMinValue.value,
                      itemStyle: {
                        color: 'rgba(64, 158, 255, 0.15)',
                        borderWidth: 0,
                      },
                    },
                    { yAxis: localMaxValue.value },
                  ],
                ],
              }
            : undefined,
        },
      ],
    },
    { lazyUpdate: true }
  )
}

const scheduleMarkLinePatch = () => {
  if (markLinePatchRaf) return
  markLinePatchRaf = requestAnimationFrame(() => {
    markLinePatchRaf = 0
    patchMarkLinesOnly()
  })
}

const cancelMarkLinePatch = () => {
  if (!markLinePatchRaf) return
  cancelAnimationFrame(markLinePatchRaf)
  markLinePatchRaf = 0
}

/** 注册 ECharts getZr 事件实现 markLine 拖拽 */
const addDragFunctionality = () => {
  if (!chartInstance) return
  // 局部常量：闭包内始终非 null，避免 TS 对 let 变量收窄失效
  const chart = chartInstance
  const zr = chart.getZr()

  // 鼠标按下：检测是否点击在 markLine 附近（2% Y轴范围容差）
  zr.on('mousedown', (event: any) => {
    const pointInChart = chart.convertFromPixel('grid', [
      event.offsetX,
      event.offsetY,
    ])
    if (!pointInChart) return
    const [, yValue] = pointInChart
    const maxValue = localMaxValue.value
    const minValue = localMinValue.value

    if (!Number.isFinite(maxValue) && !Number.isFinite(minValue)) return

    const maxDiff = Number.isFinite(maxValue)
      ? Math.abs(yValue - (maxValue as number))
      : Number.POSITIVE_INFINITY
    const minDiff = Number.isFinite(minValue)
      ? Math.abs(yValue - (minValue as number))
      : Number.POSITIVE_INFINITY
    const threshold = getYAxisRange() * 0.02 // 2% 容差

    if (maxDiff < threshold && maxDiff <= minDiff) {
      isDragging.value = true
      dragTarget.value = 'max'
      zr.setCursorStyle('ns-resize')
    } else if (minDiff < threshold) {
      isDragging.value = true
      dragTarget.value = 'min'
      zr.setCursorStyle('ns-resize')
    }
  })

  // 鼠标移动：拖拽中更新值，或非拖拽时检测 hover 光标
  zr.on('mousemove', (event: any) => {
    if (!isDragging.value) {
      const pointInChart = chart.convertFromPixel('grid', [
        event.offsetX,
        event.offsetY,
      ])
      if (!pointInChart) return
      const [, yValue] = pointInChart
      const maxValue = localMaxValue.value
      const minValue = localMinValue.value

      const maxDiff = Number.isFinite(maxValue)
        ? Math.abs(yValue - (maxValue as number))
        : Number.POSITIVE_INFINITY
      const minDiff = Number.isFinite(minValue)
        ? Math.abs(yValue - (minValue as number))
        : Number.POSITIVE_INFINITY
      const threshold = getYAxisRange() * 0.02

      if (maxDiff < threshold || minDiff < threshold) {
        zr.setCursorStyle('ns-resize')
      } else {
        zr.setCursorStyle('default')
      }
      return
    }

    // 拖拽中：仅更新本地阈值，松手后再 emit / 全量刷新
    const pointInChart = chart.convertFromPixel('grid', [
      event.offsetX,
      event.offsetY,
    ])
    if (!pointInChart) return
    const [, yValue] = pointInChart

    const { maxLimit, minLimit } = resolveScaledDragLimits()
    const gap = getMinMarkGapScaled()

    if (dragTarget.value === 'max') {
      const floor =
        (Number.isFinite(localMinValue.value)
          ? (localMinValue.value as number) + gap
          : minLimit) ?? yValue
      let next = Math.max(yValue, floor)
      if (maxLimit !== undefined) next = Math.min(next, maxLimit)
      localMaxValue.value = next
    } else if (dragTarget.value === 'min') {
      const ceil =
        (Number.isFinite(localMaxValue.value)
          ? (localMaxValue.value as number) - gap
          : maxLimit) ?? yValue
      let next = Math.min(yValue, ceil)
      if (minLimit !== undefined) next = Math.max(next, minLimit)
      localMinValue.value = next
    }

    scheduleMarkLinePatch()
  })

  // 鼠标释放 / 离开：同步父组件并全量刷新图表
  const endDrag = () => {
    if (!isDragging.value) return

    const target = dragTarget.value
    const { maxLimit, minLimit } = resolveScaledDragLimits()
    const gap = getMinMarkGapScaled()

    if (
      target === 'max' &&
      Number.isFinite(localMaxValue.value) &&
      maxLimit !== undefined &&
      (localMaxValue.value as number) > maxLimit
    ) {
      localMaxValue.value = maxLimit
    } else if (
      target === 'min' &&
      Number.isFinite(localMinValue.value) &&
      minLimit !== undefined &&
      (localMinValue.value as number) < minLimit
    ) {
      localMinValue.value = minLimit
    }

    // 松手后保证最大线始终高于最小线，避免叠线后无法再次拖拽
    if (
      Number.isFinite(localMaxValue.value) &&
      Number.isFinite(localMinValue.value) &&
      (localMaxValue.value as number) <= (localMinValue.value as number)
    ) {
      if (target === 'max') {
        localMaxValue.value = (localMinValue.value as number) + gap
      } else if (target === 'min') {
        localMinValue.value = (localMaxValue.value as number) - gap
      }
    }

    if (target === 'max' && Number.isFinite(localMaxValue.value)) {
      emit(
        'update:maxValue',
        roundTo4((localMaxValue.value as number) / scaleFactor.value)
      )
    } else if (target === 'min' && Number.isFinite(localMinValue.value)) {
      emit(
        'update:minValue',
        roundTo4((localMinValue.value as number) / scaleFactor.value)
      )
    }

    isDragging.value = false
    dragTarget.value = ''
    zr.setCursorStyle('default')
    cancelMarkLinePatch()
    nextTick(updateChart)
  }

  zr.on('mouseup', endDrag)
  zr.on('mouseleave', endDrag)
}

const decodeSvgDataUrl = (dataUrl: string): string | undefined => {
  const match = dataUrl.match(/^data:image\/svg\+xml(?:;[^,]*)?,(.*)$/i)
  if (!match) return undefined

  const payload = match[1] || ''
  const isBase64 = /;base64,/i.test(dataUrl)

  try {
    return isBase64 ? atob(payload) : decodeURIComponent(payload)
  } catch {
    return undefined
  }
}

/** 导出用：将当前图表转为 SVG 字符串 */
const getExportSvgMarkup = (): string | undefined => {
  if (!chartInstance) return undefined
  const svgRenderer = chartInstance as echarts.ECharts & {
    renderToSVGString?: () => string
  }
  if (typeof svgRenderer.renderToSVGString === 'function') {
    return svgRenderer.renderToSVGString()
  }
  const dataUrl = chartInstance.getDataURL({
    type: 'svg',
    backgroundColor: '#ffffff',
  })
  if (typeof dataUrl !== 'string') return undefined
  return decodeSvgDataUrl(dataUrl)
}

/** 导出用：直接获取 PNG dataURL，适合完整图等复杂配置 */
const getExportPngDataUrl = (): string | undefined => {
  if (!chartInstance) return undefined
  const dataUrl = chartInstance.getDataURL({
    type: 'png',
    pixelRatio: 2,
    backgroundColor: '#ffffff',
  })
  return typeof dataUrl === 'string' ? dataUrl : undefined
}

/** 暴露实例方法，供父组件调用 */
defineExpose({
  resize: () => chartInstance?.resize(),
  getInstance: () => chartInstance,
  getExportSvgMarkup,
  getExportPngDataUrl,
})
</script>

<style scoped>
.curve-chart {
  width: 100%;
}

.curve-chart.sparkline {
  cursor: pointer;
  transition: opacity 0.2s;
}

.curve-chart.sparkline:hover {
  opacity: 0.8;
}
</style>
