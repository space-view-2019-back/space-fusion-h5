<template>
  <div class="chart-content relative">
    <div class="h-full w-full">
      <div class="header absolute left-0 flex w-full justify-between p-[8px]">
        <div class="left">
          <div
            class="grouping-name flex items-center"
            :class="{ 'cursor-move': PQStore.showDataQueryType == 'chart' }"
          >
            <svg-icon
              icon-class="drag-2"
              size="14px"
              :color="themeColors.iconColor"
              v-if="PQStore.showDataQueryType == 'chart'"
            />
            <span class="ml-1">{{ groupName }}</span>
          </div>
        </div>
        <div class="right">
          <div
            class="down-icon flex cursor-pointer justify-center"
            @click="downloadChart"
          >
            <svg-icon
              icon-class="down"
              size="12px"
              :color="themeColors.iconColor"
            />
          </div>
        </div>
      </div>
      <div :id="groupName" class="chart" ref="chartRef"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import { useElementSize } from '@vueuse/core'
import { throttle } from 'lodash-es'
import Sortable from 'sortablejs'

import {
  computed,
  markRaw,
  nextTick,
  onBeforeUnmount,
  onMounted,
  PropType,
  ref,
  watch,
  watchEffect,
} from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'

// import { chartLoading, chartOptions } from '@/config/index'
import { useAppStore, useParamQueryHook, useThemeStore } from '@/store'
import Bus from '@/utils/eventbus'
import { urlDownload } from '@/utils/globalFunction'

const props = defineProps({
  chartId: {
    type: String,
    default: 'chart-1',
  },
  groupName: {
    type: String,
    default: '',
  },
  height: {
    type: Number,
    default: 240,
  },
  // 区间
  interval: {
    type: Array as PropType<number[]>,
    default: () => [],
  },
  // 最大最小值
  notBetween: {
    type: Array as PropType<number[]>,
    default: () => [],
  },
  showType: {
    type: String,
    default: 'chart',
  },
})

const PQStore = useParamQueryHook()
const AppStore = useAppStore()
const themeStore = useThemeStore()

const chartRef = ref()
const { width } = useElementSize(chartRef)

const chart = ref()

// 主题颜色配置
const themeColors = computed(() => {
  const isDark = themeStore.theme === 'dark' // 根据实际的主题枚举值调整

  return {
    // 背景色
    backgroundColor: isDark ? '#1c1e23' : '#ffffff',

    // 文字颜色
    textColor: isDark ? '#ffffff' : '#333333',
    subtextColor: isDark ? '#b8c0cc' : '#666666',
    labelColor: isDark ? '#8E8E8E' : '#666666',
    legendTextColor: isDark ? '#e7eff9' : '#333333',

    // 图标颜色
    iconColor: isDark ? '#e7eff9' : '#666666',

    // 图表线条颜色（保持不变，或者也可以根据主题调整）
    chartColors: [
      '#28aef3',
      '#fcb859',
      '#41c382',
      '#626874',
      '#f56c6c',
      '#7265e6',
    ],

    // 工具提示背景
    tooltipBg: isDark ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.95)',

    // 分组名背景
    groupBg: isDark ? '#3d3c40' : '#f5f5f5',

    // 页面图标颜色
    pageIconColor: isDark ? '#aaaaaa' : '#666666',
    pageIconInactiveColor: isDark ? '#2f4554' : '#cccccc',

    // 选择器背景
    selectorBg: isDark ? '#3d3c40' : '#e6e6e6',

    // 数据缩放
    dataZoomBg: isDark ? '#242424' : '#f0f0f0',
  }
})

watchEffect(() => {
  if (PQStore.showDataQueryType == 'chart') {
    if (chart.value && chart.value) {
      initChart()
    }
  } else {
    chart.value?.clear()
  }
})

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
 * 拖拽排序功能
 * 仅在"全部"分组下，允许用户拖动各个分组的曲线图表进行排序。
 */
const setSortable = () => {
  // 等待 chart-container 渲染完成
  if (!document.querySelector('.chart-content .chart-container')) {
    return setTimeout(() => {
      setSortable()
    }, 100)
  }
  // 初始化 Sortable 实例，绑定到 chart-container
  var sortable = new Sortable(
    document.querySelector('.chart-content .chart-container') as HTMLElement,
    {
      animation: 400, // 拖拽动画时长
      handle: '.grouping-name', // 仅允许通过分组名拖拽
    }
  )
}

watch(
  [
    () => PQStore.contentHeight,
    () => AppStore.containerSize.width,
    () => props.height,
    () => width.value,
  ],
  () => {
    requestAnimationFrame(chart.value.resize)
  }
)

const init = () => {
  const dom = document.getElementById(props.groupName)
  if (!dom) {
    return setTimeout(() => {
      init()
    }, 100)
  }
  chart.value = markRaw(echarts.init(document.getElementById(props.groupName)))
  initChart()
}

onMounted(() => {
  init()
  Bus.$on('refresh', () => {
    requestAnimationFrame(chart.value.resize)
  })

  // 监听分组参数更新事件，完全刷新图表
  Bus.$on('refreshGroupChart', () => {
    if (chart.value && PQStore.showDataQueryType == 'chart') {
      initChart()
    } else if (chart.value) {
      chart.value.setOption(option.value, { notMerge: true })
    }
  })
})

onBeforeUnmount(() => {
  Bus.$off('refresh')
  Bus.$off('refreshGroupChart')
  // 销毁
  chart.value?.dispose()
})

const scrollDataIndex = ref<number>(0)
const initChart = () => {
  chart.value?.clear()
  setTimeout(() => {
    option.value.legend.scrollDataIndex = scrollDataIndex.value
    // 使用 notMerge: true 确保完全替换配置，删除旧的series
    chart.value.setOption(option.value, { notMerge: true })
    chart.value?.resize()
    setEchartsEvents()
  }, 300)
}

const setEchartsEvents = () => {
  // chart.value.off('legendselectchanged') //解决重复触发
  // chart.value.off('mouseover') //解决重复触发
  // chart.value.on('mouseover', function (param: any) {
  //   // 鼠标移入事件
  //   console.log(param)
  // })
}

watch(
  [() => PQStore.tableData, () => PQStore.chartDataMap],
  () => {
    if (chart.value) {
      console.log(option.value, 'option.value--------1')

      // 使用 notMerge: true 来完全替换配置，确保删除的参数曲线也会被移除
      chart.value.setOption(option.value, { notMerge: true })
      setEchartsEvents()
    }
  },
  { deep: true }
)

/**
 * 下载图片
 */
const downloadChart = () => {
  const src = chart.value.getDataURL({
    pixelRatio: 2,
    backgroundColor: themeColors.value.backgroundColor,
  })
  urlDownload(src, props.groupName)
}

const tableData = computed(() => {
  let baseTableData: any[] = []

  if (PQStore.showDataQueryType == 'chart') {
    baseTableData =
      PQStore.tableData.find((item) => item.value == props.groupName)
        ?.tableData || []
  } else if (PQStore.showDataQueryType == 'interval') {
    baseTableData =
      PQStore.tableData.find((item) => item.value == '全部')?.tableData || []
  }

  // 从 chartDataMap 中获取数据并合并到 tableData 中
  return baseTableData.map((item: any) => {
    const chartData = PQStore.chartDataMap.get(String(item.v))
    return {
      ...item,
      data: chartData || item.data, // 优先使用 chartDataMap 中的数据，fallback 到原有数据
    }
  })
})

/**
 * 计算Y轴范围的函数
 * 解决interval范围区域显示不全的问题
 */
const yAxisMax = ref(0)
const calculateYAxisRange = () => {
  // 如果不是interval模式或者没有interval数据，使用默认值
  if (
    PQStore.showDataQueryType !== 'interval' ||
    (props.interval.length === 0 && props.notBetween.length === 0)
  ) {
    return {
      min: undefined,
      max: undefined,
    }
  }

  let dataMax = -Infinity
  let dataMin = Infinity

  // 获取当前数据的最大最小值
  const currentParam = tableData.value.find(
    (item: any) => item.l == props.groupName
  )

  if (currentParam && currentParam.data && currentParam.data.length > 0) {
    currentParam.data.forEach((item: any) => {
      const value = Array.isArray(item) ? item[1] : item
      if (typeof value === 'number' && !isNaN(value)) {
        dataMax = Math.max(dataMax, value)
        dataMin = Math.min(dataMin, value)
      }
    })
  }

  // 如果没有有效数据，使用interval作为基准
  if (dataMax === -Infinity || dataMin === Infinity) {
    dataMax = Math.max(...props.interval)
    dataMin = Math.min(...props.interval)
  }

  // 获取interval的范围
  const intervalMin = Math.min(...props.interval, ...props.notBetween)
  const intervalMax = Math.max(...props.interval, ...props.notBetween)

  // 计算需要显示的范围
  const displayMin = Math.min(dataMin, intervalMin)
  const displayMax = Math.max(dataMax, intervalMax)

  // 计算最终的最小值和最大值
  let finalMin = displayMin
  let finalMax = displayMax

  // 处理最小值：确保不大于0，如果原始最小值大于0则设为0
  if (finalMin > 0) {
    finalMin = 0
  } else if (finalMin < 0) {
    // 如果最小值为负数，给负数区域也留一点边距（5%）
    finalMin = finalMin * 1.05
  }

  // 处理最大值：在最大值基础上增加10%的边距，使图表更美观
  if (finalMax > 0) {
    finalMax = finalMax * 1.1
  } else {
    // 如果最大值为0或负数，至少显示到0以上一点
    finalMax = Math.max(finalMax * 0.9, 1)
  }

  yAxisMax.value = finalMax

  return {
    min: finalMin,
    max: finalMax,
  }
}

const option = computed(() => {
  const selectedObj: any = {}
  tableData.value.forEach((item: any) => {
    if (item.visible === false) {
      selectedObj[item.l] = false
    } else {
      selectedObj[item.l] = true
    }
  })

  const Base: any = {
    backgroundColor: themeColors.value.backgroundColor,
    title: {
      text: '',
      subtext: '',
      top: '44px',
      left: -2,
      textStyle: {
        color: themeColors.value.textColor,
        fontSize: 12,
      },
      subtextStyle: {
        color: themeColors.value.subtextColor,
        fontSize: 12,
      },
    },
    color: themeColors.value.chartColors,
    legend: {
      top: 10,
      type: 'scroll',
      orient: 'horizontal',
      right: 'center',
      width: '60%',
      icon: 'circle',
      shadowBlur: 0, // 移除阴影效果
      backgroundColor: 'transparent',
      selected: selectedObj,
      scrollDataIndex: 0,
      pageIconColor: themeColors.value.pageIconColor,
      pageIconInactiveColor: themeColors.value.pageIconInactiveColor,
      selector: [
        {
          type: 'all',
          title: '全选',
        },
        {
          type: 'inverse',
          title: '反选',
        },
      ],

      selectorLabel: {
        color: themeColors.value.textColor,
        fontSize: 10,
        padding: [2, 9, 2, 9],
        backgroundColor: themeColors.value.selectorBg,
      },
      itemStyle: {
        shadowBlur: 0,
        shadowOffsetY: 0,
      },
      textStyle: {
        color: themeColors.value.legendTextColor,
      },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: '#6a7985',
        },
      },
      confine: true,
      padding: 0,
      borderColor: 'rgba(000,000,000,0.3)',
      backgroundColor: themeColors.value.tooltipBg,
      formatter: function (params: any) {
        if (props.showType != 'interval') {
          const dataIndex = params[0].dataIndex
          Bus.$emit('changeDataIndex', dataIndex)
        }

        let total = 0
        const tab = params
          .map((i: any) => {
            total += i.data
            return `<div class="flex items-center">
                    <div style="color: ${themeColors.value.textColor}" class="text-right; "> ${i.marker} ${i.seriesName} :</div>
                    <div style="color: ${themeColors.value.textColor}" class="text-right flex-1 min-w-[100px]">${i.data[2]}</div>
                  </div>`
          })
          .toString()
          .replaceAll('>,', '>')

        return `<div style="min-width: 200px; backdrop-filter: blur(10px);padding: 10px; color: ${themeColors.value.textColor}">
        <div class="flex items-center mb-1">
          <div class="">  ${params[0].axisValueLabel} </div>
        </div>

        <div> ${tab} </div>
      </div>`
      },
    },
    xAxis: {
      type: 'time',
      boundaryGap: false,
      axisLine: {
        lineStyle: {
          color: themeColors.value.labelColor,
        },
      },
      axisTick: {
        length: 9,
        alignWithLabel: true,
      },
      axisLabel: {
        show: true,
        fontSize: 12,
        color: themeColors.value.labelColor,
      },
    },
    yAxis: {
      type: 'value',
      boundaryGap: false,
      splitLine: {
        show: true,
        lineStyle: {
          color: themeStore.theme == 'dark' ? '#202d40' : '#202d40',
          type: 'dashed',
        },
      },
      axisLine: {
        lineStyle: {
          color: themeColors.value.labelColor,
        },
      },
      axisLabel: {
        color: themeColors.value.labelColor,
      },
    },
    grid: {
      top: '20%',
      left: '12px',
      right: '2%',
      bottom: 40,
      containLabel: true,
    },
    dataZoom: [
      {
        type: 'slider',
        xAxisIndex: 0,
        height: 20,
        bottom: 20,
        end: 100,
        borderColor: 'transparent',
        backgroundColor: themeColors.value.dataZoomBg,
        brushSelect: false,
        showDataShadow: false,
      },
      {
        type: 'inside',
        xAxisIndex: 0,
        height: 20,
        bottom: 20,
      },
    ],
    series: [],
  }

  if (PQStore.showDataQueryType == 'interval') {
    const yAxisRange = getSeriesInterval(Base)
    if (yAxisRange) {
      Base.yAxis.min = yAxisRange.min
      Base.yAxis.max = yAxisRange.max
    }
  }
  if (PQStore.showDataQueryType == 'chart') {
    getSeries()
  }

  Base.series = seriesData.value

  return Base
})

watch([() => props.groupName], () => {
  getSeries()
  initChart()
})

const seriesData = ref()
const getSeries = () => {
  // 当前分组的数据
  seriesData.value = tableData.value.map((item: any) => {
    let color = ''

    if (item.color) {
      color = item.color
    }
    return {
      name: item.l,
      type: 'line',
      // @ts-ignore
      symbol: 'none',
      showSymbol: false,
      data: item.data?.paramDataList || [],
      itemStyle: {
        color: color, //改变折线点的颜色
        lineStyle: {
          color: color, //改变折线颜色
        },
      },
    }
  })
}

const getSeriesInterval = (option: any) => {
  const currentParam = tableData.value.find(
    (item: any) => item.l == props.groupName
  )
  currentParam.value = currentParam

  if (currentParam) {
    seriesData.value = [
      {
        name: currentParam.l,
        type: 'line',
        // @ts-ignore
        symbol: 'none',
        progressive: 2000, // 分批渲染
        showSymbol: false,
        large: true, // 启用大数据优
        data: currentParam.data?.paramDataList || [],
        // 移除或注释掉固定的 itemStyle 配置，让 visualMap 控制颜色
        itemStyle:
          PQStore.showDataQueryType == 'interval'
            ? {
                color: currentParam.color,
                lineStyle: {
                  color: currentParam.color,
                },
              }
            : {},
      },
    ]

    if (props.interval.length > 0) {
      seriesData.value.push({
        name: '',
        type: 'line',
        data: [],
        markArea: {
          silent: true,
          itemStyle: {
            color: 'rgba(64, 158, 255, 0.2)',
            borderWidth: 0,
          },
          data: [
            [
              {
                name: '',
                yAxis: props.interval[0],
              },
              {
                yAxis: props.interval[1],
              },
            ],
          ],
        },
        markLine: {
          silent: false, // 允许交互
          data: [
            {
              name: '最小值线',
              yAxis: props.interval[0],
              lineStyle: {
                color: '#f56c6c',
                width: 2,
                type: 'dashed',
              },
              label: {
                show: true,
                position: 'insideEndTop',
                formatter: `最小值: ${props.interval[0]}`,
                color: themeStore.theme == 'dark' ? '#f56c6c' : '#202d40',
                fontSize: 12,
                backgroundColor: 'rgba(245, 108, 108, 0.1)',
                padding: [4, 8],
                borderRadius: 4,
              },
            },
            {
              name: '最大值线',
              yAxis: props.interval[1],
              lineStyle: {
                color: '#67c23a',
                width: 2,
                type: 'dashed',
              },
              label: {
                show: true,
                position: 'insideEndTop',
                formatter: `最大值: ${props.interval[1]}`,
                color: themeStore.theme == 'dark' ? '#67c23a' : '#202d40',
                fontSize: 12,
                backgroundColor: 'rgba(103, 194, 58, 0.1)',
                padding: [4, 8],
                borderRadius: 4,
              },
            },
          ],
        },
        tooltip: {
          show: false,
        },
      })

      console.log(currentParam.value, '-----currentParam.value')

      option.visualMap = {
        show: false, // 隐藏范围按钮
        seriesIndex: 0, // 指定作用于第一个系列（主要的折线图）
        dimension: 1, // 指定映射 y 轴数据（通常数据格式为 [x, y]，所以 y 是维度 1）
        pieces: [
          { lte: Number(props.interval[0]), color: '#b40001' },
          {
            gt: Number(props.interval[0]),
            lte: Number(props.interval[1]),
            color: currentParam.value.color,
          },
          { gt: Number(props.interval[1]), color: '#b40001' },
        ],
      }
    }

    if (props.notBetween.length > 0) {
      seriesData.value.push({
        name: '',
        type: 'line',
        data: [],
        markArea: {
          silent: true,
          itemStyle: {
            color: 'rgba(255, 77, 79, 0.15)',
            borderColor: 'rgba(255, 77, 79, 0.3)',
            borderWidth: 1,
            borderType: 'dashed',
          },
          label: {
            show: true,
            position: 'top',
            fontSize: 12,
            color: '#ff4d4f',
            fontWeight: 'bold',
          },
          data: [
            [
              {
                name: '',
                yAxis: 0,
              },
              {
                yAxis: Number(props.notBetween[0]),
              },
            ],
            [
              {
                name: '',
                yAxis: Number(props.notBetween[1]),
              },
              {
                yAxis: yAxisMax.value,
              },
            ],
          ],
        },
        tooltip: {
          show: false,
        },
      })
    }
  }

  if (currentParam.data?.minViewValue && currentParam.data?.maxViewValue) {
    return {
      min: currentParam.data.minViewValue,
      max: currentParam.data.maxViewValue,
    }
  }
}
</script>

<style scoped lang="scss">
.chart-content {
  width: 100%;
  height: 100%;
  padding: 8px;
  background-color: var(--fill-base);
  border: 1px solid var(--border-dark) !important;
  border-radius: 12px;

  .chart {
    width: 100%;
    height: 100%;
  }

  .header {
    z-index: 10;
    padding-top: 10px;
    pointer-events: none;

    .grouping-name {
      height: 26px;
      padding: 2px 8px;
      font-size: var(--text-10);
      line-height: 20px;
      pointer-events: auto;
      user-select: none;
      background-color: v-bind('themeColors.groupBg');
      border-radius: 24px;
      color: v-bind('themeColors.textColor');
    }

    .down-icon {
      width: 32px;
      height: 20px;
      padding-top: 3px;
      pointer-events: auto;
      cursor: pointer;
      background-color: v-bind('themeColors.groupBg');
      border-radius: 24px;
    }
  }
}
</style>
