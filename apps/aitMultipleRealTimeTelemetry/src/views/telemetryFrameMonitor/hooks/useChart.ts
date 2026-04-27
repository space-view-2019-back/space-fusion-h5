import * as echarts from 'echarts'
import { useThemeStore } from '@common/store'
import Bus from '@satManager/utils/eventbus'
import { useResizeObserver } from '@vueuse/core'
import { debounce } from 'lodash-es'

import {
  computed,
  inject,
  nextTick,
  onBeforeUnmount,
  provide,
  ref,
  watch,
} from 'vue'

import { ThemeEnum } from '@/enums/ThemeEnum'
import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

// provide/inject key
const FRAME_CHART_KEY = Symbol('frameChart')
const TELEMETRY_QUALITY_FRAME_STORAGE_KEY =
  'ait-telemetry-frame-monitor-quality-frame-length'

/**
 * 注册 ECharts 主题（亮色主题）
 */
const registerLightTheme = () => {
  echarts.registerTheme('frame-light', {
    color: ['#409EFF'],
    backgroundColor: 'transparent',
    textStyle: {
      color: '#455166',
    },
    axisPointer: {
      lineStyle: {
        color: '#409EFF',
      },
    },
    categoryAxis: {
      axisLine: {
        lineStyle: {
          color: '#e4e4e7',
        },
      },
      axisLabel: {
        color: '#455166',
      },
    },
    valueAxis: {
      axisLine: {
        show: false,
      },
      axisLabel: {
        color: '#455166',
      },
      splitLine: {
        show: false,
      },
    },
  })
}

/**
 * 注册 ECharts 主题（暗色主题）
 */
const registerDarkTheme = () => {
  echarts.registerTheme('frame-dark', {
    color: ['#279bd8'],
    backgroundColor: 'transparent',
    textStyle: {
      color: '#a7a8aa',
    },
    axisPointer: {
      lineStyle: {
        color: '#279bd8',
      },
    },
    categoryAxis: {
      axisLine: {
        lineStyle: {
          color: '#232426',
        },
      },
      axisLabel: {
        color: '#a7a8aa',
      },
    },
    valueAxis: {
      axisLine: {
        show: false,
      },
      axisLabel: {
        color: '#a7a8aa',
      },
      splitLine: {
        show: false,
      },
    },
  })
}

// 初始化时注册主题
registerLightTheme()
registerDarkTheme()

/**
 * 创建图表 hook 实例
 */
const createFrameChartHook = () => {
  const AITStore = aitMultipleRealTimeTelemetryStore()
  // 图表容器引用
  const chartContainerRef = ref<HTMLElement>()

  // ECharts 实例
  let chartInstance: echarts.ECharts | null = null

  // 图表数据
  const chartData = ref<{ name: string; value: number; isError: boolean }[]>([])
  // 图表 x 轴最大保留点数（超过后从头部移除）
  const maxXAxisPoints = ref<number>(100)
  // 头部输入框绑定值
  const telemetryQualityFrame = ref<string>('100')

  // 主题 store
  const themeStore = useThemeStore()

  // 当前主题名称（用于 ECharts init）
  const currentThemeName = computed(() =>
    themeStore.theme === ThemeEnum.DARK ? 'frame-dark' : 'frame-light'
  )

  // 当前主题颜色（用于渐变等 Canvas 操作）
  const currentColors = computed(() =>
    themeStore.theme === ThemeEnum.DARK
      ? {
          primary: '#279bd8',
          primaryLight: 'rgba(39, 155, 216, 0.3)',
        }
      : {
          primary: '#409EFF',
          primaryLight: 'rgba(64, 158, 255, 0.3)',
        }
  )

  // 是否已初始化
  let isInitialized = false
  let framePointSeq = 0

  // 防抖重绘图表（容器尺寸变化停止200ms后执行）
  const debouncedResizeChart = debounce(() => {
    resizeChart()
  }, 200)

  // 使用 ResizeObserver 监听容器变化
  useResizeObserver(chartContainerRef, debouncedResizeChart)

  // 处理窗口 resize（带防抖）
  const handleResize = () => {
    debouncedResizeChart()
  }

  const parseFrameMessage = (payload: unknown) => {
    if (!payload) return null
    let parsed: any = payload
    if (typeof parsed === 'string') {
      try {
        parsed = JSON.parse(parsed)
      } catch {
        return null
      }
    }
    if (parsed?.data) return parsed.data
    return parsed
  }

  const pushFramePoint = (point: {
    name: string
    value: number
    isError: boolean
  }) => {
    const nextQueue = [...chartData.value, point]
    if (nextQueue.length > maxXAxisPoints.value) {
      nextQueue.splice(0, nextQueue.length - maxXAxisPoints.value)
    }
    chartData.value = nextQueue
  }

  const loadTelemetryQualityFrameFromLocal = () => {
    const localValue = localStorage.getItem(TELEMETRY_QUALITY_FRAME_STORAGE_KEY)
    const parsed = Number.parseInt(String(localValue || ''), 10)
    const safeLength = parsed > 0 ? parsed : 100

    maxXAxisPoints.value = safeLength
    telemetryQualityFrame.value = String(safeLength)
  }

  const buildXAxisLabels = () =>
    Array.from(
      { length: maxXAxisPoints.value },
      (_, index) => String(index + 1)
    )

  const buildSeriesData = () => {
    const filled = Array.from(
      { length: maxXAxisPoints.value },
      () => null as any
    )
    chartData.value.forEach((item, index) => {
      filled[index] = {
        value: item.value,
        itemStyle: {
          color: item.isError ? '#F56C6C' : currentColors.value.primary,
        },
      }
    })
    return filled
  }

  const updateChartSeries = () => {
    if (!chartInstance) return
    chartInstance.setOption({
      xAxis: {
        data: buildXAxisLabels(),
      },
      series: [
        {
          data: buildSeriesData(),
        },
      ],
    })
  }

  const clearChartHistory = () => {
    chartData.value = []
    framePointSeq = 0
    if (chartInstance) {
      updateChartSeries()
    }
  }

  const handleFrameMonitorWSMessage = async (payload: unknown) => {
    const message = parseFrameMessage(payload)
    if (!message) return

    const currentSatelliteId = String(AITStore.currentWindow || '')
    const messageSatelliteId = String(message.satelliteId || '')
    if (!currentSatelliteId || currentSatelliteId !== messageSatelliteId) return

    const rawFrameIdx = Number(message.frameIdx)
    if (!Number.isFinite(rawFrameIdx)) return

    framePointSeq += 1
    pushFramePoint({
      name: String(message.frameIdx ?? framePointSeq),
      value: rawFrameIdx,
      isError: Boolean(message.frameIdxError),
    })

    if (!isInitialized || !chartInstance) {
      await initChart()
      if (!isInitialized) return
    }
    updateChartSeries()
  }

  // 初始化图表
  const initChart = async () => {
    // 多次等待确保 DOM 完全渲染
    await nextTick()
    await nextTick()

    if (!chartContainerRef.value) {
      console.warn('图表容器未就绪')
      return
    }

    // 检查容器是否有有效尺寸
    const { clientWidth, clientHeight } = chartContainerRef.value
    if (clientWidth === 0 || clientHeight === 0) {
      console.warn('图表容器尺寸为0，延迟初始化')
      setTimeout(() => initChart(), 100)
      return
    }

    // 销毁旧实例
    if (chartInstance) {
      chartInstance.dispose()
    }

    // 使用注册的主题创建实例
    chartInstance = echarts.init(
      chartContainerRef.value,
      currentThemeName.value
    )

    // 设置配置
    const dataLength = maxXAxisPoints.value
    const minBarWidth = 7
    // 柱子总宽度加上间隔超过容器宽度时显示滚动条
    // barCategoryGap: '50%' 表示间隔占类目宽度的50%，所以每个柱子实际占用宽度约为 barWidth * 2
    const totalBarWidth = dataLength * minBarWidth * 2
    const needScroll = totalBarWidth > clientWidth

    const option: echarts.EChartsOption = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      grid: {
        left: '1%',
        right: '1%',
        bottom: needScroll ? '15%' : '3%',
        top: '10%',
        containLabel: true,
      },
      dataZoom: needScroll
        ? [
            {
              type: 'inside',
              xAxisIndex: [0],
              start: 0,
              end: 100,
              zoomOnMouseWheel: true,
              moveOnMouseMove: true,
              moveOnMouseWheel: false,
              preventDefaultMouseMove: false,
            },
            {
              type: 'slider',
              show: true,
              xAxisIndex: [0],
              start: 0,
              end: 100,
              height: 24,
              bottom: 10,
              borderColor:
                themeStore.theme === ThemeEnum.DARK ? '#3a3b3d' : '#dcdfe6',
              backgroundColor:
                themeStore.theme === ThemeEnum.DARK ? '#1e1f21' : '#f5f7fa',
              fillerColor:
                themeStore.theme === ThemeEnum.DARK
                  ? 'rgba(39, 155, 216, 0.2)'
                  : 'rgba(64, 158, 255, 0.15)',
              handleStyle: {
                color:
                  themeStore.theme === ThemeEnum.DARK ? '#279bd8' : '#409EFF',
                borderColor:
                  themeStore.theme === ThemeEnum.DARK ? '#279bd8' : '#409EFF',
              },
              dataBackground: {
                lineStyle: {
                  color:
                    themeStore.theme === ThemeEnum.DARK ? '#3a3b3d' : '#e4e7ed',
                },
                areaStyle: {
                  color:
                    themeStore.theme === ThemeEnum.DARK ? '#232426' : '#f5f7fa',
                },
              },
              selectedDataBackground: {
                lineStyle: {
                  color:
                    themeStore.theme === ThemeEnum.DARK ? '#279bd8' : '#409EFF',
                },
                areaStyle: {
                  color:
                    themeStore.theme === ThemeEnum.DARK
                      ? 'rgba(39, 155, 216, 0.3)'
                      : 'rgba(64, 158, 255, 0.2)',
                },
              },
              textStyle: {
                color: 'transparent',
              },
            },
          ]
        : undefined,
      xAxis: {
        type: 'category',
        data: buildXAxisLabels(),
      },
      yAxis: {
        type: 'value',
        splitNumber: 4,
      },
      series: [
        {
          name: '遥测帧计数',
          type: 'bar',
          data: buildSeriesData(),
          barWidth: minBarWidth,
          barMinWidth: minBarWidth,
          barCategoryGap: '50%',
        },
      ],
    }

    chartInstance.setOption(option)
    isInitialized = true

    // 添加 resize 事件监听
    window.addEventListener('resize', handleResize)
  }

  // 更新图表数据
  const updateChartData = async (
    data: { name: string; value: number; isError?: boolean }[]
  ) => {
    // 如果没有数据，不渲染
    if (!data.length) return

    // 按“接收新数据 -> 队尾追加 -> 超限移除队首”的方式维护窗口数据
    const nextQueue = [...chartData.value]
    data.forEach((item) => {
      nextQueue.push({
        name: item.name,
        value: item.value,
        isError: Boolean(item.isError),
      })
      if (nextQueue.length > maxXAxisPoints.value) {
        nextQueue.shift()
      }
    })
    chartData.value = nextQueue

    // 确保图表已初始化
    if (!isInitialized || !chartInstance) {
      await initChart()
      // 如果初始化失败（容器未就绪），延迟重试
      if (!isInitialized) {
        setTimeout(() => updateChartData(data), 200)
        return
      }
    }

    if (chartInstance) {
      updateChartSeries()
      // 强制 resize 确保填充满容器
      setTimeout(() => resizeChart(), 100)
    }
  }

  // 失焦后应用“遥测质量帧长度”并即时裁剪现有数据
  const applyTelemetryQualityFrame = () => {
    const onlyDigits = String(telemetryQualityFrame.value || '').replace(
      /[^\d]/g,
      ''
    )
    const parsed = Number.parseInt(onlyDigits || '0', 10)
    const safeLength = parsed > 0 ? parsed : 100

    maxXAxisPoints.value = safeLength
    telemetryQualityFrame.value = String(safeLength)
    localStorage.setItem(
      TELEMETRY_QUALITY_FRAME_STORAGE_KEY,
      String(safeLength)
    )

    if (chartData.value.length > safeLength) {
      chartData.value = chartData.value.slice(-safeLength)
    }

    if (chartInstance) {
      updateChartSeries()
    }
  }

  // 根据表格数据生成图表数据
  const generateChartDataFromTable = (tableData: any[], columns: string[]) => {
    if (!tableData.length || !columns.length) return []

    const firstRow = tableData[0]
    return columns
      .filter((col) => col.startsWith('W'))
      .map((col) => ({
        name: col,
        value: parseInt(firstRow[col] || '0', 16),
        isError: false,
      }))
  }

  // 重绘图表（同步调用，减少性能开销）
  const resizeChart = () => {
    if (chartInstance && isInitialized && chartContainerRef.value) {
      // 重新初始化图表以更新滚动条状态
      initChart()
    }
  }

  // 销毁图表
  const disposeChart = () => {
    if (chartInstance) {
      chartInstance.dispose()
      chartInstance = null
      isInitialized = false
    }
    window.removeEventListener('resize', handleResize)
  }

  // 监听主题变化，重新初始化图表
  watch(
    () => themeStore.theme,
    async () => {
      if (isInitialized) {
        disposeChart()
        await initChart()
      }
    }
  )

  // 组件卸载时销毁
  onBeforeUnmount(() => {
    debouncedResizeChart.cancel()
    disposeChart()
    Bus.$off('onFrameMonitorWSMessage')
    Bus.$off('clearFrameMonitorChart')
  })

  Bus.$on('onFrameMonitorWSMessage', handleFrameMonitorWSMessage)
  Bus.$on('clearFrameMonitorChart', clearChartHistory)
  loadTelemetryQualityFrameFromLocal()

  return {
    chartContainerRef,
    chartData,
    telemetryQualityFrame,
    currentThemeName,
    currentColors,

    initChart,
    updateChartData,
    generateChartDataFromTable,
    applyTelemetryQualityFrame,
    resizeChart,
    disposeChart,
    handleFrameMonitorWSMessage,
    clearChartHistory,
  }
}

/**
 * 提供图表 hook（在父组件中调用）
 */
export const provideFrameChart = () => {
  const hook = createFrameChartHook()
  provide(FRAME_CHART_KEY, hook)
  return hook
}

/**
 * 注入图表 hook（在子组件中调用）
 */
export const useFrameChart = () => {
  const hook = inject<ReturnType<typeof createFrameChartHook>>(FRAME_CHART_KEY)
  if (!hook) {
    throw new Error('useFrameChart must be used after provideFrameChart')
  }
  return hook
}
