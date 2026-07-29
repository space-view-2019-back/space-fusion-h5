import * as echarts from 'echarts'
import { useAppStore, useThemeStore } from '@common/store'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'

import {
  computed,
  markRaw,
  nextTick,
  onBeforeUnmount,
  ref,
  type Ref,
  watch,
} from 'vue'

import { ElMessageBox } from 'element-plus'

import { urlDownload } from '@/utils/globalFunction'

import { useMock } from './mack'

const { data } = useMock()

const app = useAppStore()
const theme = useThemeStore()

// 标记点tooltip状态
const markPointTooltip = ref({
  visible: false,
  x: 0,
  y: 0,
  data: null as any,
})

// 中文映射
const TagsTypeMap = {
  0: {
    label: '正',
    name: '遥测帧正确',
    color: '#5bb1a6',
  },
  1: {
    label: '前',
    name: '前判正确',
    color: '#5bb1a6',
  },
  21: {
    label: '令',
    name: '指令发送等待',
    color: '#fff066',
  },
  2: {
    label: '令',
    name: '指令发送正确',
    color: '#5bb1a6',
  },
  3: {
    label: '令',
    name: '指令发送错误',
    color: '#e0727a',
  },
  4: {
    label: '站',
    name: '地面站响应成功',
    color: '#5bb1a6',
  },
  5: {
    label: '站',
    name: '地面站响应失败',
    color: '#e0727a',
  },
  6: {
    label: '后',
    name: '上注成功',
    color: '#5bb1a6',
  },
  61: {
    label: '后',
    name: '后判失败',
    color: '#e0727a',
  },
  7: {
    label: '警',
    name: '参数异常',
    color: '#e0727a',
  },
}

export const useTelemetryChart = (
  props: any,
  themeColors: Ref<any>,
  telemetryFrameRef: Ref<HTMLElement | undefined>,
  _className?: string
) => {
  const className = _className || 'chart-container'
  const chart = ref()
  const dataHeight = ref(0)
  const barWidth = 10 + 2
  const borderRadius = 2

  const { width, height } = useElementSize(telemetryFrameRef)

  const targetPoints = ref(0)

  watch(
    () => width.value,
    (newWidth) => {
      targetPoints.value = (newWidth * 0.88) / barWidth || 0
    },
    { immediate: true }
  )

  // 圈次更新后重新获取targetPoints
  watch(
    () => props.data?.telemetryPlan?.id,
    () => {
      if (width.value) {
        restoreChart()
      }
    }
  )

  // 数据缓存，避免重复处理
  let cachedRightList: number[] | null = null
  let cachedEmptyList: number[] | null = null
  let cachedTagsData: any[] | null = null
  let cachedDataRef: any = null
  let prevTotalPoints = 0

  let MAX_RETRIES = 0

  // 上一次读到的高度，用于判断容器高度是否已稳定
  let lastMeasuredHeight = 0

  const setDataHeight = () => {
    if (MAX_RETRIES > 30) {
      return
    }
    const chartContainer = document.querySelector(`.${className}`)
    const height = chartContainer?.clientHeight || 0

    // 未拿到高度，或与上一次读数不一致（容器带 300ms 高度过渡，挂载/尺寸变化期间
    // 读到的都是中间值）时不采纳：连续两次读数一致才视为稳定，
    // 否则 Y 轴刻度随测量时机随机，同样的数据每次打开柱子高度都不一样
    if (!height || height !== lastMeasuredHeight) {
      lastMeasuredHeight = height
      return setTimeout(() => {
        MAX_RETRIES += 1
        setDataHeight()
      }, 100)
    }
    MAX_RETRIES = 0
    const changed = dataHeight.value !== height
    dataHeight.value = height
    // 稳定后的高度与建图时不同（如建图时用了过渡中间值或窗口刚被缩放）：
    // 重建一次，保证 Y 轴刻度与真实高度一致
    if (changed && chart.value) {
      initChart()
    }
  }

  const checkArrayLength = (arr: number[] | string[]) => {
    const length = arr.length
    if (length <= targetPoints.value) {
      return 100
    }
    const percentage = Number(((targetPoints.value / length) * 100).toFixed(3))
    return percentage
  }

  const getZoomStart = (totalPoints: number) => {
    if (totalPoints <= targetPoints.value) {
      return 0
    }
    return Math.max(0, 100 - (targetPoints.value / totalPoints) * 100)
  }

  // 显示标记点详情弹窗
  const showMarkPointDetail = (markData: any) => {
    const chartData = props.data?.chartData
    if (!chartData || !chartData.tags) return

    // 查找对应的标记数据
    const tagData = chartData.tags.find(
      (tag: any) => tag.idx === markData.coord[0]
    )
    if (!tagData) return

    // 构建弹窗内容
    const types = tagData.types
      .map((type: any) => {
        const typeInfo = TagsTypeMap[type as keyof typeof TagsTypeMap]
        if (!typeInfo) return null
        return `<div style="margin: 8px 0; padding: 8px; background: ${typeInfo.color}20; border-left: 3px solid ${typeInfo.color}; border-radius: 4px;">
          <span style="font-weight: bold; color: ${typeInfo.color};">${typeInfo.label}</span> - ${typeInfo.name}
        </div>`
      })
      .filter(Boolean)
      .join('')

    const time = chartData.timeList[tagData.idx] || '未知时间'

    ElMessageBox.alert(
      `<div style="max-height: 400px; overflow-y: auto;">
        <div style="margin-bottom: 12px; padding: 8px; background: #f5f7fa; border-radius: 4px;">
          <strong>时间：</strong>${time}
        </div>
        <div style="margin-bottom: 12px; padding: 8px; background: #f5f7fa; border-radius: 4px;">
          <strong>位置：</strong>第 ${tagData.idx + 1} 个数据点
        </div>
        <div style="margin-bottom: 8px;">
          <strong>标记类型：</strong>
        </div>
        ${types}
      </div>`,
      '标记点详情',
      {
        dangerouslyUseHTMLString: true,
        confirmButtonText: '确定',
        customClass: 'mark-point-dialog',
      }
    )
  }

  const initChart = () => {
    if (MAX_RETRIES > 30) {
      return
    }

    if (chart.value) {
      chart.value.dispose()
    }

    // 清除缓存，初始化时重新计算
    cachedRightList = null
    cachedEmptyList = null
    cachedTagsData = null
    cachedDataRef = null
    prevTotalPoints = 0

    const chartData = props.data?.chartData

    // const chartData = data
    if (!chartData) {
      return setTimeout(() => {
        MAX_RETRIES += 1
        initChart()
      }, 100)
    }

    const chartContainer = document.querySelector(`.${className}`)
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

    // 添加点击事件监听
    chart.value.on('click', (params: any) => {
      // 检测是否点击的是标记点
      if (params.componentType === 'markPoint') {
        showMarkPointDetail(params.data)
      }
    })

    const maxHeight = height - height * 0.2 - height * 0.3 - height * 0.1
    // const multiFrameMaskMap = getMultiFrameData(props.data.chartData.tags)

    console.log('chartData', chartData.rightList)

    const options = {
      animation: false, // 关闭动画以提升大数据渲染性能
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
            <div style="display: flex; align-items: center; justify-content: space-between;"> 
             <div>
            <span style="display:inline-block;margin-right:4px;border-radius:2px;width:10px;height:10px;background-color:${mapColor[item?.seriesName]};"></span>  ${item?.seriesName ? item?.seriesName : '-'}
             </div>
              <div>${item?.data ? item.data : ''}</div>
             </div>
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
          data: chartData.timeList,
          axisTick: {
            show: false,
          },
          axisLine: {
            onZero: false,
          },
          min: 0,
        },
      ],
      yAxis: [
        {
          type: 'value',
          splitNumber: 2,
          max: (value: any) => {
            // 根据容器高度计算Y轴max，使柱子宽高一致
            // 基准：容器高度178px时，Y轴max = yAxisMaxFactor（默认6；值越小柱子越高，可按页面微调）
            // 注意：该值只是"视觉下限"，不得低于数据最大值（堆叠总和），否则柱子会被裁切显示不全
            if (dataHeight.value > 0) {
              const heightBasedMax = Math.ceil(
                (dataHeight.value / 178) * (props.yAxisMaxFactor ?? 6)
              )
              return Math.max(heightBasedMax, value.max)
            }

            return value.max * 2
          },
          minInterval: 1,
          splitLine: {
            show: false,
          },
          axisTick: {
            show: false,
          },
          axisLine: {
            show: props.data?.chartData?.timeList?.length > 0,
            lineStyle: {
              color: themeColors.value.splitLineColor,
            },
          },
        },
        {
          // 辅助 Y 轴，固定范围 0-100 用于标记点定位
          type: 'value',
          min: 0,
          max: 100,
          show: false,
        },
      ],
      series: [
        {
          name: '正常帧',
          type: 'bar',
          stack: 'total',
          large: true,
          barCategoryGap: 1,
          progressive: 2000, // 每批渲染2000个数据点
          progressiveThreshold: 5000, // 超过5000个点时启用渐进式渲染
          itemStyle: {
            borderRadius: 0,
            borderColor: 'transparent',
            borderWidth: 1,
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: themeColors.value.normalFrameColor },
              { offset: 1, color: themeColors.value.normalFrameColor },
            ]),
          },
          data: chartData.rightList,
        },
        {
          name: '异常帧',
          type: 'bar',
          stack: 'total',
          large: true,
          progressive: 2000, // 每批渲染2000个数据点
          progressiveThreshold: 5000, // 超过5000个点时启用渐进式渲染
          itemStyle: {
            borderRadius: 0,
            borderColor: 'transparent',
            borderWidth: 1,
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: themeColors.value.abnormalFrameColor },
              { offset: 1, color: themeColors.value.abnormalFrameColor },
            ]),
          },
          data: chartData.emptyList,
        },
        {
          name: '',
          type: 'scatter',
          yAxisIndex: 1, // 使用辅助 Y 轴
          symbolSize: 0,
          data: chartData.timeList.map((_: any, index: number) => [0, 0]), // 占位点
          markPoint: {
            symbolSize: 1,
            silent: false, // 允许触发事件
            data: getMarkPoint.value.concat(multiFrameMask.value),
            emphasis: {
              label: {
                show: true,
              },
            },
          },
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
        // maxSpan: checkArrayLength(options.series[0].data),
        // zoomLock: true,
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
        // zoomLock: true,
      },
    ]

    // @ts-ignore
    options['dataZoom'] = dataZoom
    if (options.series[0].data.length <= targetPoints.value) {
      // @ts-ignore
      options.xAxis[0].max = targetPoints.value
    }
    chart.value.setOption(options, true)

    // 绑定标记点点击事件
    chart.value.off('click') // 先移除旧的事件
    chart.value.on('click', handleChartClick)
  }

  // 遥测帧标记点
  const getMarkPoint = computed(() => {
    return props.data.chartData.tags
      ?.map((i: any) => {
        return i.types
          .map((v: any, index: number) => {
            if (!TagsTypeMap[v as unknown as keyof typeof TagsTypeMap]) {
              return
            }
            return {
              coord: [i.idx, 90 - index * 20],
              value:
                TagsTypeMap[v as unknown as keyof typeof TagsTypeMap].label,
              itemStyle: {
                color: 'transparent',
                borderWidth: 2,
                borderColor: 'transparent',
              },
              label: {
                fontSize: 10,
                offset: [0, -20],
                padding: 2,
                color: theme.theme === 'dark' ? '#efefef' : '#333333',
                backgroundColor:
                  TagsTypeMap[v as unknown as keyof typeof TagsTypeMap].color,
              },
              emphasis: {
                itemStyle: {
                  borderColor:
                    TagsTypeMap[v as unknown as keyof typeof TagsTypeMap].color,
                  borderWidth: 2,
                },
                label: {
                  show: true,
                  fontSize: 12,
                  fontWeight: 'bold',
                },
              },
              // 存储原始数据用于弹窗展示
              _rawData: {
                idx: i.idx,
                type: v,
                time: props.data.chartData.timeList[i.idx],
                typeName:
                  TagsTypeMap[v as unknown as keyof typeof TagsTypeMap].name,
                typeLabel:
                  TagsTypeMap[v as unknown as keyof typeof TagsTypeMap].label,
                color:
                  TagsTypeMap[v as unknown as keyof typeof TagsTypeMap].color,
              },
            }
          })
          .filter((i: any) => i)
      })
      .flat()
  })

  // 多帧标记点
  const multiFrameMask = computed(() => {
    return props.data.chartData.tags
      ?.map((i: any) => {
        if (i.types.includes(0)) {
          const count = i.types.filter((v: number) => v === 0).length
          return {
            coord: [i.idx, 5],
            value: count,
            itemStyle: { color: 'transparent' },
            label: {
              fontSize: 10,
              offset: [0, -20],
              padding: 2,
              color: theme.theme === 'dark' ? '#efefef' : '#333333',
            },
            // 存储原始数据用于弹窗展示
            _rawData: {
              idx: i.idx,
              type: 0,
              time: props.data.chartData.timeList[i.idx],
              typeName: '多帧标记',
              typeLabel: '多',
              color: '#5bb1a6',
              count: count,
            },
          }
        }
        return null
      })
      .filter((i: any) => i)
      .flat()
  })

  // 处理 tags 数据的辅助函数（带缓存）
  const processTagsData = (tags: any[], currentDataRef: any) => {
    if (!tags || tags.length === 0) return []

    // 如果 tags 数据未变化，返回缓存结果
    if (
      cachedTagsData &&
      currentDataRef &&
      cachedDataRef?.tags === currentDataRef.tags
    ) {
      return cachedTagsData
    }

    const result = tags
      .map((i: any) => {
        return i.types
          .map((v: any, index: number) => {
            if (!TagsTypeMap[v as unknown as keyof typeof TagsTypeMap]) {
              return null
            }
            return {
              coord: [i.idx, 90 - index * 10],
              value:
                TagsTypeMap[v as unknown as keyof typeof TagsTypeMap].label,
              itemStyle: { color: 'transparent' },
              label: {
                fontSize: 10,
                offset: [0, -20],
                padding: 2,
                color: theme.theme === 'dark' ? '#efefef' : '#333333',
                backgroundColor:
                  TagsTypeMap[v as unknown as keyof typeof TagsTypeMap].color,
              },
            }
          })
          .filter((i: any) => i !== null)
      })
      .flat()

    // 缓存结果
    cachedTagsData = result
    return result
  }

  const updateChart = async () => {
    // if (!props.data?.chartData) return

    const chartData = props.data.chartData

    // const chartData = data

    // 检查数据是否真正变化
    if (cachedDataRef === chartData) {
      return // 数据未变化，跳过更新
    }

    const options = chart.value?.getOption()
    if (!options) {
      initChart()
      return
    }

    const totalPoints = chartData.timeList.length
    const visiblePoints = targetPoints.value

    // 判断是否需要全量更新（数据长度变化或首次加载）
    const needFullUpdate = totalPoints !== prevTotalPoints || !cachedDataRef

    // 缓存数据处理结果，避免重复 map 操作
    if (!cachedRightList || cachedDataRef?.rightList !== chartData.rightList) {
      cachedRightList = chartData.rightList
    }
    if (!cachedEmptyList || cachedDataRef?.emptyList !== chartData.emptyList) {
      cachedEmptyList = chartData.emptyList
    }

    // 更新数据（使用缓存结果）
    options.xAxis[0].data = chartData.timeList
    options.series[0].data = cachedRightList
    options.series[1].data = cachedEmptyList

    // 更新标记系列及其标记点
    if (!options.series[2]) {
      // options.series[2] = {
      //   name: '标记系列',
      //   type: 'scatter',
      //   yAxisIndex: 1,
      //   symbolSize: 0,
      //   data: [],
      //   markPoint: { symbolSize: 1, data: [] },
      // }
    }
    options.series[2].data = chartData.timeList.map((_: any, index: number) => [
      0, 0,
    ])
    options.series[2].markPoint.data = getMarkPoint.value.concat(
      multiFrameMask.value
    )

    // 保留前3个系列 (正常帧, 异常帧, 标记系列)
    options.series.splice(3, options.series.length - 1)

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

    // 根据数据变化情况决定是否全量更新
    chart.value.setOption(options, needFullUpdate)

    // 更新缓存引用
    cachedDataRef = chartData
    prevTotalPoints = totalPoints
  }

  // 下载图片
  const downloadChart = (data: any) => {
    const src = chart.value.getDataURL({
      pixelRatio: 2,
      backgroundColor: themeColors.value.backgroundColor,
    })
    urlDownload(src, data?.paraName || 'chart')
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

  let mainWidthTimer: any
  const restoreChart = () => {
    clearTimeout(mainWidthTimer)
    mainWidthTimer = setTimeout(() => {
      if (app.containerSize.width > 100) {
        MAX_RETRIES = 0
        resizeChart()
        setDataHeight()
      }
    }, 380)
  }

  // 防抖处理 updateChart
  const debouncedUpdateChart = debounce(updateChart, 150)

  // 优化 watch 监听，改为监听具体属性而非深度监听
  watch(
    () => props.data?.chartData,
    (newChartData, oldChartData) => {
      // 检查数据是否真正变化（引用或长度变化）
      if (
        newChartData &&
        (newChartData !== oldChartData ||
          newChartData.timeList?.length !== oldChartData?.timeList?.length ||
          newChartData.rightList !== oldChartData?.rightList ||
          newChartData.emptyList !== oldChartData?.emptyList ||
          newChartData.tags !== oldChartData?.tags)
      ) {
        debouncedUpdateChart()
      }
    },
    { immediate: true }
  )

  watch(
    () => data,
    (newChartData, oldChartData) => {
      // 检查数据是否真正变化（引用或长度变化）
      if (
        newChartData &&
        (newChartData !== oldChartData ||
          newChartData.timeList?.length !== oldChartData?.timeList?.length ||
          newChartData.rightList !== oldChartData?.rightList ||
          newChartData.emptyList !== oldChartData?.emptyList ||
          newChartData.tags !== oldChartData?.tags)
      ) {
        debouncedUpdateChart()
      }
    },
    { immediate: true }
  )

  watch(
    [() => width.value, () => height.value, () => themeColors.value],
    () => {
      restoreChart()
    }
  )

  // 处理图表点击事件
  const handleChartClick = (params: any) => {
    // 判断是否点击了标记点
    if (params.componentType === 'markPoint') {
      const { event, data } = params

      // 获取点击位置
      const chartContainer = document.querySelector(`.${className}`)
      if (!chartContainer) return

      const rect = chartContainer.getBoundingClientRect()
      const x = event.offsetX
      const y = event.offsetY

      // 显示tooltip，使用标记点的原始数据
      if (data._rawData) {
        markPointTooltip.value = {
          visible: true,
          x: x + rect.left,
          y: y + rect.top,
          data: data._rawData,
        }
      }
    } else {
      // 点击其他区域时隐藏tooltip
      markPointTooltip.value.visible = false
    }
  }

  // 隐藏tooltip
  const hideMarkPointTooltip = () => {
    markPointTooltip.value.visible = false
  }

  // 监听全局点击事件，点击其他区域关闭tooltip
  const handleGlobalClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement
    // 如果点击的不是tooltip本身，则关闭tooltip
    if (!target.closest('.mark-point-tooltip')) {
      markPointTooltip.value.visible = false
    }
  }

  // 添加全局点击监听
  watch(
    () => markPointTooltip.value.visible,
    (visible) => {
      if (visible) {
        // 延迟添加监听，避免立即触发
        setTimeout(() => {
          document.addEventListener('click', handleGlobalClick)
        }, 0)
      } else {
        document.removeEventListener('click', handleGlobalClick)
      }
    }
  )

  onBeforeUnmount(() => {
    // 取消防抖
    debouncedUpdateChart.cancel()
    if (chart.value) {
      chart.value.off('click', handleChartClick)
      chart.value.dispose()
    }
    // 移除全局点击监听
    document.removeEventListener('click', handleGlobalClick)
    nextTick(() => {
      clearTimeout(timer)
      clearTimeout(mainWidthTimer)
    })
  })

  return {
    chart,
    initChart,
    updateChart,
    resizeChart,
    restoreChart,
    downloadChart,
    setDataHeight,
    targetPoints,
    markPointTooltip,
    hideMarkPointTooltip,
  }
}
