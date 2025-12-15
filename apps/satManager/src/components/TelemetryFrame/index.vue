<template>
  <div
    class="chart telemetry-frame h-[268px] rounded-[4px] border border-(--border-dark) p-[10px] pb-0"
    id="telemetry-frame"
    ref="telemetryFrameRef"
  >
    <div class="telemetry-frame-info mb-[4px] flex justify-between">
      <div>
        <div class="flex items-center gap-[4px]">
          <Tag
            labelClassName="text-[10px]"
            class="plan min-w-[130px]"
            size="small"
            effect="light"
          >
            {{ data?.telemetryPlan?.code || '未匹配到圈次' }}
          </Tag>
        </div>
      </div>
      <div>
        <Tag
          labelClassName="text-[10px]"
          class="plan"
          size="small"
          :type="timeDesc === '正在过境' ? 'success' : 'info'"
          effect="light"
        >
          {{ timeDesc || '未过境' }}
        </Tag>
      </div>
    </div>

    <div
      class="header mt-[4px] flex items-center justify-between"
      v-if="data?.telemetryPlan"
    >
      <div class="time time-start text-xxxs">
        {{ data.telemetryPlan.scheduledStartTime }}
      </div>
      <div class="time time-end text-xxxs">
        {{ data.telemetryPlan.scheduledEndTime }}
      </div>
    </div>

    <!-- 进度条 -->
    <div class="progress-panel p-2">
      <Progress
        class="progress-bar"
        :percentage="getPercentage"
        :format="formatPercentage"
        :color="percentageColors"
      >
        <div class="text-xs">{{ getPercentage }}%</div>
      </Progress>
    </div>

    <!-- 图表面板 -->
    <div class="chart-panel relative" style="height: calc(100% - 100px)">
      <div id="chart" class="chart-container"></div>
      <div
        @click="downloadChart"
        class="down-img absolute top-[9px] right-[10px] flex items-center justify-center"
      >
        <svg-icon
          class="top-1 scale-75"
          icon-class="down"
          size="11px"
          :color="themeColors.iconColor"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import * as echarts from 'echarts'
import { useAppStore, useThemeStore } from '@common/store'
import { useElementSize } from '@vueuse/core'
import dayjs from 'dayjs'

import {
  computed,
  markRaw,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import { Progress, Tag } from '@monorepo/ui'

import { urlDownload, useProgressPercentage } from '@/utils/globalFunction'

// 中文映射
const TagsTypeMap = {
  1: {
    label: '前',
    color: '#5bb1a6',
  },
  2: {
    label: '令',
    color: '#5bb1a6',
  },
  3: {
    label: '令',
    color: '#e0727a',
  },
  4: {
    label: '站',
    color: '#5bb1a6',
  },
  5: {
    label: '站',
    color: '#e0727a',
  },
  6: {
    label: '后',
    color: '#5bb1a6',
  },
  7: {
    label: '警',
    color: '#e0727a',
  },
}

// Props 类型定义
type ChartDataType = {
  timeList: string[]
  rightList: number[]
  emptyList: number[]
  tags?: Array<{
    idx: number
    types: string[]
  }>
}

type TelemetryPlanType = {
  code?: string
  scheduledStartTime?: string
  scheduledEndTime?: string
  actualStartTime?: string
  actualEndTime?: string
}

type PropsType = {
  // 组件数据
  data?: {
    chartData?: ChartDataType
    telemetryPlan?: TelemetryPlanType
  }
  // 表格宽度（用于计算图表宽度）
  tableWidth?: number
  // 容器宽度（用于响应式）
  containerWidth?: number
}

const props = withDefaults(defineProps<PropsType>(), {
  tableWidth: 0,
  containerWidth: 0,
})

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
    abnormalFrameColor: '#e0b83e',
  }
})

const barWidth = 10 + 2
const borderRadius = 2
const telemetryFrameRef = ref()
const { width, height } = useElementSize(telemetryFrameRef)

const { percentageColors, getProgressPercentage } = useProgressPercentage()

const targetPoints = computed(() => {
  return (width.value * 0.88) / barWidth || 0
})

// 数据高度
const dataHeight = ref(0)
let MAX_RETRIES = 0
const setDataHeight = () => {
  if (MAX_RETRIES > 30) {
    return
  }
  const chartContainer = document.querySelector('.chart-container')
  const height = chartContainer?.clientHeight || 0

  if (!height) {
    return setTimeout(() => {
      MAX_RETRIES += 1
      setDataHeight()
    }, 100)
  }
  MAX_RETRIES = 0
  dataHeight.value = height
}

const chart = ref()

const initChart = () => {
  if (MAX_RETRIES > 30) {
    return
  }
  if (chart.value) {
    chart.value.dispose()
  }

  if (!props.data?.chartData) {
    return setTimeout(() => {
      MAX_RETRIES += 1
      initChart()
    }, 100)
  }

  const chartContainer = document.querySelector('.chart-container')
  if (!chartContainer) {
    return setTimeout(() => {
      initChart()
    }, 100)
  }

  chart.value = markRaw(echarts.init(chartContainer as HTMLElement))
  const height = dataHeight.value
  if (!height) {
    return setTimeout(() => {
      initChart()
    }, 100)
  }

  const maxHeight = height - height * 0.2 - height * 0.3 - height * 0.1
  let options = {
    legend: {
      top: '3%',
      right: '100',
      itemWidth: 10,
      itemHeight: 10,
      textStyle: {
        color: themeColors.value.legendTextColor,
        fontSize: 10,
      },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      padding: 0,
      borderColor: 'rgba(000,000,000,0.3)',
      backgroundColor: themeColors.value.tooltipBg,
      formatter: (param: any[]) => {
        const item = param.find((i) => i.data)
        const mapColor: any = {
          正常帧: themeColors.value.normalFrameColor,
          错误帧: themeColors.value.errorFrameColor,
          异常帧: themeColors.value.abnormalFrameColor,
        }
        return `<div style="min-width: 200px; backdrop-filter: blur(10px);padding: 10px; color: ${themeColors.value.textColor}">
        <div class="flex">${param[0].axisValue}</div>
          <div> <span style="display:inline-block;margin-right:4px;border-radius:2px;width:10px;height:10px;background-color:${mapColor[item?.seriesName]};"></span>  ${item?.seriesName} </div>
      </div>`
      },
    },
    backgroundColor: themeColors.value.backgroundColor,
    grid: {
      top: '30%',
      left: '0%',
      right: '1%',
      bottom: '10%',
      containLabel: true,
    },
    xAxis: [
      {
        type: 'category',
        boundaryGap: false,
        data: props.data.chartData.timeList,
        axisTick: {
          show: false,
        },
        axisLine: {
          onZero: false,
        },
        min: 0,
      },
    ],
    yAxis: {
      type: 'value',
      show: false,
      max: maxHeight,
      min: -1,
      splitLine: {
        show: false,
      },
      axisTick: {
        show: false,
      },
      axisLine: {
        lineStyle: {
          show: false,
          color: '#E5E5E5',
          width: 1,
        },
      },
    },
    series: [
      {
        name: '正常帧',
        type: 'bar',
        stack: 'total',
        barMinWidth: barWidth,
        barMaxWidth: barWidth,
        barCategoryGap: '0',
        itemStyle: {
          borderRadius: borderRadius,
          borderColor: 'transparent',
          borderWidth: 1,
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: themeColors.value.normalFrameColor },
            { offset: 1, color: themeColors.value.normalFrameColor },
          ]),
        },
        data: props.data.chartData.rightList.map((i) => (i ? barWidth : 0)),
        markPoint: {
          symbolSize: 1,
          data: props.data.chartData.tags
            ?.map((i) => {
              return i.types
                .map((v, index) => {
                  if (!TagsTypeMap[v]) {
                    return
                  }
                  return {
                    coord: [i.idx, (3 - index) * 20 + 10],
                    value: TagsTypeMap[v].label,
                    itemStyle: { color: 'transparent' },
                    label: {
                      fontSize: 10,
                      offset: [0, -20],
                      padding: 0,
                      color: '#29282d',
                      backgroundColor: TagsTypeMap[v].color,
                    },
                  }
                })
                .filter((i) => i)
            })
            .flat(),
        },
      },
      {
        name: '异常帧',
        type: 'bar',
        stack: 'total',
        itemStyle: {
          borderRadius: borderRadius,
          borderColor: 'transparent',
          borderWidth: 1,
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: themeColors.value.abnormalFrameColor },
            { offset: 1, color: themeColors.value.abnormalFrameColor },
          ]),
        },
        data: props.data.chartData.emptyList.map((i) => (i ? barWidth : 0)),
      },
    ],
  }

  const dataZoom = [
    {
      type: 'slider',
      xAxisIndex: 0,
      height: 20,
      bottom: '5%',
      start: Math.max(
        0,
        100 - (targetPoints.value / options.series[0].data.length) * 100
      ),
      end: 100,
      maxSpan: checkArrayLength(options.series[0].data),
      zoomLock: true,
      borderColor: 'transparent',
      backgroundColor: themeColors.value.dataZoomBg,
      brushSelect: false,
      showDataShadow: false,
    },
    {
      type: 'inside',
      xAxisIndex: 0,
      height: 20,
      bottom: '5%',
      zoomLock: true,
    },
  ]

  // @ts-ignore
  options['dataZoom'] = dataZoom
  if (options.series[0].data.length <= targetPoints.value) {
    // @ts-ignore
    options.xAxis[0].max = targetPoints.value
  }

  chart.value.setOption(options, true)
}

// 监听主题变化，重新渲染图表
watch(
  () => themeStore.theme,
  () => {
    if (chart.value) {
      initChart()
    }
  }
)

const updateChart = async () => {
  if (!props.data?.chartData) return

  const options = chart.value?.getOption()
  if (!options) {
    initChart()
    return
  }

  const totalPoints = props.data.chartData.timeList.length
  const visiblePoints = targetPoints.value

  // 更新数据
  options.xAxis[0].data = props.data.chartData.timeList
  options.series[0].data = props.data.chartData.rightList.map((i) =>
    i ? barWidth : 0
  )
  options.series[1].data = props.data.chartData.emptyList.map((i) =>
    i ? barWidth : 0
  )
  if (!options.series[0].markPoint) {
    options.series[0].markPoint = {
      symbolSize: 1,
      data: [],
    }
  }

  options.series[0].markPoint.data = (props.data.chartData.tags || [])
    .map((i) => {
      return i.types
        .map((v, index) => {
          if (!TagsTypeMap[v]) {
            return
          }
          return {
            coord: [i.idx, (3 - index) * 20 + 10],
            value: TagsTypeMap[v].label,
            itemStyle: { color: 'transparent' },
            label: {
              fontSize: 10,
              offset: [0, -20],
              padding: 0,
              color: '#29282d',
              backgroundColor: TagsTypeMap[v].color,
            },
          }
        })
        .filter((i) => i)
    })
    .flat()

  // 计算新的缩放范围
  const newStart = getZoomStart(totalPoints)

  options.dataZoom[0].start = newStart
  options.dataZoom[0].end = 100

  // 如果数据点数小于目标显示点数，设置 x 轴的最大值
  if (totalPoints <= visiblePoints) {
    options.xAxis[0].max = visiblePoints
  } else {
    options.xAxis[0].max = undefined
  }

  chart.value.setOption(options, true)
}

// zoom start 的辅助函数
const getZoomStart = (totalPoints: number) => {
  if (totalPoints <= targetPoints.value) {
    return 0
  }
  return Math.max(0, 100 - (targetPoints.value / totalPoints) * 100)
}

function checkArrayLength(arr: number[] | string[]) {
  const length = arr.length
  if (length <= targetPoints.value) {
    return 100
  }
  const percentage = Number(((targetPoints.value / length) * 100).toFixed(3))
  return percentage
}

const formatPercentage = (percentage: number) => {
  return `${percentage}%`
}

onMounted(() => {
  updateChart()
  setDataHeight()
})

// 动态宽度
let mainWidthTimer: any
watch([() => props.containerWidth, () => props.tableWidth], () => {
  restoreChart()
})

const restoreChart = () => {
  clearTimeout(mainWidthTimer)
  mainWidthTimer = setTimeout(() => {
    if (props.containerWidth && props.containerWidth > 100) {
      MAX_RETRIES = 0
      resizeChart()
      setDataHeight()
    }
  }, 100)
}

// 重绘
let timer: any
const resizeChart = () => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    setDataHeight()
    initChart()
    chart.value?.resize()
  }, 100)
}

// 下载图片
const downloadChart = (data: any) => {
  const src = chart.value.getDataURL({
    pixelRatio: 2,
    backgroundColor: themeColors.value.backgroundColor,
  })
  urlDownload(src, data.paraName)
}

// 组件卸载时清理
onBeforeUnmount(() => {
  if (chart.value) {
    chart.value.dispose()
  }
  nextTick(() => {
    clearTimeout(timer)
  })
})

// 计算进度条
const getPercentage = computed(() => {
  if (!props.data?.telemetryPlan) {
    return 0
  }
  let systemTime = new Date().toISOString()
  if (app.systemTime) {
    systemTime = app.systemTime
  }
  return getProgressPercentage(props.data.telemetryPlan, systemTime)

  // if (!props.data?.telemetryPlan) {
  //   return 0
  // }
  // if (props.data.telemetryPlan.actualEndTime) return 100
  // if (props.data.telemetryPlan.actualStartTime) {
  //   const actualTimeDiff = dayjs().diff(
  //     dayjs(props.data.telemetryPlan.actualStartTime),
  //     'second'
  //   )
  //   const scheduleTimeDiff = dayjs(
  //     props.data.telemetryPlan.scheduledEndTime
  //   ).diff(dayjs(props.data.telemetryPlan.scheduledStartTime), 'second')
  //   const percentage = Math.floor((actualTimeDiff / scheduleTimeDiff) * 100)
  //   return percentage > 100 ? 100 : percentage > 0 ? percentage : 0
  // }
  // return 0
})

const timeDesc = computed(() => {
  if (!props.data?.telemetryPlan) {
    return ''
  }

  // 如果实际开始时间为空，显示预计开始时间
  if (
    !props.data.telemetryPlan.actualStartTime &&
    props.data.telemetryPlan.scheduledStartTime
  ) {
    return `预计过境${minutesFromNow(props.data.telemetryPlan.scheduledStartTime)}`
  }
  if (props.data.telemetryPlan.actualEndTime) {
    return `已过境${minutesFromNow(props.data.telemetryPlan.actualEndTime)}`
  } else if (props.data.telemetryPlan.actualStartTime) {
    return '正在过境'
  }

  return ''
})

function minutesFromNow(dateTimeString: string) {
  const inputTime = new Date(dateTimeString)
  const currentTime = new Date()
  // @ts-ignore
  const diffInMilliseconds = currentTime - inputTime
  const diffInMinutes = Math.floor(diffInMilliseconds / 1000 / 60)

  // 判断是否超过 24 小时
  if (diffInMinutes >= 1440) {
    const days = Math.abs(Math.floor(diffInMinutes / 1440))
    return `${days} 天前`
  }
  // 判断是否超过 60 分钟
  else if (diffInMinutes >= 60) {
    const hours = Math.abs(Math.floor(diffInMinutes / 60))
    return `${hours} 小时前`
  }
  // 小于 60 分钟
  else {
    return `${Math.abs(diffInMinutes)} 分钟前`
  }
}

// 监听数据变化
watch(
  () => props.data,
  () => {
    updateChart()
  },
  { deep: true, immediate: true }
)
</script>

<style scoped lang="scss">
.chart {
  padding: 16px 12px 0;
  border: 1px solid var(--border-dark);
  transition: height 0.3s ease;

  .header {
    height: 22px;

    .time {
      min-width: 78px;
    }

    .status {
      min-width: 70px;
    }
  }

  .progress-panel {
    padding: 8px 16px;
    margin-bottom: 8px;

    .progress-bar {
      width: 100%;
    }
  }

  .chart-panel {
    transition: height 0.3s ease;
    overflow: hidden;

    .chart-container {
      width: 100%;
      height: 100%;
      min-height: 0;
    }
  }

  .down-img {
    width: 28px;
    height: 16px;
    margin-left: 8px;
    line-height: 16px;
    text-align: center;
    cursor: pointer;
    background-color: v-bind('themeColors.downloadBg');
    border-radius: 24px;

    &:hover {
      :deep(use) {
        fill: v-bind('themeColors.textColor') !important;
      }
    }
  }
}

.telemetry-frame-info {
  :deep(.p-button) {
    border-radius: 4px !important;

    &.plan {
      background: #323137 !important;
      border-color: #323137 !important;
    }

    &.admit {
      padding-right: 0 !important;
      padding-left: 0 !important;
    }
  }
}
</style>
