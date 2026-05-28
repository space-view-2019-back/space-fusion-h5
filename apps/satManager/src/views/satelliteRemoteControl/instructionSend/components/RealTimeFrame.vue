<template>
  <el-card shadow="never" :body-style="{ padding: '0px' }" class="h-full">
    <div id="frameEcharts" class="h-full w-full min-w-[400px]"></div>
  </el-card>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'

import { computed, nextTick, onMounted, watch } from 'vue'

import { useInstructionSendStore } from '../store/useInstructionSendStore'

// TODO: 需要找到新项目中的 echarts 工具和 API
// import TelemetryFrameModel from '@/api/...'

const appStore = useAppStore()
const instructionSendStore = useInstructionSendStore()

let frameChartObj: any = null

const satellite = computed(() => appStore.satellite)
const currentPlan = computed(() => instructionSendStore.currentPlan)

const initFrameEcharts = () => {
  nextTick(() => {
    const options = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      toolbox: {
        feature: {
          dataZoom: {
            yAxisIndex: false,
          },
          saveAsImage: {
            pixelRatio: 2,
          },
        },
      },
      dataZoom: [
        {
          type: 'inside',
          start: 85,
        },
        {
          type: 'slider',
          start: 85,
        },
      ],
      legend: {
        top: '3%',
        data: ['正确帧', '错误帧', '无遥测帧'],
      },
      grid: {
        left: '5%',
        right: '2%',
        bottom: '20%',
        containLabel: true,
      },
      xAxis: [
        {
          type: 'category',
          data: [],
        },
      ],
      yAxis: [
        {
          type: 'value',
        },
      ],
      series: [
        {
          name: '正确帧',
          type: 'bar',
          stack: '遥测帧',
          data: [],
          itemStyle: {
            color: '#16A5A3',
          },
        },
        {
          name: '错误帧',
          type: 'bar',
          stack: '遥测帧',
          data: [],
          itemStyle: {
            color: '#EC6091',
          },
        },
        {
          name: '无遥测帧',
          type: 'bar',
          stack: '遥测帧',
          data: [],
          itemStyle: {
            color: '#fbc78d',
          },
        },
      ],
    }

    // TODO: 需要找到新项目中的 echarts 初始化方法
    // frameChartObj = this.$echartsUtil.initEChart(document.getElementById('frameEcharts'), options)
    const chartDom = document.getElementById('frameEcharts')
    if (chartDom) {
      // 这里需要根据新项目的 echarts 使用方式初始化
      // 暂时注释，需要根据实际情况实现
    }
  })
}

const updateFrameQualityChart = async (telemetryPlanId: number) => {
  if (!telemetryPlanId) {
    return
  }

  // TODO: 实现 API 调用
  // const framePromise = await TelemetryFrameModel.queryFrameQualityData(satellite.value.id, telemetryPlanId)
  // const echartsDataMap = framePromise.data.info

  const options = {
    xAxis: [
      {
        type: 'category',
        data: [], // echartsDataMap.timeList
      },
    ],
    series: [
      {
        name: '正确帧',
        type: 'bar',
        stack: '遥测帧',
        data: [], // echartsDataMap.rightCountList
        itemStyle: {
          color: '#16A5A3',
        },
        large: true,
      },
      {
        name: '错误帧',
        type: 'bar',
        stack: '遥测帧',
        data: [], // echartsDataMap.wrongCountList
        itemStyle: {
          color: '#EC6091',
        },
        large: true,
      },
      {
        name: '无遥测帧',
        type: 'bar',
        stack: '遥测帧',
        data: [], // echartsDataMap.emptyCountList
        itemStyle: {
          color: '#fbc78d',
        },
        large: true,
      },
    ],
  }

  frameChartObj?.setOption(options)
}

const smartUpdateFrameQualityChart = async (planId: number) => {
  while (true) {
    if (currentPlan.value && currentPlan.value.id === planId) {
      const { scheduledStartTime, scheduledEndTime } = currentPlan.value

      // TODO: 需要找到新项目中的日期工具
      // const duration = this.$dateUtil.duration(scheduledEndTime, new Date(), 'minutes')
      const endTime = new Date(scheduledEndTime).getTime()
      const now = Date.now()
      const duration = (now - endTime) / (1000 * 60)

      if (duration > 15) {
        // 过境超过15分钟，仅更新一次
        await updateFrameQualityChart(planId)
        break
      }

      const startTime = new Date(scheduledStartTime).getTime()
      const beforeDuration = (startTime - now) / (1000 * 60)

      if (beforeDuration > 10) {
        // 离过境还有超过10分钟，10秒更新一次
        await updateFrameQualityChart(planId)
        await new Promise((resolve) => setTimeout(resolve, 10000))
        continue
      }

      await updateFrameQualityChart(planId)
      await new Promise((resolve) => setTimeout(resolve, 800))
    } else {
      // 圈次更换了，终止循环
      break
    }
  }
}

watch(
  () => currentPlan.value?.id,
  async (newValue) => {
    if (!newValue) {
      return
    }

    await smartUpdateFrameQualityChart(newValue)
  }
)

onMounted(() => {
  initFrameEcharts()
})
</script>

<style scoped lang="scss">
:deep(.el-card__body) {
  height: 100%;
}
</style>
