<template>
  <div
    class="chart telemetry-frame rounded-[12px] p-[10px] pb-0"
    id="telemetry-frame"
    ref="telemetryFrameRef"
    :class="[showChartPanel ? 'h-[268px]' : 'h-[118px]']"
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
            {{ RTTStore.lastTelemetryPlan?.code || '未匹配到圈次' }}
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
      <div>
        <!-- 手动折叠按钮 -->
        <button
          @click="toggleChartPanel"
          class="collapse-btn rounded border px-2 py-1 text-[10px]"
          :title="showChartPanel ? '折叠图表' : '展开图表'"
        >
          <svg-icon
            icon-class="expand"
            size="12px"
            :color="themeColors.iconColor"
          />
        </button>
      </div>
    </div>

    <div
      class="header mt-[4px] flex items-center justify-between"
      v-if="lastTelemetryPlan"
    >
      <div class="time time-start text-xxxs">
        {{ lastTelemetryPlan.scheduledStartTime }}
      </div>
      <div class="time time-end text-xxxs">
        {{ lastTelemetryPlan.scheduledEndTime }}
      </div>
    </div>

    <!-- 进度条始终显示 -->
    <div class="progress-panel p-2">
      <Progress
        class="progress-bar"
        :percentage="getPercentage"
        :format="formatPercentage"
        :status="percentageColors"
      >
        <div class="text-xs">{{ getPercentage }}%</div>
      </Progress>
    </div>

    <!-- 图表面板 - 可折叠 -->
    <div
      v-show="showChartPanel"
      class="chart-panel relative"
      :style="{ height: showChartPanel ? 'calc(100% - 110px)' : '0px' }"
    >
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

    <WebSocket
      v-if="dataSource === 'websocket'"
      ref="webSocket"
      :pageName="'[实时遥测帧]'"
      url="socket/sat-info"
      @reconnect="reconnectSocket"
      @on-w-s-message="onWSMessage"
    />
  </div>
</template>

<script lang="ts" setup>
// import down from '@/assets/icons/down.png'
import * as echarts from 'echarts'
import {
  getLastTelemetryPlanApi,
  LastTelemetryPlan,
} from '@common/api/sat-basic/constellation'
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
import { FormLabel, Select, SelectOption, WebSocket } from '@monorepo/ui'

import { queryTelemetryFrameQualityData } from '@/api/sat-telemetry/types/TelemetryFrameModelTypes'
import { useAppStore, useRealTimeTelemetryStore, useThemeStore } from '@/store'
import { duration } from '@/utils/dateUtils'
import { urlDownload, useProgressPercentage } from '@/utils/globalFunction'

import {
  TagsTypeMap,
  useTelemetryFrameWebsocket,
} from '../hooks/TelemetryFrame'

type PropsType = {
  tableWidth: number
  // 数据源类型：'websocket' 使用 WebSocket 推送实时数据，'http' 使用 HTTP 请求历史数据
  dataSource?: 'websocket' | 'http'
  // HTTP 模式下的历史数据
  historyData?: queryTelemetryFrameQualityData
  // HTTP 模式下的遥测计划信息（可选，如果不提供则使用 store 中的数据）
  telemetryPlan?: LastTelemetryPlan
}
const props = withDefaults(defineProps<PropsType>(), {
  tableWidth: 0,
  dataSource: 'websocket',
})

/**
 *  模拟数据
 */
// const { MData } = useMockTelemetryFrameWebsocket()

const app = useAppStore()
const themeStore = useThemeStore()
const RTTStore = useRealTimeTelemetryStore()

// 使用进度百分比计算函数
const { getProgressPercentage, percentageColors } = useProgressPercentage()

// 图表面板显示状态 - 改为控制图表面板
const showChartPanel = ref(false)

// 手动切换图表面板
const toggleChartPanel = () => {
  showChartPanel.value = !showChartPanel.value
}

// 监听图表面板显示状态
watch(
  () => showChartPanel.value,
  (val) => {
    if (val) {
      // 等待DOM更新后重新计算图表尺寸
      nextTick(() => {
        setTimeout(() => {
          MAX_RETRIES = 0
          setDataHeight()
          initChart()
          chart.value?.resize()
        }, 300) // 等待动画完成
      })
    }
  }
)

// 主题颜色配置
const themeColors = computed(() => {
  const isDark = themeStore.theme === 'dark' // 根据实际的主题枚举值调整

  return {
    // 背景色
    backgroundColor: isDark ? '#0e0f11' : '#f5f7fa',

    // 文字颜色
    textColor: isDark ? '#ffffff' : '#333333',
    legendTextColor: isDark ? '#e7eff9' : '#333333',

    // 图标颜色
    iconColor: isDark ? '#8e8e8e' : '#666666',

    // 工具提示背景
    tooltipBg: isDark ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.95)',

    // 下载按钮背景
    downloadBg: isDark ? '#3d3c40' : '#f5f5f5',

    // 数据缩放背景
    dataZoomBg: isDark ? '#242424' : '#f0f0f0',

    // 图表颜色保持不变（这些颜色在深浅主题下都有良好的对比度）
    normalFrameColor: '#5bb1a6',
    errorFrameColor: '#f56c6c',
    abnormalFrameColor: '#e0b83e',
  }
})

const barWidth = 10 + 2
const borderRadius = 2
const telemetryFrameRef = ref()
const { width, height } = useElementSize(telemetryFrameRef)

const targetPoints = computed(() => {
  return (width.value * 0.88) / barWidth || 0 // 目标显示的数据点数
})

/**
 * WebSocket（仅在 websocket 模式下使用）
 */
const { onWSMessage, reconnectSocket, webSocket, socketData } =
  props.dataSource === 'websocket'
    ? useTelemetryFrameWebsocket()
    : {
        onWSMessage: () => {},
        reconnectSocket: () => {},
        webSocket: ref(),
        socketData: ref(),
      }

// 数据高度
const dataHeight = ref(0)
let MAX_RETRIES = 0
const setDataHeight = () => {
  if (!showChartPanel.value) {
    return
  }
  if (MAX_RETRIES > 30) {
    return
  }
  // 获取图表容器的高度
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

const chartData = ref<queryTelemetryFrameQualityData>()
const initChart = () => {
  if (MAX_RETRIES > 30) {
    return
  }
  if (chart.value) {
    chart.value.dispose()
  }

  if (!chartData.value) {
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

  // 确保容器可见且有尺寸
  if (chartContainer.clientWidth === 0 || chartContainer.clientHeight === 0) {
    // 如果面板应该显示但还没有尺寸，重试
    if (showChartPanel.value) {
      return setTimeout(() => {
        initChart()
      }, 100)
    }
    // 如果面板隐藏，则不初始化
    return
  }

  console.log(chartContainer, 'chartContainer')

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
        // 坐标轴指示器，坐标轴触发有效
        type: 'shadow', // 默认为直线，可选为：'line' | 'shadow'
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
      left: '3%',
      right: '2%',
      bottom: '20%',
      containLabel: true,
    },
    xAxis: [
      {
        type: 'category',
        boundaryGap: true,
        data: chartData.value.timeList,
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
        data: chartData.value.rightList.map((i) => (i ? barWidth : 0)),
        markPoint: {
          symbolSize: 1,
          data: chartData.value.tags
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
        data: chartData.value.emptyList.map((i) => (i ? barWidth : 0)),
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
  autoUpdateChart()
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

/**
 * 获取数据更新图表
 * WebSocket 模式：监听 socketData
 * HTTP 模式：监听 historyData prop
 */
const currentData = computed(() => {
  if (props.dataSource === 'http') {
    return props.historyData
  }
  return socketData.value
})

watch([() => currentData.value], () => {
  updateChart()
})

const updateChart = async () => {
  chartData.value = currentData.value
  if (!chartData.value) return

  const options = chart.value?.getOption()
  if (!options) {
    initChart()
    return
  }

  const totalPoints = chartData.value.timeList.length
  const visiblePoints = targetPoints.value

  // 更新数据
  options.xAxis[0].data = chartData.value.timeList
  options.series[0].data = chartData.value.rightList.map((i) =>
    i ? barWidth : 0
  )
  options.series[1].data = chartData.value.emptyList.map((i) =>
    i ? barWidth : 0
  )
  if (!options.series[0].markPoint) {
    options.series[0].markPoint = {
      symbolSize: 1,
      data: [],
    }
  }

  options.series[0].markPoint.data = chartData
    .value!.tags!.map((i) => {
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

//  zoom start 的辅助函数
const getZoomStart = (totalPoints: number) => {
  if (totalPoints <= targetPoints.value) {
    return 0
  }
  return Math.max(0, 100 - (targetPoints.value / totalPoints) * 100)
}

let autoTimer = 0
const autoUpdateChart = () => {
  // HTTP 模式下不需要自动更新遥测计划
  if (props.dataSource === 'http') {
    return
  }

  if (!lastTelemetryPlan.value || !lastTelemetryPlan.value.id) {
    return setTimeout(() => {
      autoUpdateChart()
    }, 3000)
  }

  clearInterval(autoTimer)
  clearInterval(lastTelemetryPlanTimer)
  lastTelemetryPlanTimer = setInterval(() => {
    getLastTelemetryPlan()
    if (lastTelemetryPlan.value && lastTelemetryPlan.value.id) {
      if (
        lastTelemetryPlan.value.actualEndTime &&
        duration(lastTelemetryPlan.value.actualEndTime, new Date(), 'minutes') >
          10
      ) {
        clearInterval(autoTimer)
        return
      }
    }
  }, 10000)

  if (
    lastTelemetryPlan.value.actualEndTime &&
    duration(lastTelemetryPlan.value.actualEndTime, new Date(), 'minutes') > 10
  ) {
    return
  }
}

onBeforeUnmount(() => {
  clearInterval(autoTimer)
  clearInterval(lastTelemetryPlanTimer)
})

function checkArrayLength(arr: number[] | string[]) {
  const length = arr.length
  if (length <= targetPoints.value) {
    return 100
  }
  const percentage = Number(((targetPoints.value / length) * 100).toFixed(3))
  return percentage
}

/**
 * 获取当前卫星圈次信息
 * HTTP 模式下可以使用传入的 telemetryPlan prop，或继续从 API 获取
 */
const lastTelemetryPlan = ref<LastTelemetryPlan>()
let lastTelemetryPlanTimer = 0
const getLastTelemetryPlan = async () => {
  // HTTP 模式下，如果传入了 telemetryPlan prop，优先使用
  if (props.dataSource === 'http' && props.telemetryPlan) {
    lastTelemetryPlan.value = props.telemetryPlan
    RTTStore.setLastTelemetryPlan({
      ...props.telemetryPlan,
      satelliteId: app.satellite?.id || props.telemetryPlan.satelliteId,
    })
    return
  }

  // WebSocket 模式或未传入 telemetryPlan 时，从 API 获取
  if (app.satellite?.id) {
    try {
      const res = await getLastTelemetryPlanApi(app.satellite.id)
      if (res.status) {
        lastTelemetryPlan.value = res.info

        if (
          RTTStore.lastTelemetryPlan?.id &&
          RTTStore.lastTelemetryPlan.id !== res.info.id
        ) {
          resizeChart()
        }

        // 如果未过境则每分钟请求一次
        if (!res.info.actualEndTime) {
          setTimeout(() => {
            getLastTelemetryPlan()
          }, 1000 * 60)
        }

        if (!res.info) {
          // @ts-ignore
          RTTStore.setLastTelemetryPlan({})
        } else {
          RTTStore.setLastTelemetryPlan({
            ...res.info,
            satelliteId: app.satellite.id,
          })
        }
      }
    } catch (error) {
      // @ts-ignore
      RTTStore.setLastTelemetryPlan({})
    }
  }
}

const formatPercentage = (percentage: number) => {
  return `${percentage}%`
}

watch([() => app.satellite?.id], () => {
  // HTTP 模式下，如果数据由外部传入，不需要重置
  if (props.dataSource === 'http') {
    getLastTelemetryPlan()
    return
  }

  chartData.value = {
    timeList: [],
    rightList: [],
    emptyList: [],
  }

  getLastTelemetryPlan()
  setTimeout(() => {
    initChart()
  }, 300)
})

// HTTP 模式下，监听 telemetryPlan prop 的变化
watch([() => props.telemetryPlan], () => {
  if (props.dataSource === 'http') {
    getLastTelemetryPlan()
  }
})

const chart = ref()
onMounted(() => {
  updateChart()
  getLastTelemetryPlan()
  setDataHeight()
})

/**
 * 动态宽度
 */
let mainWidthTimer: any
watch([() => app.containerSize.width, () => props.tableWidth], () => {
  restoreChart()
})

const restoreChart = () => {
  clearTimeout(mainWidthTimer)
  mainWidthTimer = setTimeout(() => {
    if (app.containerSize.width > 100) {
      MAX_RETRIES = 0
      resizeChart()
      setDataHeight()
    }
  }, 100)
}

/**
 * 重绘
 */
let timer: any
const resizeChart = () => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    setDataHeight()
    initChart()
    chart.value?.resize()
  }, 100)
}

/**
 * 下载图片
 */
const downloadChart = (data: any) => {
  const src = chart.value.getDataURL({
    pixelRatio: 2,
    backgroundColor: themeColors.value.backgroundColor,
  })
  urlDownload(src, data.paraName)
}

// 组件卸载时清理所有定时器
onBeforeUnmount(() => {
  // 销毁图表
  if (chart.value) {
    chart.value.dispose()
  }
  nextTick(() => {
    clearInterval(autoTimer)
    clearTimeout(timer)
    clearInterval(lastTelemetryPlanTimer)
  })
})

/**
 * 计算进度条
 */
const getPercentage = computed(() => {
  if (!RTTStore.lastTelemetryPlan) {
    return 0
  }

  let systemTime = new Date().toISOString()

  if (app.systemTime) {
    systemTime = app.systemTime
  }

  return Math.floor(
    getProgressPercentage(RTTStore.lastTelemetryPlan, systemTime)
  )
})

const timeDesc = computed(() => {
  if (!RTTStore.lastTelemetryPlan) {
    return ''
  }

  // 如果实际开始时间为空，显示预计开始时间
  if (
    !RTTStore.lastTelemetryPlan.actualStartTime &&
    RTTStore.lastTelemetryPlan.scheduledStartTime
  ) {
    return `预计过境${minutesFromNow(RTTStore.lastTelemetryPlan.scheduledStartTime)}`
  }
  if (RTTStore.lastTelemetryPlan.actualEndTime) {
    return `已过境${minutesFromNow(RTTStore.lastTelemetryPlan.actualEndTime)}`
  } else if (RTTStore.lastTelemetryPlan.actualStartTime) {
    return '正在过境'
  }

  return ''
})

watch([() => timeDesc.value], () => {
  if (timeDesc.value === '正在过境') {
    showChartPanel.value = true
  }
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
</script>

<style scoped lang="scss">
.chart {
  padding: 16px 12px 0;
  background-color: var(--fill-base);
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

  // 折叠按钮样式
  .collapse-btn {
    background-color: var(--fill-base);
    border-color: var(--form-border);
    color: v-bind('themeColors.textColor');
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      background-color: var(--primary-color);
      border-color: var(--border-dark);
      color: #ced0d7;
    }
  }

  .progress-panel {
    padding: 8px 16px;
    margin-bottom: 8px;

    .progress-bar {
      width: 100%;
      --p-progressbar-value-background: var(--primary-color);
      --p-progressbar-background: #ced0d7;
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
