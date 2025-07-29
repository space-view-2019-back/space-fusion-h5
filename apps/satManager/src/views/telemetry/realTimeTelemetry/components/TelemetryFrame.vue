<template>
  <div
    class="chart telemetry-frame rounded-[12px] p-[10px] pb-0"
    id="telemetry-frame"
    ref="telemetryFrameRef"
  >
    <div class="telemetry-frame-info mb-[4px] flex justify-between">
      <div>
        <Tag
          labelClassName="text-[10px]"
          class="plan min-w-[130px]"
          size="small"
          effect="light"
        >
          {{ RTTStore.lastTelemetryPlan?.code || '未匹配到圈次' }}
        </Tag>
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
        <!-- <Button labelClassName="text-[10px]" size="small">TCP管理</Button> -->
        <!-- 寰宇喀什7.3米站 -->
        <!-- <Tag labelClassName="text-[10px]" size="small" effect="light"></Tag> -->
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
    <Progress
      class="progress-bar"
      :percentage="getPercentage"
      :format="formatPercentage"
      :status="timeDesc === '正在过境' ? 'success' : ''"
    >
      <div class="text-xs">{{ getPercentage }}%</div>
    </Progress>

    <div class="relative h-full">
      <div id="chart"></div>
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
      ref="webSocket"
      :pageName="'[实时遥测帧]'"
      @reconnect="reconnectSocket"
      @on-w-s-message="onWSMessage"
    />
  </div>
</template>

<script lang="ts" setup>
// import down from '@/assets/icons/down.png'
import * as echarts from 'echarts'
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
import {
  Button,
  EditableText,
  Popconfirm,
  Progress,
  SvgUpload,
  Tag,
  Tooltip,
} from '@monorepo/ui'

import WebSocket from '@/components/WebSocket.vue'

import {
  getLastTelemetryPlanApi,
  LastTelemetryPlan,
} from '@/api/sat-basic/constellation'
import { queryTelemetryFrameQualityDataApi } from '@/api/sat-telemetry/TelemetryFrameModel'
import { queryTelemetryFrameQualityData } from '@/api/sat-telemetry/types/TelemetryFrameModelTypes'
import { useAppStore } from '@/store/modules/app'
import { useThemeStore } from '@/store/modules/theme'
import { useRealTimeTelemetryStore } from '@/store/modules/realTimeTelemetry'
import { duration } from '@/utils/dateUtils'
import { urlDownload } from '@/utils/globalFunction'

import {
  TagsTypeMap,
  useMockTelemetryFrameWebsocket,
  useTelemetryFrameWebsocket,
} from '../hooks/TelemetryFrame'

type PropsType = {
  tableWidth: number
}
const props = withDefaults(defineProps<PropsType>(), {
  tableWidth: 0,
})

/**
 *  模拟数据
 */
// const { MData } = useMockTelemetryFrameWebsocket()

const app = useAppStore()
const themeStore = useThemeStore()
const RTTStore = useRealTimeTelemetryStore()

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
 * WebSocket
 */
const { onWSMessage, reconnectSocket, webSocket, socketData } =
  useTelemetryFrameWebsocket()

// 数据高度
const dataHeight = ref(0)
let MAX_RETRIES = 0
const setDataHeight = () => {
  if (MAX_RETRIES > 30) {
    return
  }
  const height = document.getElementById('chart')?.clientHeight || 0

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
  MAX_RETRIES = 0
  if (chart.value) {
    chart.value.dispose()
  }

  if (!chartData.value) {
    return setTimeout(() => {
      initChart()
    }, 100)
  }
  chart.value = markRaw(echarts.init(document.getElementById('chart')))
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
    // toolbox: {
    //   top: '-3%',
    //   feature: {
    //     saveAsImage: {
    //       title: '保存',
    //     },
    //   },
    // },
    grid: {
      top: '30%',
      left: '0%',
      right: '1%',
      // bottom: '15%',
      bottom: '20%',
      containLabel: true,
    },
    xAxis: [
      {
        type: 'category',
        boundaryGap: false, // 设置为 false 时，X 轴的两端将不留白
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
          show: false, //是否显示坐标轴轴线，
          color: '#E5E5E5', //x轴轴线的颜色
          width: 1, //x轴粗细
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
        barCategoryGap: '0', // 取消柱子之间的间距
        itemStyle: {
          borderRadius: borderRadius, // 这里设置圆角的大小
          //柱子颜色
          borderColor: 'transparent',
          borderWidth: 1,
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: themeColors.value.normalFrameColor }, //开始的颜色
            { offset: 1, color: themeColors.value.normalFrameColor }, //结束的颜色
          ]), //中间可以设置多个数值，0 为百分之0 所以可以按照自己的想法，百分之10一个颜色变化都可。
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
                      fontFamily: 'MiSans',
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
      // {
      //   name: '错误帧',
      //   type: 'bar',
      //   stack: 'total',
      //   itemStyle: {
      //     borderRadius: borderRadius, // 这里设置圆角的大小
      //     //柱子颜色
      //     borderColor: 'transparent',
      //     borderWidth: 1,
      //     // borderRadius: 20, // 这里设置圆角的大小
      //     color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
      //       { offset: 0, color: '#e0727a' }, //开始的颜色
      //       { offset: 1, color: '#e0727a' }, //结束的颜色
      //     ]),
      //   },
      //   data: chartData.value.wrongCountList.map((i) => (i ? barWidth : 0)),
      // },
      {
        name: '异常帧',
        type: 'bar',
        stack: 'total',
        itemStyle: {
          borderRadius: borderRadius, // 这里设置圆角的大小
          //柱子颜色
          borderColor: 'transparent',
          borderWidth: 1,
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: themeColors.value.abnormalFrameColor }, //开始的颜色
            { offset: 1, color: themeColors.value.abnormalFrameColor }, //结束的颜色
          ]),
          // borderRadius: 20, // 这里设置圆角的大小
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
      end: 100, // 数据窗口范围的结束百分比
      maxSpan: checkArrayLength(options.series[0].data),
      zoomLock: true,
      // 样式相关的属性
      borderColor: 'transparent',
      backgroundColor: themeColors.value.dataZoomBg, // 根据主题调整背景
      brushSelect: false,
      showDataShadow: false, // 隐藏数据阴影
    },
    {
      type: 'inside',
      xAxisIndex: 0,
      height: 20,
      bottom: '5%',
      zoomLock: true, // 禁止缩放
      // maxSpan: checkArrayLength(options.series[0].data),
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
 */
watch([() => socketData.value], () => {
  updateChart()
})

// watch([() => MData.value], () => {
//   updateChart()
// })

const updateChart = async () => {
  chartData.value = socketData.value
  // chartData.value = MData.value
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

  options.series[0].markPoint.data = chartData.value.tags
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
              fontFamily: 'MiSans',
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
    options.xAxis[0].max = undefined // 让 ECharts 自动计算最大值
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
      /* 如果 当前时间-预计结束时间>10分钟不再更新 */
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
  /* 如果 当前时间-预计结束时间>10分钟不再更新 */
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
  return percentage // 直接返回计算出的比例，不再限制范围
}

/**
 * 获取当前卫星圈次信息
 */
const lastTelemetryPlan = ref<LastTelemetryPlan>()
let lastTelemetryPlanTimer = 0
const getLastTelemetryPlan = async () => {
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

/**
 * 移动dataZoom
 */
function moveDataZoomToIndex(targetIndex: number, totalDataCount: number) {
  if (totalDataCount === 0) {
    return 0 // 防止除以0的情况
  }

  const percentage = (targetIndex / totalDataCount) * 100

  // 设置 dataZoom
  chart.value.setOption({
    dataZoom: [
      {
        start: percentage - percentage * 0.1,
        end: percentage + percentage * 0.1,
      },
    ],
  })
}
watch([() => app.satellite?.id], () => {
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
  if (RTTStore.lastTelemetryPlan.actualEndTime) return 100
  if (RTTStore.lastTelemetryPlan.actualStartTime) {
    const actualTimeDiff = dayjs().diff(
      dayjs(RTTStore.lastTelemetryPlan.actualStartTime),
      'second'
    )
    const scheduleTimeDiff = dayjs(
      RTTStore.lastTelemetryPlan.scheduledEndTime
    ).diff(dayjs(RTTStore.lastTelemetryPlan.scheduledStartTime), 'second')
    const percentage = Math.floor((actualTimeDiff / scheduleTimeDiff) * 100)
    return percentage > 100 ? 100 : percentage > 0 ? percentage : 0
  }
  return 0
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

function minutesFromNow(dateTimeString: string) {
  // 将输入的时间字符串转换为 Date 对象
  const inputTime = new Date(dateTimeString)
  // 获取当前时间
  const currentTime = new Date()
  // 计算时间差，得到的是毫秒
  // @ts-ignore
  const diffInMilliseconds = currentTime - inputTime
  // 将毫秒转换为分钟
  const diffInMinutes = Math.floor(diffInMilliseconds / 1000 / 60)

  // 判断是否超过 24 小时
  if (diffInMinutes >= 1440) {
    // 1440 分钟为 1 天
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
  height: 268px;
  padding: 16px 12px;
  background-color: var(--bg-page);
  border: 1px solid var(--border-dark);

  .header {
    height: 22px;

    .time {
      min-width: 78px;
    }

    .status {
      min-width: 70px;
    }
  }

  .progress-bar {
    --p-progressbar-value-background: var(--PrimaryColor);
    --p-progressbar-background: #ced0d7;
  }

  .line {
    height: 2px;
    background-color: var(--PrimaryColor);
    border-radius: 2px;
  }

  #chart {
    height: calc(100% - 65px);
    margin-top: 4px;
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