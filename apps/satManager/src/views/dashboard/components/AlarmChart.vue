<template>
  <div>
    <el-dialog
      v-model="dialogVisible"
      custom-class="alarm-chart-dialog"
      append-to-body
      destroy-on-close
      :modal="false"
    >
      <template #header>
        <title-box
          iconUrl="key"
          :titleCn="queryParams.title || ''"
          titleEn=""
        />
      </template>
      <div id="charts-box-screen-alarm"></div>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import * as echarts from 'echarts'
import dayjs from 'dayjs'
import type { EChartsType } from 'echarts'

import { nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { ElMessage } from 'element-plus'

import eventbus from '@/utils/eventbus'
import { paramDataApi } from '@/utils/generatedRequest'

import TitleBox from './TitleBox.vue'

interface QueryParams {
  id?: string
  title?: string
  paramInfo?: string
  insertTime?: string
}

const dialogVisible = ref(false)
const queryParams = reactive<QueryParams>({})
const chart = ref<EChartsType | null>(null)

/**
 * 初始化图表
 */
const initChart = () => {
  if (chart.value) {
    chart.value.clear()
  }

  const option = {
    grid: {
      top: '5%',
      bottom: '26%',
      left: '18%',
      right: '10%',
    },
    legend: {
      top: '0%',
      type: 'scroll',
      animation: false,
      align: 'right',
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        label: {
          show: false,
        },
      },
      enterable: true,
      formatter: echartsToolTipsFormatter,
      extraCssText: 'max-height:50%;overflow:auto',
      showDelay: 0,
    },
    toolbox: {
      top: 20,
      right: 0,
      orient: 'vertical',
      dataZoom: [],
      itemSize: 10,
      iconStyle: {
        borderColor: '#FFFFFF',
      },
      feature: {
        dataZoom: {
          yAxisIndex: 'none',
        },
        restore: {},
        saveAsImage: {},
      },
    },
    xAxis: {
      type: 'time',
      boundaryGap: false,
      axisTick: {
        show: true, // 显示刻度线
        inside: true, // 刻度线是否朝内
        lineStyle: {
          color: '#00C2C2', // 设置刻度线颜色
          width: 2, // 设置刻度线宽度
          length: 3, // 设置刻度线长度
          type: 'solid', // 刻度线类型，默认为实线，可选：'solid', 'dashed', 'dotted'
        },
      },
      axisLabel: {
        rotate: 25,
      },
    },
    yAxis: {
      type: 'value',
      splitLine: {
        show: false,
      },
    },
    dataZoom: [
      {
        type: 'inside',
        start: 0,
        end: 100,
      },
      {
        bottom: '3%',
        type: 'slider',
        start: 0,
        end: 100,
        height: '6%',
        showDetail: false,
      },
    ],
    series: [
      {
        paramId: queryParams.id,
        type: 'line',
        sampling: 'lttb',
        showSymbol: false,
        lineStyle: {
          color: '#f57136',
        },
        data: [],
      },
    ],
  }

  const chartDom = document.getElementById('charts-box-screen-alarm')
  if (chartDom) {
    chart.value = echarts.init(chartDom)
    chart.value.setOption(option)
  }
}

/**
 * 根据当前时间获取前后5分钟的时间
 */
const getTimeRange = (insertTime: string): [string, string] => {
  const startDateFormat = dayjs(insertTime)
    .add(-5 * 60, 'second')
    .format('YYYY-MM-DD HH:mm:ss')
  const endDateFormat = dayjs(insertTime)
    .add(5 * 60, 'second')
    .format('YYYY-MM-DD HH:mm:ss')
  return [startDateFormat, endDateFormat]
}

/**
 * 查询表格数据
 */
const queryByCondition = async () => {
  try {
    const paramIds = JSON.parse(queryParams.paramInfo || '[]')
    const timeRange = getTimeRange(queryParams.insertTime || '')

    const response = await paramDataApi.paramDataControllerQueryForEcharts({
      satelliteId: null as any,
      paramIds,
      paramTypes: [1 as any, 2 as any],
      timeType: 1 as any,
      searchTimeRange: timeRange,
    })

    if (!response.data.status) {
      ElMessage.error(`参数历史查询失败，原因：${response.data.msg}`)
    } else {
      // 最后一次，根据新 option 创建所有新组件
      const option = chart.value!.getOption() as any
      option.series.forEach((seriesItem: any) => {
        seriesItem.data = seriesItem.data.concat(
          Object.values(response.data.info || {})[0] || []
        )
      })
      chart.value!.setOption(option, true)
    }
  } catch (error) {
    console.error('查询参数数据失败:', error)
    ElMessage.error('参数历史查询失败')
  }
}

/**
 * 格式化 echarts tooltip
 */
const echartsToolTipsFormatter = (params: any) => {
  if (!params) {
    return ''
  }
  const paramLength = params.length
  if (!paramLength) {
    return ''
  }
  const formattedTime = params[0].axisValueLabel
  let tipString = `${formattedTime}<br/>`
  for (let i = 0; i < paramLength; i++) {
    const param = params[i]
    const data = param.data
    tipString += `<span style='display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background:${params[i].color}'></span>`
    tipString += `${data[2]}<br/>`
  }
  return tipString
}

/**
 * 打开告警图表
 */
const openAlarmChart = (item: QueryParams) => {
  Object.assign(queryParams, item)
  dialogVisible.value = true
  nextTick(() => {
    initChart()
    queryByCondition()
  })
}

onMounted(() => {
  eventbus.$on('openAlarmChart', openAlarmChart)
})

onBeforeUnmount(() => {
  eventbus.$off('openAlarmChart')
})
</script>

<style lang="scss" scoped>
:deep(.el-dialog) {
  position: absolute;
  width: 390px;
  left: 402px;
  bottom: 154px;
  background: var(--hud-surface-1);
  border: 1px solid var(--hud-line);
  border-radius: 4px;
  box-shadow:
    0 18px 48px rgba(2, 8, 16, 0.6),
    var(--hud-inset-glow);

  .el-dialog__header {
    position: relative;
    height: 29px;
    padding: 12px;

    // 顶部角括号：白色 → 青色 hairline
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      width: calc(100% - 4px);
      height: 5px;
      border-top: 1px solid var(--hud-line-strong);
      border-left: 2px solid var(--hud-line-strong);
      border-right: 2px solid var(--hud-line-strong);
    }

    .title-cn {
      max-width: 238px;
      font-size: 12px;
      line-height: 16px;
    }
  }

  .el-dialog__body {
    height: 168px;
    padding: 12px 12px 6px;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      bottom: 0;
      width: calc(100% - 4px);
      height: 5px;
      border-bottom: 1px solid var(--hud-line-strong);
      border-left: 2px solid var(--hud-line-strong);
      border-right: 2px solid var(--hud-line-strong);
    }

    #charts-box-screen-alarm {
      width: 100%;
      height: 100%;
    }
  }
}
</style>
