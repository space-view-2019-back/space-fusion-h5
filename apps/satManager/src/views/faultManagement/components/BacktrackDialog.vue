<template>
  <div>
    <BaseDialog
      v-model:visible="visible"
      :showFullScreen="true"
      v-model:is-full-screen="isFullScreen"
      destroy-on-close
      customClass="classify-dialog"
      close-btn-text="关闭"
      submitText="应用"
      show-close-btn
      :closeBtn="handleClose"
      @confirm="confirm"
      @close="handleClose"
      :submit-loading="submitLoading"
    >
      <template #right-header>
        <div class="w-full text-base">规则回溯</div>
      </template>
      <div
        class="mt-[12px] flex h-[calc(100%-20px)] flex-col gap-4 overflow-hidden"
      >
        <div class="h-[32px] w-[420px]">
          <FormLabel label="时间">
            <DatePicker
              v-model="date"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              format="YYYY-MM-DD HH:mm:ss"
              clearable
              @change="handleDateChange"
            />
          </FormLabel>
        </div>
        <div id="backtrack-chart" class="flex-1"></div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import { cloneDeep, debounce } from 'lodash-es'

import { computed, markRaw, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { BaseDialog, DatePicker } from '@monorepo/ui'
import FormLabel from '@monorepo/ui/components/Form/FormLabel.vue'

import { useAnomalyResultApi } from '@/api/sat-basic/WatchRuleModel'
import { queryHistoryTelemetryApi } from '@/api/sat-telemetry/TelemetryFrameModel'
import { useThemeStore } from '@/store'
import eventbus from '@/utils/eventbus'

const theme = useThemeStore()
const isDark = computed(() => theme.theme === 'dark')

const visible = ref(false)

const isFullScreen = ref(true)

const handleClose = () => {
  visible.value = false
}

const date = ref<string[]>([])
const qyeryParams = ref<any>({})
const chartData = ref<any>([])
const chart = ref<any>(null)
const title = ref<string>('')

const init = () => {
  const dom = document.getElementById('backtrack-chart')
  if (!dom) {
    return setTimeout(() => {
      init()
    }, 100)
  }

  // 清理旧的图表实例
  if (chart.value) {
    chart.value.dispose()
  }

  chart.value = markRaw(
    echarts.init(document.getElementById('backtrack-chart'))
  )
  initChart()
}

const initChart = () => {
  chart.value?.clear()

  if (!chartData.value || chartData.value.length === 0) {
    return
  }

  // 准备数据
  const timeData = chartData.value.map((item: any) => item[0]) // 时间数据
  const valueData = chartData.value.map((item: any) => item[1]) // 数值数据

  // 计算数据范围，用于优化Y轴显示
  const minValue = minNum.value
  const maxValue = maxNum.value
  const range = maxValue - minValue

  // 如果数据变化很小，扩大显示范围以增强可视化效果
  let yAxisMin, yAxisMax
  if (range === 0) {
    // 如果所有值都相同，设置一个小的显示范围
    yAxisMin = minValue - Math.abs(minValue * 0.02) || minValue - 1
    yAxisMax = maxValue + Math.abs(maxValue * 0.02) || maxValue + 1
  } else if (range < Math.abs(minValue * 0.01)) {
    // 如果变化范围很小（小于均值的1%），适当扩大显示范围
    const center = (minValue + maxValue) / 2
    const expandedRange = Math.max(range * 5, Math.abs(center * 0.01))
    yAxisMin = center - expandedRange / 2
    yAxisMax = center + expandedRange / 2
  } else {
    // 正常情况，添加一些边距
    const margin = range * 0.1
    yAxisMin = minValue - margin
    yAxisMax = maxValue + margin
  }

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: '#6a7985',
        },
      },
      formatter: function (params: any) {
        const dataIndex = params[0].dataIndex
        const originalData = chartData.value[dataIndex]
        const value = originalData[1]

        // 格式化数值显示，保持足够的精度
        let formattedValue
        if (Math.abs(value) >= 1000000000) {
          formattedValue = `${value.toLocaleString()} (${(value / 1000000000).toFixed(3)}B)`
        } else if (Math.abs(value) >= 1000000) {
          formattedValue = `${value.toLocaleString()} (${(value / 1000000).toFixed(3)}M)`
        } else if (Math.abs(value) >= 1000) {
          formattedValue = `${value.toLocaleString()} (${(value / 1000).toFixed(3)}K)`
        } else {
          formattedValue = value.toLocaleString()
        }

        return `
          <div>
            <div><strong>时间:</strong> ${originalData[0]}</div>
            <div><strong>数值:</strong> ${formattedValue}</div>
            <div><strong>描述:</strong> ${originalData[2]}</div>
          </div>
        `
      },
    },
    legend: {
      data: [title.value],
      textStyle: {
        color: isDark.value ? '#e7eff9' : '#202d40',
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '8%',
      top: '10%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: timeData,
      axisLabel: {
        color: isDark.value ? '#e7eff9' : '#202d40',
        rotate: 45,
        formatter: function (value: string) {
          // 只显示时间部分，去掉日期
          return value.split(' ')[1] || value
        },
      },
      axisLine: {
        lineStyle: {
          color: '#409EFF',
        },
      },
    },
    yAxis: {
      type: 'value',
      min: yAxisMin,
      max: yAxisMax,
      scale: true,
      axisLabel: {
        color: isDark.value ? '#e7eff9' : '#202d40',
        formatter: function (value: number) {
          return value.toString()
        },
      },
      axisLine: {
        lineStyle: {
          color: isDark.value ? '#e7eff9' : '#202d40',
        },
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: isDark.value ? 'rgba(231, 239, 249, 0.15)' : '#202d40',
          type: 'dashed',
        },
      },
      splitNumber: 8, // 增加分割线数量，让数值更容易读取
    },
    series: [
      {
        name: title.value,
        type: 'line',
        smooth: false, // 改为非平滑，让数据点变化更明显
        symbol: 'circle',
        symbolSize: 6, // 增大数据点，让变化更容易看到
        showSymbol: true, // 始终显示数据点
        lineStyle: {
          color: '#409EFF',
          width: 3, // 增加线条宽度
        },
        itemStyle: {
          color: '#409EFF',
          borderWidth: 2,
          borderColor: '#ffffff',
        },
        markLine: {
          silent: false, // 允许交互
          data: [
            {
              name: '最小值线',
              yAxis: minNum.value,
              lineStyle: {
                color: '#f56c6c',
                width: 2,
                type: 'dashed',
              },
              label: {
                show: true,
                position: 'insideEndTop',
                formatter: `最小值: ${minNum.value.toFixed(2)}`,
                color: isDark.value ? '#f56c6c' : '#202d40',
                fontSize: 12,
                backgroundColor: 'rgba(245, 108, 108, 0.1)',
                padding: [4, 8],
                borderRadius: 4,
              },
            },
            {
              name: '最大值线',
              yAxis: maxNum.value,
              lineStyle: {
                color: '#67c23a',
                width: 2,
                type: 'dashed',
              },
              label: {
                show: true,
                position: 'insideEndTop',
                formatter: `最大值: ${maxNum.value.toFixed(2)}`,
                color: isDark.value ? '#67c23a' : '#202d40',
                fontSize: 12,
                backgroundColor: 'rgba(103, 194, 58, 0.1)',
                padding: [4, 8],
                borderRadius: 4,
              },
            },
          ],
        },
        markArea: {
          silent: true, // 不响应鼠标事件，避免干扰拖拽
          data: [
            [
              {
                name: '正常范围',
                yAxis: minNum.value,
                itemStyle: {
                  color: 'rgba(64, 158, 255, 0.15)', // 淡蓝色透明填充
                  borderWidth: 0,
                },
              },
              {
                yAxis: maxNum.value,
              },
            ],
          ],
        },
        data: valueData,
      },
    ],
  }

  chart.value.setOption(option)

  // 添加拖拽功能
  addDragFunctionality()
}

const handleDateChange = async () => {
  qyeryParams.value.searchTimeRange = [...date.value]
  const { status, info } = await queryHistoryTelemetryApi(qyeryParams.value)
  if (status) {
    // 重置minNum和maxNum，让它们根据新数据重新计算
    minNum.value = 0
    maxNum.value = 0
    chartData.value = Object.values(info)[0]
    initChart()
  }
}

// 窗口大小变化的防抖处理函数
const resizeHandler = debounce(() => {
  chart.value?.resize()
}, 200)

// 拖拽相关状态
const isDragging = ref(false)
const dragTarget = ref('') // 'min' 或 'max'
const dragThreshold = 10 // 拖拽检测阈值（像素）

// 添加拖拽功能
const addDragFunctionality = () => {
  // 鼠标按下事件
  chart.value.getZr().on('mousedown', (event: any) => {
    const pointInChart = chart.value.convertFromPixel('grid', [
      event.offsetX,
      event.offsetY,
    ])
    if (!pointInChart) return

    const [, yValue] = pointInChart

    // 检测是否点击在markLine附近
    const minDiff = Math.abs(yValue - minNum.value)
    const maxDiff = Math.abs(yValue - maxNum.value)
    const yAxisRange = Math.abs(
      chart.value.getOption().yAxis[0].max -
        chart.value.getOption().yAxis[0].min
    )
    const threshold = yAxisRange * 0.02 // 2%的容差

    if (minDiff < threshold && minDiff <= maxDiff) {
      isDragging.value = true
      dragTarget.value = 'min'
      chart.value.getZr().setCursorStyle('ns-resize')
    } else if (maxDiff < threshold) {
      isDragging.value = true
      dragTarget.value = 'max'
      chart.value.getZr().setCursorStyle('ns-resize')
    }
  })

  // 鼠标移动事件
  chart.value.getZr().on('mousemove', (event: any) => {
    if (!isDragging.value) {
      // 检测鼠标是否在markLine附近，改变光标样式
      const pointInChart = chart.value.convertFromPixel('grid', [
        event.offsetX,
        event.offsetY,
      ])
      if (!pointInChart) return

      const [, yValue] = pointInChart
      const minDiff = Math.abs(yValue - minNum.value)
      const maxDiff = Math.abs(yValue - maxNum.value)
      const yAxisRange = Math.abs(
        chart.value.getOption().yAxis[0].max -
          chart.value.getOption().yAxis[0].min
      )
      const threshold = yAxisRange * 0.02

      if (minDiff < threshold || maxDiff < threshold) {
        chart.value.getZr().setCursorStyle('ns-resize')
      } else {
        chart.value.getZr().setCursorStyle('default')
      }
      return
    }

    // 拖拽过程中更新值
    const pointInChart = chart.value.convertFromPixel('grid', [
      event.offsetX,
      event.offsetY,
    ])
    if (!pointInChart) return

    const [, yValue] = pointInChart

    if (dragTarget.value === 'min') {
      // 确保minNum不超过maxNum
      minNum.value = Math.min(yValue, maxNum.value - 1)
    } else if (dragTarget.value === 'max') {
      // 确保maxNum不小于minNum
      maxNum.value = Math.max(yValue, minNum.value + 1)
    }

    // 实时更新图表
    updateMarkLines()
  })

  // 鼠标释放事件
  chart.value.getZr().on('mouseup', () => {
    if (isDragging.value) {
      isDragging.value = false
      dragTarget.value = ''
      chart.value.getZr().setCursorStyle('default')
    }
  })

  // 鼠标离开图表区域
  chart.value.getZr().on('mouseleave', () => {
    if (isDragging.value) {
      isDragging.value = false
      dragTarget.value = ''
      chart.value.getZr().setCursorStyle('default')
    }
  })
}

// 更新markLine和markArea的方法（添加防抖优化）
const updateMarkLines = debounce(() => {
  if (!chart.value) return

  const option = chart.value.getOption()
  option.series[0].markLine.data = [
    {
      name: '最小值线',
      yAxis: minNum.value,
      lineStyle: {
        color: '#f56c6c',
        width: 2,
        type: 'dashed',
      },
      label: {
        show: true,
        position: 'insideEndTop',
        formatter: `最小值: ${minNum.value.toFixed(2)}`,
        color: isDark.value ? '#f56c6c' : '#202d40',
        fontSize: 12,
        backgroundColor: 'rgba(245, 108, 108, 0.1)',
        padding: [4, 8],
        borderRadius: 4,
      },
    },
    {
      name: '最大值线',
      yAxis: maxNum.value,
      lineStyle: {
        color: '#67c23a',
        width: 2,
        type: 'dashed',
      },
      label: {
        show: true,
        position: 'insideEndTop',
        formatter: `最大值: ${maxNum.value.toFixed(2)}`,
        color: isDark.value ? '#67c23a' : '#202d40',
        fontSize: 12,
        backgroundColor: 'rgba(103, 194, 58, 0.1)',
        padding: [4, 8],
        borderRadius: 4,
      },
    },
  ]

  // 同时更新markArea填充区域
  option.series[0].markArea.data = [
    [
      {
        name: '正常范围',
        yAxis: minNum.value,
        itemStyle: {
          color: 'rgba(64, 158, 255, 0.15)', // 淡蓝色透明填充
          borderWidth: 0,
        },
      },
      {
        yAxis: maxNum.value,
      },
    ],
  ]

  chart.value.setOption(option, { replaceMerge: ['series'] })
}, 16) // 约60fps的更新频率

/**
 * 应用参数
 */

const anomalyResultParams = ref<any>({})

onMounted(() => {
  // 添加窗口大小变化监听器
  window.addEventListener('resize', resizeHandler)

  eventbus.$on('backtrackDialog', ({ info, row }: any) => {
    const { typeId, ruleTitle } = Object.values(row.watchMap)[0] as any
    const { lower_bound, upper_bound } = row.anomalyResult.normal_range

    date.value = [row.anomalyResult.startTime, row.anomalyResult.endTime]
    qyeryParams.value = {
      satelliteId: row.satelliteId,
      paramIds: [typeId],
      paramTypes: [1, 3],
      timeType: 0,
      searchTimeRange: [row.anomalyResult.startTime, row.anomalyResult.endTime],
    }
    title.value = ruleTitle
    chartData.value = info
    visible.value = true
    minNum.value = lower_bound
    maxNum.value = upper_bound

    anomalyResultParams.value = {
      watchRuleId: row.watchRuleId,
      normalRange: row.anomalyResult.normal_range,
    }
    init()
  })
})

// 监听全屏状态变化，调整图表大小
watch(
  () => isFullScreen.value,
  () => {
    setTimeout(() => {
      chart.value?.resize()
    }, 300)
  }
)

onBeforeUnmount(() => {
  // 移除窗口大小变化监听器
  window.removeEventListener('resize', resizeHandler)

  // 清理图表事件监听器
  if (chart.value) {
    chart.value.getZr().off('mousedown')
    chart.value.getZr().off('mousemove')
    chart.value.getZr().off('mouseup')
    chart.value.getZr().off('mouseleave')
    chart.value.dispose()
  }

  eventbus.$off('backtrackDialog')
})

const minNum = ref(0)
const maxNum = ref(0)
const submitLoading = ref(false)
const confirm = async () => {
  console.log(minNum.value, maxNum.value)
  submitLoading.value = true
  try {
    anomalyResultParams.value.normalRange.lower_bound = minNum.value
    anomalyResultParams.value.normalRange.upper_bound = maxNum.value
    const { status } = await useAnomalyResultApi(anomalyResultParams.value)
    if (status) {
      ElMessage.success('应用成功')
      eventbus.$emit('updateRuleList')
      handleClose()
    }
  } finally {
    submitLoading.value = false
  }
}
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    button {
      margin-right: 0 !important;
    }
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--fill-dark) !important;

    .vxe-table--body-inner-wrapper {
      background-color: transparent !important;
    }
    .vxe-header--row {
      background-color: transparent !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none;
  }
}

:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
}

:deep(.vxe-table--scroll-x-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 10px;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}
:deep(.vxe-table--layout-wrapper) {
  background-color: transparent !important;
}
:deep(.vxe-table--render-wrapper) {
  .vxe-table--header-wrapper {
    background-color: transparent !important;
  }
  .vxe-header--column {
    background-color: transparent !important;
  }
  .vxe-table--header-inner-wrapper {
    background-color: transparent !important;
  }
  .vxe-table--body-inner-wrapper {
    background-color: transparent !important;
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}
</style>
