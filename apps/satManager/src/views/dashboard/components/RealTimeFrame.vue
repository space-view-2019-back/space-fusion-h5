<template>
  <div>
    <div ref="chartContainerRef" class="echarts"></div>
  </div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import dayjs from 'dayjs'
import type { ECharts } from 'echarts'

import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { getRandomId, sleep } from '@monorepo/utils'

import { queryFrameQualityData } from '@/api/sat-telemetry/TelemetryFrameModel'
import type { queryFrameQualityDataRES } from '@/api/sat-telemetry/types/TelemetryFrameModelTypes'

interface CurrentPlan {
  satelliteId?: string
  id?: string
  scheduledStartTime?: string
  scheduledEndTime?: string
}

interface Props {
  stopUpdate?: boolean
  identify?: string
  currentPlan?: CurrentPlan
}

const props = withDefaults(defineProps<Props>(), {
  stopUpdate: false,
  identify: '',
  currentPlan: () => ({}),
})

const chartContainerRef = ref<HTMLDivElement>()
let frameChartObj: ECharts | null = null

const isExit = ref(false)
const id = ref('')
const newValueId = ref('')
const initFrameEcharts = () => {
  if (!chartContainerRef.value) return

  const options = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        // 坐标轴指示器，坐标轴触发有效
        type: 'shadow', // 默认为直线，可选为：'line' | 'shadow'
      },
    },
    toolbox: {
      feature: {
        // dataZoom: {
        //   yAxisIndex: false,
        // },
        // saveAsImage: {
        //   pixelRatio: 2,
        // },
      },
    },
    dataZoom: [
      {
        type: 'inside',
        start: 90,
      },
      {
        bottom: '5%',
        type: 'slider',
        start: 90,
        height: '10%',
        showDetail: false,
      },
    ],
    legend: {
      top: '0',
      right: '14%',
      data: ['正确帧', '错误帧', '无遥测帧'],
      itemWidth: 12,
      itemHeight: 3,
      textStyle: {
        color: '#ffffff',
        fontSize: 10,
      },
    },
    grid: {
      top: '20%',
      left: '1%',
      right: '1%',
      bottom: '15%',
      containLabel: true,
    },
    xAxis: [
      {
        type: 'category',
        data: [],
        axisLabel: {
          color: '#B2B2B3',
          fontSize: 10,
        },
      },
    ],
    yAxis: [
      {
        type: 'value',
        splitLine: {
          show: false,
          interval: 2,
          lineStyle: {
            color: ['#333'],
            type: 'dashed',
          },
        },
      },
    ],
    series: [
      {
        name: '正确帧',
        type: 'bar',
        stack: '遥测帧',
        data: [],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(0, 194, 194, 1)' },
            { offset: 1, color: 'rgba(255, 255, 255, 0)' },
          ]),
        },
      },
      {
        name: '错误帧',
        type: 'bar',
        stack: '遥测帧',
        data: [],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(245, 113, 54, 1)' },
            { offset: 1, color: 'rgba(255, 255, 255, 0)' },
          ]),
        },
      },
      {
        name: '无遥测帧',
        type: 'bar',
        stack: '遥测帧',
        data: [],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(255, 255, 255, 1)' },
            { offset: 1, color: 'rgba(255, 255, 255, 0)' },
          ]),
        },
      },
    ],
  }

  // 如果已存在图表实例，先销毁
  if (frameChartObj) {
    frameChartObj.dispose()
  }

  frameChartObj = echarts.init(chartContainerRef.value)
  frameChartObj.setOption(options)
}
/**
 * 更新遥测帧质量图时间
 */
const updateFrameQualityChart = async (telemetryPlanId: string) => {
  if (!props.currentPlan?.satelliteId || !frameChartObj) return

  try {
    const framePromise = await queryFrameQualityData({
      satelliteId: props.currentPlan.satelliteId,
      planId: telemetryPlanId,
    })

    const echartsDataMap = framePromise.data as queryFrameQualityDataRES

    const options = {
      xAxis: [
        {
          type: 'category',
          data: echartsDataMap.timeList,
        },
      ],
      series: [
        {
          name: '正确帧',
          type: 'bar',
          stack: '遥测帧',
          data: echartsDataMap.rightCountList,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(0, 194, 194, 1)' },
              { offset: 1, color: 'rgba(255, 255, 255, 0)' },
            ]),
          },
          large: true,
        },
        {
          name: '错误帧',
          type: 'bar',
          stack: '遥测帧',
          data: echartsDataMap.wrongCountList,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(245, 113, 54, 1)' },
              { offset: 1, color: 'rgba(255, 255, 255, 0)' },
            ]),
          },
          large: true,
        },
        {
          name: '无遥测帧',
          type: 'bar',
          stack: '遥测帧',
          data: echartsDataMap.emptyCountList,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(255, 255, 255, 1)' },
              { offset: 1, color: 'rgba(255, 255, 255, 0)' },
            ]),
          },
          large: true,
        },
      ],
    }
    frameChartObj.setOption(options)
  } catch (error) {
    console.error('更新遥测帧质量图失败:', error)
  }
}
const smartUpdateFrameQualityChart = async () => {
  const currentId = getRandomId()
  while (!isExit.value && (id.value === currentId || id.value === '')) {
    if (props.stopUpdate) {
      await sleep(3000)
      continue
    }
    if (props.currentPlan && props.currentPlan.id) {
      /* 如果 当前时间-预计结束时间>15分钟不再更新 */
      const { scheduledStartTime, scheduledEndTime } = props.currentPlan
      if (scheduledEndTime) {
        const endTimeDiff = dayjs(scheduledEndTime).diff(dayjs(), 'minute')
        if (endTimeDiff < -15) {
          /* 过境超过15分钟，仅更新一次 */
          await updateFrameQualityChart(props.currentPlan.id)
          id.value = currentId
          break
        }
      }
      /* 如果 预计开始时间-当前时间>10分钟 */
      if (scheduledStartTime) {
        const startTimeDiff = dayjs(scheduledStartTime).diff(dayjs(), 'minute')
        if (startTimeDiff > 10) {
          /* 离过境还有超过10分钟，10秒更新一次 */
          await updateFrameQualityChart(props.currentPlan.id)
          id.value = currentId
          await sleep(10000)
          continue
        }
      }
      await updateFrameQualityChart(props.currentPlan.id)
      id.value = currentId
      await sleep(800)
    } else {
      await sleep(300)
    }
  }
}

watch(
  () => props.currentPlan,
  async (newValue) => {
    if (
      !newValue ||
      !newValue.satelliteId ||
      !newValue.id ||
      newValueId.value === newValue.id
    ) {
      return
    }
    id.value = ''
    newValueId.value = newValue.id
    await smartUpdateFrameQualityChart()
  },
  { immediate: false, deep: true }
)

onMounted(() => {
  nextTick(() => {
    smartUpdateFrameQualityChart()
    initFrameEcharts()
  })
})

onBeforeUnmount(() => {
  isExit.value = true
  if (frameChartObj) {
    frameChartObj.dispose()
    frameChartObj = null
  }
})
</script>

<style rel="stylesheet/scss" lang="scss">
.echarts {
  height: 100% !important;
  width: 100% !important;
  min-width: auto !important;
}
</style>
