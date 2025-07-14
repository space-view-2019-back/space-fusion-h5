<template>
  <div
    class="chart-grouping rounded-xl"
    :style="{ height: height + 33 + 'px' }"
  >
    <Tabs
      :value="currentTab"
      @update:value="updateValue"
      scrollable
      v-if="curveGroupTab && curveGroupTab.length"
    >
      <TabList>
        <Tab :value="item.v" v-for="item in curveGroupTab" :key="item.v">
          <span class="font-normal text-white">
            {{ item.l || item.paraName }}
          </span>
          <span
            class="clear ml-2 cursor-pointer text-white"
            @click.stop="removeCurve(item)"
          >
            ×
          </span>
        </Tab>
      </TabList>
      <TabPanels class="rounded-b-xl">
        <div
          class="chart-list overflow-auto"
          id="chart-list"
          :style="{ height: height + 'px' }"
        >
          <div
            v-for="param in curveGroup"
            :key="param.id"
            class="base-border chart-item relative rounded-xl"
            @mousemove="mousemove(param)"
          >
            <div class="tool flex items-center select-none">
              <span class="drag flex items-center justify-center py-[2px]">
                <svg-icon
                  class="top-1"
                  icon-class="drag-2"
                  size="11px"
                  color="#8e8e8e"
                />
              </span>
              <span
                @click="downloadChart(param)"
                class="flex items-center justify-center py-[2px]"
              >
                <svg-icon
                  class="top-1 scale-75"
                  icon-class="down"
                  size="11px"
                  color="#8e8e8e"
                />
              </span>
              <span
                class="flex items-center justify-center py-[2px]"
                @click="removeChart(param)"
              >
                <svg-icon
                  class="top-1 scale-[1.3]"
                  icon-class="cancel"
                  size="11px"
                  color="#8e8e8e"
                />
              </span>
            </div>
            <div :id="param.id" style="height: 224px" class="chart"></div>
          </div>
        </div>
      </TabPanels>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import { Tab, TabList, TabPanels, Tabs } from 'primevue'

import {
  computed,
  markRaw,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'

import { queryHistoryTelemetryApi } from '@/api/sat-telemetry/TelemetryFrameModel'
import { useAppStore } from '@/store/modules/app'
import { useRealTimeTelemetryStore } from '@/store/modules/realTimeTelemetry'
import { format, plusDay } from '@/utils/dateUtils'
import { duration } from '@/utils/dateUtils'
import EventBus from '@/utils/eventbus'
import { urlDownload } from '@/utils/globalFunction'

import { useChartGrouping, useSortable } from '../hooks/chartGrouping'

type PropsType = {
  tableHeight: number
}
const props = withDefaults(defineProps<PropsType>(), {
  tableHeight: 0,
})

const Emits = defineEmits(['curveGroupLength'])

const RTTStore = useRealTimeTelemetryStore()
const app = useAppStore()

const { removeCurve, currentTab, updateValue, curveGroupTab, curveGroup } =
  useChartGrouping()
/**
 * 拖拽
 */
const { setSortable } = useSortable()

const height = computed(() => {
  return app.containerSize.height - 33
})

/**
 * 关闭图表
 */
const removeChart = (param: any) => {
  RTTStore.removeChart(currentTab.value, param.v)
}

/**
 * 重绘
 */
let timer = 0
const changeChartList = (type: string) => {
  disposeChart()
  clearTimeout(timer)
  timer = setTimeout(() => {
    if (Array.isArray(curveGroup.value)) {
      curveGroup.value.forEach((i) => {
        // @ts-ignore
        if (!chartsMap.value[i]) {
          initChart(i)
        }
      })
      getChartDataMap()
      autoUpdate()
    }
  }, 300)
}

const lastTelemetryPlanId = computed(() => {
  return RTTStore.lastTelemetryPlan?.id
})

watch([() => lastTelemetryPlanId.value], () => {
  changeChartList('lastTelemetryPlanId.value')
})

const getChartDataMap = async () => {
  if (Array.isArray(curveGroup.value)) {
    const date = plusDay(Date.now(), -3)
    const start = format(date, 'yyyy-MM-dd HH:mm:ss')
    const end = format(new Date(), 'yyyy-MM-dd HH:mm:ss')
    const ids = curveGroup.value.map((i) => i.v)
    const domIds = curveGroup.value.map((i) => i.id)
    if (!ids.length) {
      return
    }
    try {
      const res = await queryHistoryTelemetryApi({
        satelliteId: app.satellite?.id || '',
        paramIds: ids,
        paramTypes: [1, 2],
        timeType: 2,
        searchTimeRange: [start, end],
      })
      if (res.status) {
        Object.keys(res.info).map((i, index) => {
          // @ts-ignore
          tableData.value[domIds[index]] = res.info[i]
        })
        curveGroup.value.forEach((i) => {
          appendDataToChart(i.id)
        })
      }
    } catch (error) {
      console.log(error)
    }
  }
}

watch([() => currentTab.value], () => {
  changeChartList('currentTab.value')
  setSortable()
})

const currentChart = ref()
const mousemove = (data: any) => {
  currentChart.value = data
}

// 加载图表
const tableData = ref<any>({})
const chartsMap = ref<any>({})
const initChart = async (param: any) => {
  nextTick(() => {
    const title = param.paraName || param.l
    const domId = param.id
    const dom = document.getElementById(domId) as HTMLElement

    if (dom) {
      const base = title.length < 15 ? 2 : 1.5
      chartsMap.value[domId] = markRaw(echarts.init(dom))
      const option = {
        backgroundColor: '#1c1e23',
        color: [
          '#fac858',
          '#91cc75',
          '#5470c6',
          '#ee6666',
          '#73c0de',
          '#3ba272',
          '#fc8452',
          '#9a60b4',
          '#ea7ccc',
        ],
        legend: {
          left: '12',
          top: '5%',
          itemWidth: 6,
          itemHeight: 6,
          backgroundColor: '#a9dfd8',
          padding: [3, title.length * base, 2, 10],
          borderRadius: 4,
          textStyle: {
            lineHeight: 10,
            fontSize: 10,
          },
          data: [
            {
              name: title,
              icon: 'circle',
              textStyle: {
                fontSize: 10,
                color: '#47464b',
              },
              itemStyle: {
                color: '#fcb859',
              },
            },
          ],
        },
        tooltip: {
          trigger: 'axis',
          borderColor: '#565656',
          backgroundColor: '#1f1f2175',
          confine: true,
          padding: 0,
          top: 10,
          enterable: true,
          appendTo: 'html',
          borderRadius: 12,
          position: function (
            pos: any,
            params: any,
            el: any,
            elRect: any,
            size: any
          ) {
            var obj = { top: 10 }
            // @ts-ignore
            obj[['left', 'right'][+(pos[0] < size.viewSize[0] / 2)]] = 30
            return obj
          },
          axisPointer: {
            type: 'line',
            lineStyle: {
              color: '#565656',
            },
          },
          textStyle: {
            color: '#fff',
          },
          formatter: (param: any[]) => {
            const data = param[0]
            const font8 = 'font-size: 8px;'
            const font10 = 'font-size: var(--text-10);'
            const color = 'color: #8e8e8e;'
            const tag = `background: #303737; border: 1px solid #799a96; border-radius: 4px; height: 22px;`
            const text = '1111111111'
            // <div class="mt-3 font-bold" style="${font10}${color}"> 遥测参数 </div>

            const paramHtml = `
                              <div class="flex w-full" style="${font10}; ">
                             <span class="text-[#8e8e8e]"> 星上时间：</span> ${data.axisValueLabel} </div>

                              <div class="flex pt-3 pb-2 justify-between w-full " >  
                                <div class="flex-1 flex items-center text-[10px] text-[#8e8e8e]">${data.marker} ${data.seriesName}</div>
                                <div class="flex-1  text-[10px] text-center" style="">${data.value[1]}</div>
                              </div>

                              `
            // style="border-bottom: 1px solid #fff"
            // const logHtml = ''
            const logHtml = `
                            <div>
                              <div style="${font10} ${color}" class="mt-3 font-bold">指令上注日志</div>
                              <div class="flex items-center mt-3 pb-[8px]" style="border-bottom: 1px dashed #565656">
                                <div style="${tag}" class="flex items-center justify-center px-[6px]">
                                  <span style="${font10}">AIS指令上注信息</span>
                                  <img class="w-[15px] h-[15px] ml-[4px] cursor-pointer"  onclick="copyToClipboard(${text})"  src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTEiIGhlaWdodD0iMTEiIHZpZXdCb3g9IjAgMCAxMSAxMSIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTUuMTkzMDggMTAuNjk0OEM4LjA0MDc0IDEwLjY5NDggMTAuMzkxMiA4LjM0NDMxIDEwLjM5MTIgNS41MDE2N0MxMC4zOTEyIDIuNjU5MDQgOC4wMzU3MiAwLjMwODU5NCA1LjE4ODA2IDAuMzA4NTk0QzIuMzQ1NDIgMC4zMDg1OTQgMCAyLjY1OTA0IDAgNS41MDE2N0MwIDguMzQ0MzEgMi4zNTA0NSAxMC42OTQ4IDUuMTkzMDggMTAuNjk0OFpNMy4wMzM0OCA0Ljc4ODVWNi44MTc1MkgyLjkzMzA0QzIuNDY1OTYgNi44MTc1MiAyLjIxOTg3IDYuNTc2NDUgMi4yMTk4NyA2LjA5OTMzVjMuNzQ4ODhDMi4yMTk4NyAzLjI3MTc2IDIuNDY1OTYgMy4wMzA2OSAyLjk0MzA4IDMuMDMwNjlINi4yOTc5OUM2Ljc3NTExIDMuMDMwNjkgNy4wMjEyMSAzLjI3MTc2IDcuMDIxMjEgMy43MzM4MlYzLjc4NDA0SDQuMDQyOTdDMy4zODUwNCAzLjc4NDA0IDMuMDMzNDggNC4xMzA1OCAzLjAzMzQ4IDQuNzg4NVpNNC4wNzgxMiA3LjkwNzM3QzMuNTk1OTggNy45MDczNyAzLjM1NDkxIDcuNjcxMzIgMy4zNTQ5MSA3LjE4OTE3VjQuODE4NjRDMy4zNTQ5MSA0LjM1MTU2IDMuNTk1OTggNC4xMDU0NyA0LjA3ODEyIDQuMTA1NDdINy40MzMwNEM3LjkxMDE2IDQuMTA1NDcgOC4xNTYyNSA0LjM1MTU2IDguMTU2MjUgNC44MTg2NFY3LjE4OTE3QzguMTU2MjUgNy42NzEzMiA3LjkxMDE2IDcuOTA3MzcgNy40MzMwNCA3LjkwNzM3SDQuMDc4MTJaIiBmaWxsPSIjRERERUU0Ii8+Cjwvc3ZnPg==" alt="Icon">
                                </div>
                                <div class="flex-1 pl-[10px] text-[10px]">
                                  指令上注成功
                                </div>
                              </div>
                            </div>
                          `
            const logInfo = [
              '前判中....',
              '判断完成.....',
              '待发送至[七台]',
              '发送至七台成功',
              '后判中....',
            ]
              .map((i) => `<div class=" text-[10px]"> ${i} </div>`)
              .toString()
              .replaceAll(',', '')

            // const footer = ''
            const footer = `
                          <div class="flex mt-[4px]">
                            <div class="">
                                <div style="${tag}" class=" flex items-center justify-center px-[6px]">
                                  <span style="${font10}">下传程控指令上注信息</span>
                                  <img  class="w-[15px] h-[15px] ml-[4px] cursor-pointer" onclick="copyToClipboard(${text})" src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTEiIGhlaWdodD0iMTEiIHZpZXdCb3g9IjAgMCAxMSAxMSIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTUuMTkzMDggMTAuNjk0OEM4LjA0MDc0IDEwLjY5NDggMTAuMzkxMiA4LjM0NDMxIDEwLjM5MTIgNS41MDE2N0MxMC4zOTEyIDIuNjU5MDQgOC4wMzU3MiAwLjMwODU5NCA1LjE4ODA2IDAuMzA4NTk0QzIuMzQ1NDIgMC4zMDg1OTQgMCAyLjY1OTA0IDAgNS41MDE2N0MwIDguMzQ0MzEgMi4zNTA0NSAxMC42OTQ4IDUuMTkzMDggMTAuNjk0OFpNMy4wMzM0OCA0Ljc4ODVWNi44MTc1MkgyLjkzMzA0QzIuNDY1OTYgNi44MTc1MiAyLjIxOTg3IDYuNTc2NDUgMi4yMTk4NyA2LjA5OTMzVjMuNzQ4ODhDMi4yMTk4NyAzLjI3MTc2IDIuNDY1OTYgMy4wMzA2OSAyLjk0MzA4IDMuMDMwNjlINi4yOTc5OUM2Ljc3NTExIDMuMDMwNjkgNy4wMjEyMSAzLjI3MTc2IDcuMDIxMjEgMy43MzM4MlYzLjc4NDA0SDQuMDQyOTdDMy4zODUwNCAzLjc4NDA0IDMuMDMzNDggNC4xMzA1OCAzLjAzMzQ4IDQuNzg4NVpNNC4wNzgxMiA3LjkwNzM3QzMuNTk1OTggNy45MDczNyAzLjM1NDkxIDcuNjcxMzIgMy4zNTQ5MSA3LjE4OTE3VjQuODE4NjRDMy4zNTQ5MSA0LjM1MTU2IDMuNTk1OTggNC4xMDU0NyA0LjA3ODEyIDQuMTA1NDdINy40MzMwNEM3LjkxMDE2IDQuMTA1NDcgOC4xNTYyNSA0LjM1MTU2IDguMTU2MjUgNC44MTg2NFY3LjE4OTE3QzguMTU2MjUgNy42NzEzMiA3LjkxMDE2IDcuOTA3MzcgNy40MzMwNCA3LjkwNzM3SDQuMDc4MTJaIiBmaWxsPSIjRERERUU0Ii8+Cjwvc3ZnPg==" alt="Icon">
                                </div>
                            </div>
                            <div class="pl-[10px] flex-1">
                              ${logInfo}
                            </div>
                          </div>
                        `

            // 生成tooltip内容，包括复制图标和滚动区域 onclick="copyToClipboard(${param.value})"

            return `
                <div style="backdrop-filter: blur(10px);border-radius: 12px; overflow-handle" class="p-[10px] min-w-[270px] h-[80px]  overflow-auto">
                  ${paramHtml}
                </div>
              `
          },
        },
        xAxis: {
          type: 'time',
          minorSplitLine: {
            show: false,
          },
          splitLine: {
            show: false,
          },
          axisTick: {
            show: false,
          },
        },
        yAxis: {
          type: 'value',
          splitLine: {
            show: false,
          },
          axisTick: {
            show: false,
          },
        },
        grid: {
          top: '20%',
          left: '12px',
          right: '2%',
          // bottom: '15%',
          bottom: '20%',
          containLabel: true,
        },
        series: [
          {
            name: title,
            data: [],
            // markLine: {
            //   data: [
            //     {
            //       name: 'Y 轴值为 100 的水平线',
            //       yAxis: 50,
            //     },
            //     {
            //       name: 'Y 轴值为 100 的水平线',
            //       yAxis: 150,
            //       lineStyle: {
            //         color: 'red',
            //       },
            //     },
            //   ],
            // },
            type: 'line',
            showSymbol: false,
            lineStyle: {
              width: 2,
              color: '#a9dfd8',
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                {
                  offset: 0,
                  color: '#9cccc6 ',
                },
                {
                  offset: 1,
                  color: '#1c1e23',
                },
              ]),
            },
          },
        ],
        dataZoom: [
          {
            type: 'slider',
            xAxisIndex: 0,
            height: 20,
            bottom: '5%',
            end: 100, // 数据窗口范围的结束百分比
            // zoomLock: true,
            // 样式相关的属性
            // fillerColor: '#e7efff', // 选中区域的填充颜色
            borderColor: 'transparent',
            backgroundColor: '#242424', // 深色背景

            brushSelect: false,
            // showDetail: false, // 隐藏数值显示
            showDataShadow: false, // 隐藏数据阴影
          },
          {
            type: 'inside',
            xAxisIndex: 0,
            height: 20,
            bottom: '5%',
          },
        ],
      }
      chartsMap.value[domId].setOption(option)
      chartsMap.value[domId].on('click', function (param: any) {
        var mousePosition = {
          x: param.event.offsetX,
          y: param.event.offsetY,
        }
        const options = chartsMap.value[domId].getOption()
        options.tooltip[0].position = function () {
          return [mousePosition.x, '10'] // 将 tooltip 固定在顶部
        }
        chartsMap.value[domId].setOption(options)
        // 监听hideTip事件
        chartsMap.value[domId].on('hideTip', function () {
          const options = chartsMap.value[domId].getOption()
          options.tooltip[0].position = function (
            pos: any,
            params: any,
            el: any,
            elRect: any,
            size: any
          ) {
            var obj = { top: 10 }
            // @ts-ignore
            obj[['left', 'right'][+(pos[0] < size.viewSize[0] / 2)]] = 30
            return obj
          }
          chartsMap.value[domId].setOption(options)
        })
      })

      appendDataToChart(domId)
    } else {
      return console.log('dom元素未找到')
    }
  })
}

let autoUpdateTimer: any = null
const autoUpdate = () => {
  clearTimeout(autoUpdateTimer)
  autoUpdateTimer = setInterval(() => {
    if (RTTStore.lastTelemetryPlan && RTTStore.lastTelemetryPlan.id) {
      /* 如果 当前时间-预计结束时间>10分钟不再更新 */
      if (
        RTTStore.lastTelemetryPlan.actualEndTime &&
        duration(
          RTTStore.lastTelemetryPlan.actualEndTime,
          new Date(),
          'minutes'
        ) > 10
      ) {
        clearTimeout(autoUpdateTimer)
        return
      }
    }
    getChartDataMap()
  }, 3000)
}

/**
 *  更新图表数据
 */
const appendDataToChart = (domId: string) => {
  if (!chartsMap.value[domId]) return
  // let currentSeries = chartsMap.value[domId].getOption().series[0].data
  // currentSeries = currentSeries.concat(tableData.value[domId])

  chartsMap.value[domId].setOption({
    series: [
      {
        data: tableData.value[domId],
      },
    ],
  })

  setTimeout(() => {
    chartsMap.value[domId]?.resize()
  }, 300)
}

// 销毁图表实例
const disposeChart = () => {
  Object.values(chartsMap.value).forEach((chart: any) => {
    chart?.dispose()
  })
  chartsMap.value = {}
}

watch(
  [() => curveGroupTab.value],
  () => {
    // 默认就给第一个
    if (!currentTab.value) {
      currentTab.value = curveGroupTab.value[0]?.v
    }
    changeChartList('curveGroupTab.value')
    Emits('curveGroupLength', curveGroupTab.value.length)
  },
  { deep: true }
)

/**
 * 下载图片
 */
const downloadChart = (data: any) => {
  const keyId = data.id
  const chart = chartsMap.value[keyId]
  const src = chart.getDataURL({
    pixelRatio: 2,
    backgroundColor: '#1c1e23',
  })
  urlDownload(src, data.paraName)
}

/**
 * 图表大小自动调整
 */
const containerChanges = () => {
  const listDom = document.getElementById('chart-grouping') as HTMLElement
  if (!listDom) {
    return setTimeout(() => {
      containerChanges()
    }, 100)
  }
  let timer = 0
  const resizeObserver = new ResizeObserver(() => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      Object.keys(chartsMap.value).forEach((key) => {
        chartsMap.value[key].resize()
      })
    }, 100)
  })

  resizeObserver.observe(listDom)
}

onBeforeUnmount(() => {
  disposeChart()
})

onMounted(() => {
  // @ts-ignore
  window.copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(
      function () {
        // ToastUtil.success('复制成功')
        // 可以在这里添加复制成功的提示
      },
      function (err) {
        // ToastUtil.success('复制失败')
        console.error('复制失败: ', err)
      }
    )
  }
  containerChanges()
  EventBus.$on('changeGroupLength', () => {
    changeChartList('changeGroupLength')
  })
})
onBeforeUnmount(() => {
  EventBus.$off('changeGroupLength')
  clearInterval(autoUpdateTimer)
  disposeChart()
})
</script>

<style scoped lang="scss">
.p-tablist {
  width: 100% !important;
  height: 34px !important;
  transform: none !important;
}

.chart-grouping {
  width: 100%;
  border-top: 0;

  .p-tabpanels {
    padding: 0;
    background-color: var(--bg-page);
  }

  :deep(.p-tablist-active-bar) {
    height: 3px;
    background: linear-gradient(to right, #a8ded7, #5c7a76);
  }

  .chart-list {
    .chart-item {
      margin-bottom: 10px;
      overflow: hidden;

      &:nth-child(1) {
        color: #1f1f2175;
        border-top-left-radius: 0;
        border-top-right-radius: 0;
      }

      .tool {
        position: absolute;
        top: 7px;
        right: 12px;
        z-index: 100;
      }

      span {
        width: 28px;
        margin-left: 8px;
        text-align: center;
        cursor: pointer;
        background-color: #3d3c40;
        border-radius: 24px;

        &:hover {
          :deep(use) {
            fill: #fff !important;
          }
        }
      }
    }
  }
}

:deep(.p-tabs) {
  .p-tab,
  .telemetry-parameter-table {
    position: relative;
    background-color: var(--fill-base) !important;
    border-top: 0 !important;
  }

  .p-tabpanels {
    padding: 0 !important;
    overflow: hidden;
  }

  .p-tablist {
    width: calc(100% + 2px);
    min-height: 34px !important;
    background-color: var(--bg-page) !important;
    transform: translateX(-1px);
  }

  .telemetry-parameter-body {
    background-color: var(--fill-base) !important;
    border-bottom-right-radius: 12px;
    border-bottom-left-radius: 12px;

    .telemetry-parameter-body {
      border-top: 1px solid var(--border-dark);
    }
  }

  .p-tablist-tab-list {
    background-color: var(--bg-page) !important;
    border-bottom: 0 !important;

    .p-tab {
      padding: 8px 16px;
      margin-right: 8px;
      cursor: auto;
      background-color: var(--fill-base) !important;
      border: 1px solid var(--border-dark) !important;
      border-bottom: 0 !important;
      border-top-left-radius: 12px;
      border-top-right-radius: 12px;

      span {
        color: var(--error-color) !important;
      }

      .clear {
        &:hover {
          color: #fff !important;
        }
      }
    }

    .p-tab-active {
      span {
        color: var(--icon-primary) !important;
      }
    }
  }

  .p-inputgroup {
    align-items: center !important;
  }
}
</style>
