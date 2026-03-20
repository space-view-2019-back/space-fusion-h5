<template>
  <div
    class="chart-grouping rounded-xl bg-(--fill-base)"
    :style="{ height: height + 33 + 'px' }"
  >
    <Tabs
      v-model="currentTab"
      scrollable
      v-if="curveGroupTab && curveGroupTab.length"
      @tab-change="updateValue"
      @tab-remove="removeCurve"
    >
      <TabPane
        v-for="item in curveGroupTab"
        :key="item.v"
        :label="item.l || item.paraName"
        :name="item.l || item.paraName"
      />
    </Tabs>
    <div
      class="chart-list overflow-auto bg-(--bg-page)"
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
              :color="themeColors.iconColor"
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
              :color="themeColors.iconColor"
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
              :color="themeColors.iconColor"
            />
          </span>
        </div>
        <div :id="param.id" style="height: 224px" class="chart"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import { log } from 'vxe-table'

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
import { TabPane, Tabs } from '@monorepo/ui'

import { getWatchRuleByParam } from '@/api/data-query'
import {
  queryAlgorithmForEchartsApi,
  queryHistoryTelemetryApi,
} from '@/api/sat-telemetry/TelemetryFrameModel'
import { useAppStore, useRealTimeTelemetryStore, useThemeStore } from '@/store'
import { format, plusDay } from '@/utils/dateUtils'
import { duration } from '@/utils/dateUtils'
import EventBus from '@/utils/eventbus'
import { urlDownload } from '@/utils/globalFunction'

import { useChartGrouping, useSortable } from '../hooks/chartGrouping'

const Emits = defineEmits(['curveGroupLength'])

const RTTStore = useRealTimeTelemetryStore()
const app = useAppStore()
const themeStore = useThemeStore()

// 主题颜色配置
const themeColors = computed(() => {
  const isDark = themeStore.theme === 'dark' // 根据实际的主题枚举值调整

  return {
    // 背景色
    backgroundColor: isDark ? '#1c1e23' : '#ffffff',
    fillDark: isDark ? 'var(--fill-dark)' : '#fff',

    // 文字颜色
    textColor: isDark ? '#ffffff' : '#333333',
    subtextColor: isDark ? '#8e8e8e' : '#666666',

    // 图标颜色
    iconColor: isDark ? '#8e8e8e' : '#666666',

    // 图例背景和文字
    legendBg: isDark ? '#a9dfd8' : '#e1f5fe',
    legendTextColor: isDark ? '#47464b' : '#1976d2',

    // 线条和区域颜色
    lineColor: isDark ? '#a9dfd8' : '#42a5f5',
    areaStartColor: isDark ? '#9cccc6' : '#81c784',
    areaEndColor: isDark ? '#1c1e23' : '#ffffff',

    // 工具提示
    tooltipBg: isDark ? '#1f1f2175' : 'rgba(255,255,255,0.95)',
    tooltipBorderColor: isDark ? '#565656' : '#e0e0e0',
    tooltipTextColor: isDark ? '#ffffff' : '#333333',
    axisPointerColor: isDark ? '#565656' : '#bdbdbd',

    // 数据缩放
    dataZoomBg: isDark ? '#242424' : '#f0f0f0',

    // 工具按钮背景
    toolBg: isDark ? '#3d3c40' : '#f5f5f5',

    // 图表颜色方案
    chartColors: [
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
  }
})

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
const changeChartList = () => {
  disposeChart()
  clearTimeout(timer)
  timer = setTimeout(() => {
    if (Array.isArray(curveGroup.value)) {
      // 获取区间数据
      getChartsInterval()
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

const watchRule = ref<{ [key: string]: any[] }>({})
const getChartsInterval = async () => {
  const ids = curveGroup.value.map((i: { v: string }) => i.v)

  if (!ids.length) {
    return
  }

  const res = await getWatchRuleByParam({
    satelliteId: app.satellite?.id || '',
    paramIds: ids,
  })
  watchRule.value = res.info

  if (res.status) {
    const watchIds = Object.keys(watchRule.value)
    if (!watchIds.length) {
      return
    }

    watchIds.forEach((i) => {
      const currentChart = curveGroup.value.find(
        (item: { v: string }) => item.v == i
      )
      if (currentChart) {
        const chart = chartsMap.value[currentChart.id]
        if (chart) {
          const series = chart.getOption().series
          let domId = currentChart.id
          let visualMap: any = {}
          watchRule.value[i].forEach((item: any) => {
            if (item.ruleType == 'between') {
              series.push({
                name: '最大最小值',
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
                        yAxis: item.values[0],
                      },
                      {
                        yAxis: item.values[1],
                      },
                    ],
                  ],
                },
                markLine: {
                  silent: false, // 允许交互
                  data: [
                    {
                      name: '最小值线',
                      yAxis: item.values[0],
                      lineStyle: {
                        color: '#f56c6c',
                        width: 2,
                        type: 'dashed',
                      },
                      label: {
                        show: true,
                        position: 'insideEndTop',
                        formatter: `最小值: ${item.values[0]}`,
                        color:
                          themeStore.theme == 'dark' ? '#f56c6c' : '#202d40',
                        fontSize: 12,
                        backgroundColor: 'rgba(245, 108, 108, 0.1)',
                        padding: [4, 8],
                        borderRadius: 4,
                      },
                    },
                    {
                      name: '最大值线',
                      yAxis: item.values[1],
                      lineStyle: {
                        color: '#67c23a',
                        width: 2,
                        type: 'dashed',
                      },
                      label: {
                        show: true,
                        position: 'insideEndTop',
                        formatter: `最大值: ${item.values[1]}`,
                        color:
                          themeStore.theme == 'dark' ? '#67c23a' : '#202d40',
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

              visualMap = {
                show: false, // 隐藏范围按钮
                seriesIndex: 0, // 指定作用于第一个系列（主要的折线图）
                dimension: 1, // 指定映射 y 轴数据（通常数据格式为 [x, y]，所以 y 是维度 1）
                pieces: [
                  { lte: Number(item.values[0]), color: '#b40001' },
                  {
                    gt: Number(item.values[0]),
                    lte: Number(item.values[1]),
                    color: themeColors.value.lineColor,
                  },
                  { gt: Number(item.values[1]), color: '#b40001' },
                ],
              }
            }

            if (item.ruleType == 'notBetween') {
              series.push({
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
                        yAxis: -999999999999,
                      },
                      {
                        yAxis: Number(item.values[0]),
                      },
                    ],
                    [
                      {
                        name: '',
                        yAxis: Number(item.values[1]),
                      },
                      {
                        yAxis: 999999999999,
                      },
                    ],
                  ],
                },
                tooltip: {
                  show: false,
                },
              })
              // series.push({
              //   name: '',
              //   type: 'line',
              //   data: [],
              //   markArea: {
              //     silent: true,
              //     itemStyle: {
              //       color: themeStore.theme == 'dark' ? 'rgba(214, 258, 255, 0.1)' : 'rgba(64, 158, 255, 0.1)',
              //       borderWidth: 0,
              //     },
              //     data: [
              //       [
              //         {
              //           name: '',
              //           yAxis: item.values[0],
              //         },
              //         {
              //           yAxis: item.values[1],
              //         },
              //       ],
              //     ],
              //   },
              //   tooltip: {
              //     show: false,
              //   },
              // })
            }
          })

          const newOption = {
            series,
          }
          if (visualMap.pieces) {
            // @ts-ignore
            newOption.visualMap = visualMap
          }

          chart.setOption(newOption)

          setTimeout(() => {
            chartsMap.value[domId]?.resize()
          }, 1000)
        }
      }
    })
  }
}

// 监听主题变化，重新渲染图表
watch(
  () => themeStore.theme,
  () => {
    changeChartList()
  }
)

const lastTelemetryPlanId = computed(() => {
  return RTTStore.lastTelemetryPlan?.id
})

watch([() => lastTelemetryPlanId.value], () => {
  changeChartList()
})

const getChartDataMap = async () => {
  if (Array.isArray(curveGroup.value)) {
    const date = plusDay(Date.now(), -3)
    const start = format(date, 'yyyy-MM-dd HH:mm:ss')
    const end = format(new Date(), 'yyyy-MM-dd HH:mm:ss')

    if (!curveGroup.value.length) {
      return
    }

    // 分离包含 -101 的参数和普通参数
    const algorithmParams = curveGroup.value.filter(
      (i: any) => i.k && String(i.k).includes('-101')
    )
    const normalParams = curveGroup.value.filter(
      (i: any) => !i.k || !String(i.k).includes('-101')
    )

    const requestParams = {
      satelliteId: app.satellite?.id || '',
      paramTypes: [1, 2],
      timeType: 2,
      searchTimeRange: [start, end],
    }

    try {
      // 并行请求两个接口
      const [algorithmRes, normalRes] = await Promise.all([
        algorithmParams.length > 0
          ? queryAlgorithmForEchartsApi({
              ...requestParams,
              paramIds: algorithmParams.map((i: any) => i.v),
            })
          : Promise.resolve(null),
        normalParams.length > 0
          ? queryHistoryTelemetryApi({
              ...requestParams,
              paramIds: normalParams.map((i: any) => i.v),
            })
          : Promise.resolve(null),
      ])

      // 处理算法参数结果
      if (algorithmRes?.status && algorithmParams.length > 0) {
        Object.keys(algorithmRes.info).forEach((key, index) => {
          tableData.value[algorithmParams[index].id] = algorithmRes.info[key]
          appendDataToChart(algorithmParams[index].id)
        })
      }

      // 处理普通参数结果
      if (normalRes?.status && normalParams.length > 0) {
        Object.keys(normalRes.info).forEach((key, index) => {
          tableData.value[normalParams[index].id] = normalRes.info[key]
          appendDataToChart(normalParams[index].id)
        })
      }
    } catch (error) {
      console.log(error)
    }
  }
}

watch([() => currentTab.value], () => {
  changeChartList()
  setSortable()
})

const currentChart = ref()
const mousemove = (data: any) => {
  currentChart.value = data
}

// 加载图表
const tableData = ref<any>({})
const chartsMap = ref<any>({})
const yAxisMax = ref(0)
const initChart = async (param: any) => {
  nextTick(() => {
    const title = param.paraName || param.l
    const domId = param.id
    const dom = document.getElementById(domId) as HTMLElement

    // 计算Y轴范围
    if (dom) {
      const base = title.length < 15 ? 2 : 1.5
      chartsMap.value[domId] = markRaw(
        echarts.init(dom, null, { locale: 'ZH' })
      )
      const option = {
        backgroundColor: themeColors.value.fillDark,
        color: themeColors.value.chartColors,
        legend: {
          left: '12',
          top: '5%',
          itemWidth: 6,
          itemHeight: 6,
          backgroundColor: themeColors.value.legendBg,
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
                color: themeColors.value.legendTextColor,
              },
              itemStyle: {
                color: '#fcb859',
              },
            },
          ],
        },
        tooltip: {
          trigger: 'axis',
          borderColor: themeColors.value.tooltipBorderColor,
          backgroundColor: themeColors.value.tooltipBg,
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
            type: 'cross',
            lineStyle: {
              color: themeColors.value.axisPointerColor,
            },
          },
          textStyle: {
            color: themeColors.value.tooltipTextColor,
          },
          formatter: (param: any[]) => {
            const data = param[0]
            const font8 = 'font-size: 8px;'
            const font10 = 'font-size: var(--text-10);'
            const color = `color: ${themeColors.value.subtextColor};`
            const tag = `background: #303737; border: 1px solid #799a96; border-radius: 4px; height: 22px;`
            const text = '1111111111'

            const paramHtml = `
                              <div class="flex w-full" style="${font10}; ">
                             <span style="color: ${themeColors.value.subtextColor}"> 星上时间：</span> ${data.axisValueLabel} </div>

                              <div class="flex pt-3 pb-2 justify-between w-full " >
                                <div class="flex-1 flex items-center text-[10px]" style="color: ${themeColors.value.subtextColor}">${data.marker} ${data.seriesName}</div>
                                <div class="flex-1  text-[10px] text-center" style="color: ${themeColors.value.textColor}">${data.value[1]}</div>
                              </div>
                              `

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

            return `
                <div style="backdrop-filter: blur(10px);border-radius: 12px; overflow-handle; color: ${themeColors.value.textColor}" class="p-[10px] min-w-[270px] h-[80px] overflow-auto">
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
          max: 999,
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
          bottom: '20%',
          containLabel: true,
        },
        series: [
          {
            name: title,
            data: [],
            type: 'line',
            showSymbol: false,
            lineStyle: {
              width: 2,
              // color: themeColors.value.lineColor,
            },
          },
        ],
        dataZoom: [
          {
            type: 'slider',
            xAxisIndex: 0,
            height: 20,
            bottom: '5%',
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
          return [mousePosition.x, '10']
        }
        chartsMap.value[domId].setOption(options)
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

  chartsMap.value[domId].setOption({
    yAxis: {
      max: tableData.value[domId]?.maxViewValue,
      min: tableData.value[domId]?.minViewValue,
    },
    series: [
      {
        data: tableData.value[domId]?.paramDataList || [],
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
    if (!currentTab.value) {
      currentTab.value = curveGroupTab.value[0]?.v
    }
    changeChartList()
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
    backgroundColor: themeColors.value.backgroundColor,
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
        // 可以在这里添加复制成功的提示
      },
      function (err) {
        console.error('复制失败: ', err)
      }
    )
  }
  containerChanges()
  EventBus.$on('changeGroupLength', () => {
    changeChartList()
  })
})
onBeforeUnmount(() => {
  EventBus.$off('changeGroupLength')
  clearInterval(autoUpdateTimer)
  disposeChart()
})
</script>

<style scoped lang="scss">
:deep(.el-tabs__header) {
  margin-bottom: 0;
}

.chart-grouping {
  width: 100%;
  border-top: 0;
  border: 1px solid var(--border-dark);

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
        background-color: v-bind('themeColors.toolBg');
        border-radius: 24px;

        &:hover {
          :deep(use) {
            fill: v-bind('themeColors.textColor') !important;
          }
        }
      }
    }
  }
}
</style>
