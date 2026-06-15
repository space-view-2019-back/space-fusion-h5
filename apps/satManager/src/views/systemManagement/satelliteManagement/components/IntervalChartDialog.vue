<template>
  <Dialog
    :title="dialogTitle"
    v-model:visible="dialogVisible"
    width="80%"
    :before-close="handleClose"
    destroy-on-close
    class="interval-chart-dialog"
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
        <span class="put-title">参数类型：</span>
        <el-select
          v-model="selectedParam"
          placeholder="请选择参数类型"
          @change="handleParamChange"
          style="width: 140px"
        >
          <el-option
            v-for="item in paramOptions"
            :key="item.key"
            :label="item.label"
            :value="item.key"
            :disabled="!availableParams.includes(item.key)"
          />
        </el-select>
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

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Dialog } from '@monorepo/ui'

import type { BSatelliteDegConfig } from '@/api/generated/sat-space-dynamics/models/bsatellite-deg-config'
import eventbus from '@/utils/eventbus'
import { orbitApi, satellteRaanConfigApi } from '@/utils/generatedRequest'

const dialogVisible = ref(false)
const chartDom = ref<HTMLElement>()
const satelliteName = ref('')
const dialogTitle = computed(() =>
  satelliteName.value ? `${satelliteName.value} - 轨道根数图` : '轨道根数图'
)
let chart: ECharts | null = null

// 参数配置：key → 显示名称 & 阈值字段映射
const paramOptions = [
  { key: 'inclination', label: '倾角(°)' },
  { key: 'argOfPerigee', label: '近地点幅角(°)' },
  // { key: 'sma', label: '半长轴(km)' },
  { key: 'eccentricity', label: '偏心率' },
  { key: 'raan', label: '升交点赤经(°)' },
  { key: 'localTimeDn', label: '降交点地方时' },
  { key: 'orbitAvgHeight', label: '轨道平均高度(km)' },
  { key: 'perigeeHeight', label: '轨道近地点高度(km)' },
]

// 阈值配置：chart key → BSatelliteDegConfig 字段 + 是否需要标称值偏移
// 参见 SatelliteConfigurationListDialog 表头含义
// inclination/argOfPerigee/sma/eccentricity/localTimeDn：直接使用上/下边界
// raan：相对RAAN偏移，需加上 refRelativeRaanDeg 标称值得到绝对边界
const thresholdConfig: Record<
  string,
  {
    upper: keyof BSatelliteDegConfig
    lower: keyof BSatelliteDegConfig
    nominal?: keyof BSatelliteDegConfig
    isString?: boolean
  }
> = {
  // 倾角：轨道倾角上/下边界
  inclination: {
    upper: 'orbitInclinationAngleUpper',
    lower: 'orbitInclinationAngleLower',
  },
  // 近地点幅角：轨道幅角上/下边界
  argOfPerigee: {
    upper: 'orbitArgLatitudeAngleUpper',
    lower: 'orbitArgLatitudeAngleLower',
  },
  // 半长轴：轨道平均高度上/下边界
  sma: {
    upper: 'orbitAvgHeightUpper',
    lower: 'orbitAvgHeightLower',
  },
  // 偏心率：轨道偏心率上/下边界
  eccentricity: {
    upper: 'orbitEccentricityUpper',
    lower: 'orbitEccentricityLower',
  },
  // 升交点赤经：相对RAAN偏移上/下边界，需加上标称值 refRelativeRaanDeg 得到绝对边界
  raan: {
    upper: 'relativeRaanUpperDeg',
    lower: 'relativeRaanLowerDeg',
    nominal: 'refRelativeRaanDeg',
  },
  // 降交点地方时：阈值为 HH:mm:ss 格式字符串，需转换为小时浮点数
  localTimeDn: {
    upper: 'localTimeDnUpper',
    lower: 'localTimeDnDown',
    isString: true,
  },
  // 轨道平均高度：轨道平均高度上/下边界
  orbitAvgHeight: {
    upper: 'orbitAvgHeightUpper',
    lower: 'orbitAvgHeightLower',
  },
  // 轨道近地点高度：轨道近地点高度上/下边界
  perigeeHeight: {
    upper: 'orbitApogeeHeightUpper',
    lower: 'orbitApogeeHeightLower',
  },
}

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
const selectedParam = ref('inclination')
const loading = ref(false)
const chartData = ref<Record<string, Array<[string, number]>>>({})
const availableParams = ref<string[]>([])
const degConfig = ref<BSatelliteDegConfig | null>(null)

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
const openDialog = (id: string, name: string) => {
  resetDateRange()
  dialogVisible.value = true
  satelliteId.value = id
  satelliteName.value = name
  selectedParam.value = 'inclination'
  nextTick(() => {
    fetchChartData()
  })
}

onMounted(() => {
  eventbus.$on('openIntervalChartDialog', openDialog)
})

onBeforeUnmount(() => {
  eventbus.$off('openIntervalChartDialog')
  if (chart) {
    chart.dispose()
    chart = null
  }
  window.removeEventListener('resize', resizeChart)
})

const handleDateChange = () => {
  fetchChartData()
}

const handleParamChange = () => {
  renderChart()
}

// 获取图表数据（平根轨道 + 阈值配置）
const fetchChartData = async () => {
  if (!satelliteId.value) {
    ElMessage.error('缺少卫星ID')
    chartData.value = {}
    degConfig.value = null
    if (chart) {
      chart.dispose()
      chart = null
    }
    return
  }

  if (!dateRange.value || dateRange.value.length !== 2) {
    ElMessage.error('请选择时间范围')
    chartData.value = {}
    degConfig.value = null
    if (chart) {
      chart.dispose()
      chart = null
    }
    return
  }

  loading.value = true
  try {
    // 并行请求图表数据和阈值配置
    const [chartResponse, configResponse] = await Promise.all([
      orbitApi.orbitControllerMeanOrbitChart({
        satelliteId: satelliteId.value,
        startTime: dateRange.value[0],
        endTime: dateRange.value[1],
      }),
      satellteRaanConfigApi.satellteRaanConfigControllerList({
        satelliteIds: [satelliteId.value],
      }),
    ])

    // 处理图表数据
    if (chartResponse.data.status && chartResponse.data.info) {
      chartData.value = chartResponse.data.info as Record<
        string,
        Array<[string, number]>
      >
      availableParams.value = Object.keys(chartData.value).filter(
        (key) => chartData.value[key] && chartData.value[key].length > 0
      )
      // 若当前选中参数无数据，自动切换到第一个有数据的参数
      if (
        !availableParams.value.includes(selectedParam.value) &&
        availableParams.value.length > 0
      ) {
        selectedParam.value = availableParams.value[0]
      }
    } else {
      chartData.value = {}
      availableParams.value = []
    }

    // 处理阈值配置
    if (
      configResponse.data.status &&
      configResponse.data.info &&
      configResponse.data.info.length > 0
    ) {
      degConfig.value = configResponse.data.info[0]
    } else {
      degConfig.value = null
    }

    await nextTick()
    renderChart()
  } catch (error) {
    console.error('获取轨道根数图数据失败:', error)
    ElMessage.error('获取轨道根数图数据失败')
    chartData.value = {}
    degConfig.value = null
  } finally {
    loading.value = false
  }
}

// 渲染图表
const renderChart = () => {
  const paramKey = selectedParam.value
  const data = chartData.value[paramKey]

  if (!data || data.length === 0) {
    if (chart) {
      chart.dispose()
      chart = null
    }
    return
  }

  if (!chartDom.value) {
    return
  }

  if (chart) {
    chart.dispose()
  }

  chart = echarts.init(chartDom.value)

  const paramLabel =
    paramOptions.find((p) => p.key === paramKey)?.label || paramKey

  // 将数据转为 [timestamp, number] 格式
  // localTimeDn 的值可能是 "HH:mm:ss" 时间字符串，需转为小时浮点数
  const numericData = data.map((item) => {
    const x = new Date(item[0]).getTime()
    const y =
      paramKey === 'localTimeDn' && typeof item[1] === 'string'
        ? parseLocalTimeToHours(item[1] as string)
        : Number(item[1])
    return [x, y]
  })
  const values = numericData.map((item) => item[1])
  const dataMin = Math.min(...values.map(Number))
  const dataMax = Math.max(...values.map(Number))
  // 获取阈值：从 degConfig 中提取上下界，必要时转换类型和偏移标称值
  const config = thresholdConfig[paramKey]
  let upperBound: number | undefined
  let lowerBound: number | undefined

  if (degConfig.value && config) {
    const rawUpper = degConfig.value[config.upper]
    const rawLower = degConfig.value[config.lower]

    if (config.isString) {
      // localTimeDn 阈值是 HH:mm:ss 格式字符串，转换为小时浮点数
      upperBound = rawUpper
        ? parseLocalTimeToHours(rawUpper as string)
        : undefined
      lowerBound = rawLower
        ? parseLocalTimeToHours(rawLower as string)
        : undefined
    } else {
      upperBound = rawUpper as number | undefined
      lowerBound = rawLower as number | undefined
    }

    // RAAN 等相对参数需加上标称值偏移，生成绝对边界
    if (
      config.nominal &&
      upperBound !== undefined &&
      lowerBound !== undefined
    ) {
      const nominal = degConfig.value[config.nominal] as number | undefined
      if (nominal !== undefined) {
        upperBound = nominal + upperBound
        lowerBound = nominal + lowerBound
      }
    }
  }

  // Y轴范围：以数据和阈值极值中的最大/最小为准，顶部+10%，底部-20%
  const yMaxBase =
    upperBound !== undefined ? Math.max(dataMax, upperBound) : dataMax
  const yMinBase =
    lowerBound !== undefined ? Math.min(dataMin, lowerBound) : dataMin
  const span = yMaxBase - yMinBase
  const yMax = yMaxBase + span * 0.1
  const yMin = yMinBase - span * 0.2

  // 颜色体系：绿=正常 #28a745，黄=低于下界 #ffc107，红=超过上界 #dc3545
  // 构建 series：基准线 + 超限叠加线（替代 visualMap piecewise，避免 coord 报错）
  const series: any[] = []

  // 基准线：所有数据，绿色（正常区间）
  series.push({
    name: paramLabel,
    type: 'line',
    data: numericData,
    symbol: 'circle',
    symbolSize: 6,
    lineStyle: { width: 2, color: '#28a745' },
    itemStyle: { color: '#28a745' },
    z: 1,
  })

  // 超上界叠加线：仅在超过上界的点有值，红色
  if (upperBound !== undefined) {
    const aboveData = numericData.map((item) =>
      item[1] > upperBound ? item : [item[0], null]
    )
    series.push({
      name: '超过上界',
      type: 'line',
      data: aboveData,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2, color: '#dc3545' },
      itemStyle: { color: '#dc3545' },
      connectNulls: false,
      z: 2,
      legendHoverLink: false,
    })
  }

  // 超下界叠加线：仅在低于下界的点有值，黄色
  if (lowerBound !== undefined) {
    const belowData = numericData.map((item) =>
      item[1] < lowerBound ? item : [item[0], null]
    )
    series.push({
      name: '低于下界',
      type: 'line',
      data: belowData,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2, color: '#007bff' },
      itemStyle: { color: '#007bff' },
      connectNulls: false,
      z: 2,
      legendHoverLink: false,
    })
  }

  // markLine: 阈值虚线
  const markLineData: any[] = []
  if (upperBound !== undefined) {
    markLineData.push({
      yAxis: upperBound,
      name: `上界: ${formatThresholdValue(upperBound, paramKey)}`,
      lineStyle: { type: 'dashed', color: '#dc3545', width: 2 },
      label: {
        formatter: `上界: ${formatThresholdValue(upperBound, paramKey)}`,
        position: 'insideEndTop',
        color: '#dc3545',
      },
    })
  }
  if (lowerBound !== undefined) {
    markLineData.push({
      yAxis: lowerBound,
      name: `下界: ${formatThresholdValue(lowerBound, paramKey)}`,
      lineStyle: { type: 'dashed', color: '#007bff', width: 2 },
      label: {
        formatter: `下界: ${formatThresholdValue(lowerBound, paramKey)}`,
        position: 'insideEndBottom',
        color: '#007bff',
      },
    })
  }

  // 将 markLine 添加到基准线 series
  series[0].markLine = {
    silent: true,
    symbol: 'none',
    data: markLineData,
  }

  // 图例数据
  const legendData = [paramLabel]

  const option: any = {
    title: {
      text: `${paramLabel} 轨道根数图`,
      left: 'center',
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
      formatter: (params: any) => {
        console.log('tooltip params:', params)
        if (!Array.isArray(params) || params.length === 0) return ''
        // 取基准线参数获取时间
        const baseParam = params.find((p: any) => p.seriesName === paramLabel)
        if (!baseParam) return ''
        const timeLabel = dayjs(baseParam.value[0]).format('YYYY-MM-DD HH:mm')
        let result = timeLabel + '<br/>'
        const val = baseParam.value[1]
        result += `${paramLabel}: ${formatThresholdValue(val, paramKey)}<br/>`
        // 标注超限状态及超出量（颜色与线段一致：红=超上界，蓝=超下界，绿=正常）
        if (upperBound !== undefined && val > upperBound) {
          const excess = val - upperBound
          result += `<span style="color:#dc3545">⚠ 超过上界 +${formatThresholdValue(excess, paramKey)}</span><br/>`
        }
        if (lowerBound !== undefined && val < lowerBound) {
          const deficit = lowerBound - val
          result += `<span style="color:#007bff">⚠ 低于下界 -${formatThresholdValue(deficit, paramKey)}</span><br/>`
        }
        return result
      },
    },
    legend: {
      data: legendData,
      top: 30,
    },
    grid: {
      left: '2%',
      right: '2%',
      bottom: '3%',
      top: '80px',
      containLabel: true,
    },
    toolbox: {
      feature: {
        saveAsImage: { title: '保存为图片' },
        dataZoom: { yAxisIndex: 'none' },
        restore: {},
      },
    },
    xAxis: {
      type: 'time',
      boundaryGap: false,
      axisLabel: {
        formatter: (value: number) => dayjs(value).format('YYYY-MM-DD HH:mm'),
      },
    },
    yAxis: {
      name: paramLabel,
      nameLocation: 'end',
      nameRotate: 0,
      nameTextStyle: {
        fontSize: 12,
        padding: [0, 20, 20, 0],
      },
      type: 'value',
      position: 'left',
      min: yMin,
      max: yMax,
      axisLine: {
        lineStyle: {
          color: '#28a745',
        },
      },
      axisLabel: {
        formatter: (value: number) => formatThresholdValue(value, paramKey),
        color: '#28a745',
        fontSize: 10,
        margin: 15,
      },
      splitLine: {
        show: true,
        lineStyle: {
          type: 'dashed',
          color: 'rgba(0,0,0,0.05)',
        },
      },
    },
    dataZoom: [
      { type: 'inside', start: 0, end: 100 },
      { start: 0, end: 100 },
    ],
    series: series,
  }

  chart.setOption(option)
  window.addEventListener('resize', resizeChart)
  nextTick(() => {
    resizeChart()
  })
}

// 降交点地方时字符串 → 小时数
const parseLocalTimeToHours = (timeStr: string): number => {
  const parts = timeStr.split(':')
  const hours = Number(parts[0] || 0)
  const minutes = Number(parts[1] || 0)
  const seconds = Number(parts[2] || 0)
  return hours + minutes / 60 + seconds / 3600
}

// 格式化阈值显示值
const formatThresholdValue = (value: number, paramKey: string): string => {
  if (paramKey === 'eccentricity') return value.toFixed(4)
  if (
    paramKey === 'sma' ||
    paramKey === 'orbitAvgHeight' ||
    paramKey === 'perigeeHeight'
  )
    return value.toFixed(1)
  if (paramKey === 'localTimeDn') {
    const totalSeconds = Math.round(value * 3600)
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }
  return value.toFixed(2)
}

const resizeChart = () => {
  if (chart) {
    chart.resize()
  }
}

watch(dialogVisible, (newVal) => {
  if (newVal) {
    nextTick(() => {
      resizeChart()
    })
  }
})
</script>

<style lang="scss" scoped>
:deep(.interval-chart-dialog) {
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
