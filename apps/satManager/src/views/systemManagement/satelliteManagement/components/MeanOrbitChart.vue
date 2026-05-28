<template>
  <Dialog
    title="平根轨道图表"
    v-model:visible="dialogVisible"
    width="80%"
    :before-close="handleClose"
    destroy-on-close
    class="mean-orbit-chart-dialog"
  >
    <!-- 条件筛选 -->
    <div class="condition-bar">
      <div class="put-item">
        <span class="put-title">时间范围：</span>
        <el-date-picker
          v-model="dateRange"
          type="datetimerange"
          :shortcuts="pickerShortcuts"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD HH:mm:ss"
          format="YYYY-MM-DD HH"
          align="left"
          @change="handleDateChange"
          :clearable="false"
        />
      </div>
      <div class="put-item">
        <span class="put-title">坐标系：</span>
        <el-radio
          v-model="coordinateSystem"
          disabled
          label="J2000"
          size="default"
        >
          J2000
        </el-radio>
        <el-radio v-model="coordinateSystem" label="TOD" size="default">
          TOD
        </el-radio>
      </div>
    </div>
    <div class="dialog__body-chart-container" v-loading="loading">
      <div class="chart-container" ref="chartDom"></div>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button type="primary" @click="dialogVisible = false">
          关 闭
        </el-button>
      </span>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import * as echarts from 'echarts'
import dayjs from 'dayjs'
import type { ECharts } from 'echarts'

import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Dialog } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'
import { orbitApi } from '@/utils/generatedRequest'

const dialogVisible = ref(false)
const coordinateSystem = ref('TOD')
const chartDom = ref<HTMLElement>()
let chart: ECharts | null = null

// 日期选择快捷方式
const pickerShortcuts = [
  {
    text: '最近15天',
    value: () => {
      const end = dayjs()
      const start = dayjs().subtract(15, 'day')
      return [start.toDate(), end.toDate()]
    },
  },
  {
    text: '最近一个月',
    value: () => {
      const end = dayjs()
      const start = dayjs().subtract(1, 'month')
      return [start.toDate(), end.toDate()]
    },
  },
  {
    text: '最近三个月',
    value: () => {
      const end = dayjs()
      const start = dayjs().subtract(3, 'month')
      return [start.toDate(), end.toDate()]
    },
  },
  {
    text: '最近六个月',
    value: () => {
      const end = dayjs()
      const start = dayjs().subtract(6, 'month')
      return [start.toDate(), end.toDate()]
    },
  },
  {
    text: '最近一年',
    value: () => {
      const end = dayjs()
      const start = dayjs().subtract(1, 'year')
      return [start.toDate(), end.toDate()]
    },
  },
]

const dateRange = ref<[string, string]>(['', ''])
const satelliteId = ref('')
const loading = ref(false)
const chartData = ref<Record<string, Array<[string, number]>>>({})

// 参数名称映射 - 使用更简洁的名称
const paramNames: Record<string, string> = {
  inclination: '倾角(°)',
  argOfPerigee: '近地点幅角(°)',
  sma: '半长轴(km)',
  eccentricity: '偏心率',
  raan: '升交点赤经(°)',
  // localTimeDn: '降交点地方时',
}

// 颜色配置
const colors = [
  '#5470c6',
  '#91cc75',
  '#fac858',
  '#ee6666',
  '#73c0de',
  '#3ba272',
]

// 重置日期范围为最近15天
const resetDateRange = () => {
  const end = dayjs()
  const start = dayjs().subtract(15, 'day')
  dateRange.value = [
    start.format('YYYY-MM-DD HH:mm:ss'),
    end.format('YYYY-MM-DD HH:mm:ss'),
  ]
}

const handleClose = () => {
  dialogVisible.value = false
}

// 打开对话框
const openDialog = (id: string) => {
  resetDateRange()
  dialogVisible.value = true
  satelliteId.value = id
  nextTick(() => {
    getMeanOrbitChart()
  })
}

onMounted(() => {
  eventbus.$on('openMeanOrbitChartDialog', openDialog)
})

onBeforeUnmount(() => {
  eventbus.$off('openMeanOrbitChartDialog')
  // 销毁图表实例
  if (chart) {
    chart.dispose()
    chart = null
  }
  // 移除窗口大小变化监听
  window.removeEventListener('resize', resizeChart)
})

// 日期改变事件
const handleDateChange = () => {
  getMeanOrbitChart()
}

// 获取平根轨道图表数据
const getMeanOrbitChart = async () => {
  if (!satelliteId.value) {
    ElMessage.error('缺少卫星ID')
    chartData.value = {}
    if (chart) {
      chart.dispose()
      chart = null
    }
    return
  }

  if (!dateRange.value || dateRange.value.length !== 2) {
    ElMessage.error('请选择时间范围')
    chartData.value = {}
    if (chart) {
      chart.dispose()
      chart = null
    }
    return
  }

  loading.value = true
  try {
    const response = await orbitApi.orbitControllerMeanOrbitChart({
      satelliteId: satelliteId.value,
      startTime: dateRange.value[0],
      endTime: dateRange.value[1],
    })

    if (response.data.status && response.data.info) {
      chartData.value = response.data.info as Record<
        string,
        Array<[string, number]>
      >
      await nextTick()
      initChart()
    } else {
      chartData.value = {}
    }
  } catch (error) {
    console.error('获取平根轨道图表数据失败:', error)
    ElMessage.error('获取平根轨道图表数据失败')
    chartData.value = {}
  } finally {
    loading.value = false
  }
}

// 初始化图表
const initChart = () => {
  if (!chartData.value || Object.keys(chartData.value).length === 0) {
    return
  }

  if (!chartDom.value) {
    return
  }

  // 如果已经有图表实例则销毁
  if (chart) {
    chart.dispose()
  }

  // 初始化图表
  chart = echarts.init(chartDom.value)

  // 准备数据
  const series: any[] = []
  const legendData: string[] = []
  const yAxis: any[] = []

  // 创建多个Y轴
  Object.keys(paramNames).forEach((key, index) => {
    if (chartData.value[key] && chartData.value[key].length > 0) {
      const data = chartData.value[key].map((item) => {
        return [item[0], item[1]]
      })

      // 计算数据的最小值和最大值，用于设置Y轴范围
      const values = data.map((item) => item[1])
      const minValue = Math.min(...values.map(Number))
      const maxValue = Math.max(...values.map(Number))
      const range = maxValue - minValue
      const padding = range * 0.1 // 添加10%的边距

      // 添加系列
      series.push({
        name: paramNames[key],
        type: 'line',
        yAxisIndex: index, // 对应的Y轴索引
        data: data,
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: {
          color: colors[index],
        },
        lineStyle: {
          width: 2,
        },
      })

      // 为每个参数创建Y轴
      yAxis.push({
        name: paramNames[key],
        nameLocation: 'end', // 将名称放在Y轴的顶部
        // nameGap: 10, // 减少名称与轴的距离
        nameRotate: 0, // 名称不旋转，水平显示
        nameTextStyle: {
          fontSize: 12,
          // align: index % 2 === 0 ? 'left' : 'right', // 根据左右位置调整文本对齐方式
          // verticalAlign: 'top',
          padding: [0, 20, 20, 0], // 添加底部内边距，使名称与数字有间距
        },
        type: 'value',
        position: index % 2 === 0 ? 'left' : 'right', // 左右交替放置
        offset: Math.floor(index / 2) * 80, // 增加Y轴之间的偏移量
        min: minValue - padding,
        max: maxValue + padding,
        axisLine: {
          lineStyle: {
            color: colors[index],
          },
        },
        axisLabel: {
          formatter: function (value: number) {
            // 根据不同参数类型调整显示精度
            if (key === 'eccentricity') {
              return value.toFixed(4)
            } else if (key === 'sma') {
              return value.toFixed(1)
            } else {
              return value.toFixed(2)
            }
          },
          color: colors[index],
          fontSize: 10, // 减小刻度标签字体大小
          margin: 15, // 增加刻度标签与轴线的距离
        },
        splitLine: {
          show: index === 0, // 只显示第一个Y轴的网格线，减少视觉混乱
          lineStyle: {
            type: 'dashed',
            color: 'rgba(0,0,0,0.05)',
          },
        },
      })

      legendData.push(paramNames[key])
    }
  })

  // 配置选项
  const option = {
    title: {
      text: '平根轨道参数变化图',
      left: 'center',
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
      },
      formatter: function (params: any) {
        let result = params[0].axisValueLabel + '<br/>'
        params.forEach((param: any) => {
          result +=
            param.marker +
            ' ' +
            param.seriesName +
            ': ' +
            param.value[1] +
            '<br/>'
        })
        return result
      },
    },
    legend: {
      data: legendData,
      top: 30,
    },
    grid: {
      left: '15%',
      right: '15%',
      bottom: '3%',
      top: '80px',
      containLabel: true,
    },
    toolbox: {
      feature: {
        saveAsImage: {
          title: '保存为图片',
        },
        dataZoom: {
          yAxisIndex: 'none',
        },
        restore: {},
      },
    },
    xAxis: {
      type: 'time',
      boundaryGap: false,
      axisLabel: {
        formatter: (value: number) => {
          return dayjs(value).format('YYYY-MM-DD HH:mm')
        },
      },
    },
    yAxis: yAxis,
    dataZoom: [
      {
        type: 'inside',
        start: 0,
        end: 100,
      },
      {
        start: 0,
        end: 100,
      },
    ],
    series: series,
  }

  // 设置图表选项
  chart.setOption(option)

  // 处理图例点击事件
  chart.on('legendselectchanged', (params: any) => {
    // 获取当前图表选项
    const option: any = chart!.getOption()

    // 遍历所有被点击的图例
    for (const seriesName in params.selected) {
      // 找到对应的Y轴索引
      const yAxisIndex = option.series.findIndex(
        (item: any) => item.name === seriesName
      )

      // 如果找到对应的系列和Y轴
      if (yAxisIndex >= 0 && yAxisIndex < option.yAxis.length) {
        // 根据图例的显示/隐藏状态来设置Y轴名称
        // 如果图例被隐藏，则将对应的Y轴名称设为空字符串
        option.yAxis[yAxisIndex].name = params.selected[seriesName]
          ? seriesName
          : ''
      }
    }

    // 应用更新后的选项
    chart!.setOption(option)
  })

  // 窗口大小变化时调整图表大小
  window.addEventListener('resize', resizeChart)

  // 对话框显示时调整图表大小
  nextTick(() => {
    resizeChart()
  })
}

// 调整图表大小
const resizeChart = () => {
  if (chart) {
    chart.resize()
  }
}

// 监听对话框显示状态，当对话框显示时调整图表大小
watch(dialogVisible, (newVal) => {
  if (newVal) {
    nextTick(() => {
      resizeChart()
    })
  }
})
</script>

<style lang="scss" scoped>
:deep(.mean-orbit-chart-dialog) {
  .el-dialog__body {
    display: flex;
    flex-direction: column;
    height: calc(70vh - 120px) !important;
    overflow: hidden;

    .condition-bar {
      height: 48px;
      display: flex;
      align-items: center;

      .put-item {
        margin-right: 20px;
        display: flex;
        align-items: center;

        .put-title {
          white-space: nowrap;
          margin-right: 8px;
        }
      }
    }

    .dialog__body-chart-container {
      flex: 1;
      padding: 16px;
      overflow: hidden;

      .chart-container {
        width: 100%;
        height: 100%;
      }
    }
  }
}
</style>
