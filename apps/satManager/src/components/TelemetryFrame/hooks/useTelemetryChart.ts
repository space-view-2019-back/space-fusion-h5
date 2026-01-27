import * as echarts from 'echarts'
import { useAppStore, useThemeStore } from '@common/store'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'

import { markRaw, nextTick, onBeforeUnmount, ref, type Ref, watch } from 'vue'

import { urlDownload } from '@/utils/globalFunction'

const app = useAppStore()
const theme = useThemeStore()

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
  21: {
    label: '令', // 等待
    color: '#fff066',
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
  61: {
    label: '后',
    color: '#e0727a',
  },
}

export const useTelemetryChart = (
  props: any,
  themeColors: Ref<any>,
  telemetryFrameRef: Ref<HTMLElement | undefined>
) => {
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
            <div> <span style="display:inline-block;margin-right:4px;border-radius:2px;width:10px;height:10px;background-color:${mapColor[item?.seriesName]};"></span>  ${item?.seriesName} </div>
        </div>`
        },
      },
      backgroundColor: themeColors.value.backgroundColor,
      grid: {
        top: '30%',
        left: '0%',
        right: '1%',
        bottom: '20%',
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
          large: true,
          progressive: 2000, // 每批渲染2000个数据点
          progressiveThreshold: 5000, // 超过5000个点时启用渐进式渲染
          itemStyle: {
            borderRadius: borderRadius,
            borderColor: 'transparent',
            borderWidth: 1,
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: themeColors.value.normalFrameColor },
              { offset: 1, color: themeColors.value.normalFrameColor },
            ]),
          },
          data: props.data.chartData.rightList.map((i: any) =>
            i ? barWidth : 0
          ),
          markPoint: {
            symbolSize: 1,
            data: props.data.chartData.tags
              ?.map((i: any) => {
                return i.types
                  .map((v: any, index: number) => {
                    if (
                      !TagsTypeMap[v as unknown as keyof typeof TagsTypeMap]
                    ) {
                      return
                    }
                    return {
                      coord: [i.idx, (3 - index) * 20 + 10],
                      value:
                        TagsTypeMap[v as unknown as keyof typeof TagsTypeMap]
                          .label,
                      itemStyle: { color: 'transparent' },
                      label: {
                        fontSize: 10,
                        offset: [0, -20],
                        padding: 2,
                        color: theme.theme === 'dark' ? '#efefef' : '#333333',
                        backgroundColor:
                          TagsTypeMap[v as unknown as keyof typeof TagsTypeMap]
                            .color,
                      },
                    }
                  })
                  .filter((i: any) => i)
              })
              .flat(),
          },
        },
        {
          name: '异常帧',
          type: 'bar',
          stack: 'total',
          large: true,
          progressive: 2000, // 每批渲染2000个数据点
          progressiveThreshold: 5000, // 超过5000个点时启用渐进式渲染
          itemStyle: {
            borderRadius: borderRadius,
            borderColor: 'transparent',
            borderWidth: 1,
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: themeColors.value.abnormalFrameColor },
              { offset: 1, color: themeColors.value.abnormalFrameColor },
            ]),
          },
          data: props.data.chartData.emptyList.map((i: any) =>
            i ? barWidth : 0
          ),
        },
      ],
    }

    const multiFrameData = getMultiFrameData(props.data.chartData.tags)
    options.series.push(...multiFrameData)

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

  const getMultiFrameData = (tags: { idx: number; types: number[] }[]) => {
    // 获取包含0的节点
    const zeroNodes = tags.filter((tag) => tag.types.includes(0))
    if (!zeroNodes.length) {
      return []
    }

    //  获取tags中 types中包含0数量最多的节点
    const maxTypes = zeroNodes.reduce((max, tag) => {
      return Math.max(max, tag.types.filter((v: number) => v === 0).length)
    }, 0)

    if (!maxTypes) {
      return []
    }

    // 将types中不为0的去掉
    const nodes = zeroNodes.map((tag) => {
      return {
        idx: tag.idx,
        types: tag.types.filter((v: number) => v == 0),
      }
    })

    // 创建一个多针数据长度数组

    const nodeArr = []
    for (let i = 0; i < maxTypes; i++) {
      // 计算当前这一帧需要覆盖到的最大下标
      const maxIdx = Math.max(...nodes.map((n) => n.idx))
      const len = Math.max(
        maxIdx + 1,
        props.data.chartData?.rightList?.length || 0
      )

      // 默认全部填充为 0，避免稀疏数组产生空属性
      const multiFrameData: number[] = Array.from({ length: len }, () => 0)

      nodes.forEach((node) => {
        multiFrameData[node.idx] = node.types[i] === 0 ? barWidth : 0
      })

      nodeArr.push({
        name: `多帧${i + 1}`,
        type: 'bar',
        stack: 'total',
        large: true,
        progressive: 2000, // 每批渲染2000个数据点
        progressiveThreshold: 5000, // 超过5000个点时启用渐进式渲染
        itemStyle: {
          borderRadius: borderRadius,
          borderColor: 'transparent',
          borderWidth: 1,
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: themeColors.value.normalFrameColor },
            { offset: 1, color: themeColors.value.normalFrameColor },
          ]),
        },
        data: multiFrameData,
      })
    }
    return nodeArr
  }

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
              coord: [i.idx, (3 - index) * 20 + 10],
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
    if (!props.data?.chartData) return

    const chartData = props.data.chartData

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
      cachedRightList = chartData.rightList.map((i: any) => (i ? barWidth : 0))
    }
    if (!cachedEmptyList || cachedDataRef?.emptyList !== chartData.emptyList) {
      cachedEmptyList = chartData.emptyList.map((i: any) => (i ? barWidth : 0))
    }

    // 更新数据（使用缓存结果）
    options.xAxis[0].data = chartData.timeList
    options.series[0].data = cachedRightList
    options.series[1].data = cachedEmptyList

    if (!options.series[0].markPoint) {
      options.series[0].markPoint = {
        symbolSize: 1,
        data: [],
      }
    }

    // 处理 tags 数据（带缓存）
    options.series[0].markPoint.data = processTagsData(
      chartData.tags || [],
      chartData
    )

    // 更新多帧数据
    // 去除索引1后面的多帧数据
    options.series.splice(2, options.series.length - 1)
    const multiFrameData = getMultiFrameData(chartData.tags)
    options.series.push(...multiFrameData)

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
    [() => width.value, () => height.value, () => themeColors.value],
    () => {
      restoreChart()
    }
  )

  onBeforeUnmount(() => {
    // 取消防抖
    debouncedUpdateChart.cancel()
    if (chart.value) {
      chart.value.dispose()
    }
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
  }
}
