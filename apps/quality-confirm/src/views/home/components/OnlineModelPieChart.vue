<template>
  <div
    class="flex flex-1 flex-col rounded-lg border border-(--border-lighter) bg-(--fill-base) p-4 shadow-sm"
  >
    <div class="chart-title">
      <div class="title-bar"></div>
      <span class="text-[16px] font-bold text-(--text-primary)">
        线上型号情况统计
      </span>
    </div>
    <div class="min-h-0 flex-1" ref="chartRef"></div>
  </div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import { useThemeStore } from '@common/store'
import { OnlineModelStatisticsResponse } from '@quality/api/wave/dashboard'

import { onMounted, onUnmounted, ref, watch } from 'vue'

const themeStore = useThemeStore()

const props = defineProps<{
  data: OnlineModelStatisticsResponse
}>()

const chartRef = ref<HTMLElement>()
let chart: echarts.ECharts | null = null

const initChart = () => {
  if (!chartRef.value || !props.data) return

  // Dispose existing instance if any
  if (chart) {
    chart.dispose()
  }

  chart = echarts.init(chartRef.value)

  const total = props.data.totalTableCount

  // 统一管理饼图中心坐标，方便同时控制饼图和中间文字的位置
  const pieCenter = ['60%', '50%']

  const colors =
    themeStore.theme === 'dark'
      ? {
          tooltipBg: 'rgba(0,0,0,0.8)',
          textColor: '#ffffff',
        }
      : {
          tooltipBg: 'rgba(255,255,255,0.95)',
          textColor: '#333333',
        }

  const option = {
    color: ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399'],
    tooltip: {
      trigger: 'item',
      backgroundColor: colors.tooltipBg,
      textStyle: {
        color: colors.textColor,
      },
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'center',
      itemGap: 20,
      textStyle: {
        color: themeStore.theme === 'dark' ? '#ffffff' : '#333333',
      },
    },

    series: [
      {
        name: '线上型号情况',
        type: 'pie',
        radius: ['50%', '70%'],
        center: pieCenter,
        avoidLabelOverlap: false,

        label: {
          show: true,
          formatter: function (params: any) {
            // 只在第一个扇形显示中心文本
            if (params.dataIndex === 0) {
              return `{title|总计} {title|${total}}`
            }
            return ''
          },
          rich: {
            title: {
              fontSize: 16,
              fontWeight: 'bold',
              color: themeStore.theme === 'dark' ? '#ffffff' : '#333333',
              align: 'center',
            },
            value: {
              fontSize: 14,
              color: themeStore.theme === 'dark' ? '#ffffff' : '#333333',
              align: 'center',
            },
          },
          position: 'center',
        },
        emphasis: {
          label: {
            show: true,
          },
          scale: false, // 可选：禁用放大效果
          scaleSize: 0, // 可选：禁用放大效果
        },
        labelLine: {
          show: false,
        },
        data: props.data.voList.map((item) => ({
          name: item.processPlanName,
          value: item.targetTableCount,
        })),
      },
    ],
  }

  chart.setOption(option)
}

const resizeChart = () => {
  chart?.resize()
}

watch(
  [() => props.data, () => themeStore.theme],
  () => {
    initChart()
    console.log('initChart')
  },
  { deep: true }
)

onMounted(() => {
  // Delay initialization slightly to ensure container has size
  setTimeout(() => {
    initChart()
  }, 100)
  window.addEventListener('resize', resizeChart)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeChart)
  chart?.dispose()
})
</script>

<style scoped lang="scss">
.chart-title {
  display: flex;
  align-items: center;
  gap: 8px;

  .title-bar {
    width: 4px;
    height: 16px;
    background-color: var(--el-color-primary);
    border-radius: 2px;
  }
}
</style>
