<template>
  <div class="chart-content relative">
    <div class="h-full w-full overflow-hidden">
      <div class="header absolute left-0 flex w-full justify-between p-[8px]">
        <div class="left">
          <div class="grouping-name flex items-center">
            <svg-icon icon-class="drag-2" size="14px" color="#e7eff9" />
            <span class="ml-1">{{ groupName }}</span>
          </div>
        </div>
        <div class="right">
          <div
            class="down-icon flex cursor-pointer justify-center"
            @click="downloadChart"
          >
            <svg-icon icon-class="down" size="12px" color="#e7eff9" />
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
  onBeforeUnmount,
  onMounted,
  PropType,
  ref,
  watch,
  watchEffect,
} from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'

// import { chartLoading, chartOptions } from '@/config/index'
import { useAppStore } from '@/store/modules/app'
import { useDataQueryStore } from '@/store/modules/dataQuery'
import { useParamQueryHook } from '@/store/modules/paramQuery'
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
  // 最大最小值
  interval: {
    type: Array as PropType<number[]>,
    default: () => [],
  },
})

const PQStore = useParamQueryHook()
const AppStore = useAppStore()

const chartRef = ref()
const { width } = useElementSize(chartRef)

const chart = ref()
watchEffect(() => {
  if (PQStore.showDataQueryType == 'chart') {
    if (chart.value && chart.value) {
      initChart()
    }
  } else {
    chart.value?.clear()
  }
})

/**
 * 拖拽排序功能
 * 仅在“全部”分组下，允许用户拖动各个分组的曲线图表进行排序。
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
})

onBeforeUnmount(() => {
  Bus.$off('refresh')
  // 销毁
  chart.value?.dispose()
})

const scrollDataIndex = ref<number>(0)
const initChart = () => {
  console.log('initChart', PQStore.tableData)

  chart.value?.clear()
  setTimeout(() => {
    option.value.legend.scrollDataIndex = scrollDataIndex.value
    chart.value.setOption(option.value)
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
  [() => PQStore.tableData],
  () => {
    console.log('watch', PQStore.tableData)
    if (chart.value) {
      chart.value.setOption(option.value)
      setEchartsEvents()
    }
  },
  { deep: true }
)

onMounted(() => {
  Bus.$on('refresh', () => {
    chart.value.setOption(option.value)
  })
})

/**
 * 下载图片
 */
const downloadChart = () => {
  const src = chart.value.getDataURL({
    pixelRatio: 2,
    backgroundColor: '#1c1e23',
  })
  urlDownload(src, props.groupName)
}

const tableData = computed(() => {
  if (PQStore.showDataQueryType == 'chart') {
    return (
      PQStore.tableData.find((item) => item.value == props.groupName)
        ?.tableData || []
    )
  }

  if (PQStore.showDataQueryType == 'interval') {
    return (
      PQStore.tableData.find((item) => item.value == '全部')?.tableData || []
    )
  }

  return []
})

const option = computed(() => {
  const selectedObj: any = {}
  tableData.value.forEach((item: any) => {
    if (item.visible === false) {
      selectedObj[item.l] = false
    } else {
      selectedObj[item.l] = true
    }
  })

  const Base = {
    backgroundColor: '#1c1e23',
    title: {
      text: '',
      subtext: '',
      top: '44px',
      left: -2,
      textStyle: {
        color: '#ffffff',
        fontSize: 12,
      },
      subtextStyle: {
        color: '#b8c0cc',
        fontSize: 12,
      },
    },
    color: ['#28aef3', '#fcb859', '#41c382', '#626874', '#f56c6c', '#7265e6'],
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
      pageIconColor: '#aaaaaa',
      pageIconInactiveColor: '#2f4554',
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
        color: '#fff',
        fontSize: 10,
        padding: [2, 9, 2, 9],
        backgroundColor: '#3d3c40',
      },
      itemStyle: {
        shadowBlur: 0,
        shadowOffsetY: 0,
      },
      textStyle: {
        color: '#e7eff9',
      },
    },
    tooltip: {
      trigger: 'axis',
      confine: true,
      padding: 0,
      borderColor: 'rgba(000,000,000,0.3)',
      backgroundColor: 'rgba(000,000,000,0.3)',
      formatter: function (params: any) {
        const dataIndex = params[0].dataIndex
        PQStore.setDataIndex(dataIndex)

        let total = 0
        const tab = params
          .map((i: any) => {
            total += i.data
            return `<div class="flex items-center"> 
                    <div style="color: #e7eff9" class="text-right; "> ${i.marker} ${i.seriesName} :</div>
                    <div style="color: #e7eff9" class="text-right flex-1 min-w-[100px]">${i.data[2]}</div>
                  </div>`
          })
          .toString()
          .replaceAll('>,', '>')

        return `<div style="min-width: 200px; backdrop-filter: blur(10px);padding: 10px" class="text-white"> 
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
        show: false,
        lineStyle: {
          color: '#e7eff9',
        },
      },
      axisTick: {
        show: false,
        length: 9,
        alignWithLabel: true,
      },
      axisLabel: {
        show: true,
        fontSize: 12,
        color: '#8E8E8E',
      },
    },
    yAxis: {
      type: 'value',
      boundaryGap: false,
      splitLine: {
        show: false,
      },
      axisLine: {
        show: false,
        lineStyle: {
          color: '#e7eff9',
        },
      },
      axisLabel: {
        color: '#8E8E8E',
      },
    },
    grid: {
      top: '60px',
      left: '1%',
      right: '2%',
      bottom: '1%',
      containLabel: true,
    },
    series: [],
  }

  if (PQStore.showDataQueryType == 'interval') {
    getSeriesInterval()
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
  console.log(props.groupName, tableData.value, '-----------------')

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
      data: item.data,
      itemStyle: {
        color: color, //改变折线点的颜色
        lineStyle: {
          color: color, //改变折线颜色
        },
      },
    }
  })
}

const getSeriesInterval = () => {
  const currentParam = tableData.value.find(
    (item: any) => item.l == props.groupName
  )
  if (currentParam) {
    seriesData.value = [
      {
        name: currentParam.l,
        type: 'line',
        // @ts-ignore
        symbol: 'none',
        showSymbol: false,
        data: currentParam.data,
        itemStyle: {
          color: currentParam.color, //改变折线点的颜色
          lineStyle: {
            color: currentParam.color, //改变折线颜色
          },
        },
      },
    ]

    if (props.interval.length > 0) {
      seriesData.value.push({
        name: '范围区域',
        type: 'line',
        data: [],
        markArea: {
          silent: true,
          itemStyle: {
            color: 'rgba(64, 158, 255, 0.1)',
            borderWidth: 0,
          },
          data: [
            [
              {
                name: '正常范围',
                yAxis: props.interval[0],
              },
              {
                yAxis: props.interval[1],
              },
            ],
          ],
        },
        tooltip: {
          show: false,
        },
      })
    }

    console.log(seriesData.value, 'seriesData.value')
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
      cursor: move;
      user-select: none;
      background-color: #3d3c40;
      border-radius: 24px;
    }

    .down-icon {
      width: 32px;
      height: 20px;
      padding-top: 3px;
      pointer-events: auto;
      cursor: pointer;
      background-color: #3d3c40;
      border-radius: 24px;
    }
  }
}
</style>
