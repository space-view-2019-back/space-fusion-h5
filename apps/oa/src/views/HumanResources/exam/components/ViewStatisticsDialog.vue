<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="true"
      v-model:is-full-screen="isFullScreen"
      destroy-on-close
      customClass="classify-dialog"
      submitText="关闭"
      @confirm="handleClose"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ data.taskTitle }}
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)] overflow-y-auto">
        <template v-if="data.analysisQuestionVoList.length > 0">
          <div
            v-for="(item, index) in data.analysisQuestionVoList"
            :key="index"
            class="mb-8 bg-(--bg-page) p-4 shadow"
          >
            <div class="text-base font-bold">
              {{
                `${index + 1}. ${item.title}(${getQuestionType(item.questionType)})`
              }}
            </div>
            <p>正确答案: {{ item.correctAnswer }}</p>
            <p>
              正确率: {{ item.correctRate * 100 }}% ({{ item.correctUserCount }}
              人)
            </p>
            <p>
              错误率: {{ item.errorRate * 100 }}% ({{ item.errorUserCount }} 人)
            </p>
            <p>解析: {{ item.analysis }}</p>
            <div
              :ref="chartRef(index)"
              style="height: 300px; width: 100%"
            ></div>
          </div>
        </template>
        <template v-else>
          <div class="flex h-full items-center justify-center">
            <div class="text-center text-lg font-bold">暂无数据</div>
          </div>
        </template>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import { useEventListener } from '@vueuse/core'

import {
  defineEmits,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import { ComponentPublicInstance } from 'vue'

import { BaseDialog } from '@monorepo/ui'

import eventbus from '@oa/utils/eventbus'

import { QuestionType } from '../enum'

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const _visible = ref(props.visible)

const data = ref<any>({})
const getQuestionType = (type: QuestionType) => {
  const maps = {
    [QuestionType.SINGLE_CHOICE]: '单选题',
    [QuestionType.MULTIPLE_CHOICE]: '多选题',
    [QuestionType.JUDGMENT]: '判断题',
    [QuestionType.FILL_BLANK]: '填空题',
    [QuestionType.ESSAY]: '简答题',
  }
  return maps[type]
}

const chartRefs = ref<HTMLElement[]>([])
const charts = ref<echarts.ECharts[]>([])

const chartRef =
  (index: number) => (el: Element | ComponentPublicInstance | null) => {
    if (el instanceof HTMLElement) {
      chartRefs.value[index] = el
    }
  }

const initCharts = () => {
  if (!data.value.analysisQuestionVoList) return
  data.value.analysisQuestionVoList.forEach((item: any, index: number) => {
    const chartDom = chartRefs.value[index]
    if (!chartDom) return
    const myChart = echarts.init(chartDom)
    charts.value[index] = myChart
    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: any) => {
          const param = params[0]
          const opt = item.analysisOptionVoList[param.dataIndex]
          return `${param.axisValue}<br/>${param.marker}${param.seriesName}: ${(opt.percentage * 100).toFixed(1)}% (${opt.count}人)`
        },
      },
      xAxis: {
        type: 'category',
        data: item.analysisOptionVoList.map(
          (opt: any) => `${opt.optionKey}.${opt.optionValue}`
        ),
      },
      yAxis: {
        type: 'value',
        name: '百分比 (%)',
        axisLabel: {
          formatter: (value: number) => `${(value * 100).toFixed(0)}%`,
        },
      },
      series: [
        {
          name: '百分比',
          type: 'bar',
          data: item.analysisOptionVoList.map((opt: any) => opt.percentage),
          label: {
            show: true,
            position: 'top',
            formatter: (params: any) => {
              const opt = item.analysisOptionVoList[params.dataIndex]
              return `${opt.percentage * 100}% (${opt.count})`
            },
          },
        },
      ],
    }
    myChart.setOption(option)
  })
}

const isFullScreen = ref(false)

watch(
  () => isFullScreen.value,
  () => {
    console.log(isFullScreen.value)
    nextTick(() => {
      charts.value.forEach((chart) => chart?.resize())
    })
  }
)

onMounted(() => {
  eventbus.$on('viewStatistics', (row: any) => {
    _visible.value = true
    data.value = row
    nextTick(() => {
      initCharts()
    })
  })

  useEventListener(window, 'resize', () => {
    charts.value.forEach((chart) => chart?.resize())
  })
})

onBeforeUnmount(() => {
  eventbus.$off('viewStatistics')
})

watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (newVal) {
    nextTick(() => {
      initCharts()
    })
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const handleClose = () => {
  _visible.value = false
}
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    button {
      margin-right: 0 !important;
    }
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;

    .vxe-table--body-inner-wrapper {
      background-color: transparent !important;
    }
    .vxe-header--row {
      background-color: transparent !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none !important;
  }
}

:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
}

:deep(.vxe-table--scroll-x-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 10px;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}
:deep(.vxe-table--layout-wrapper) {
  background-color: transparent !important;
}
:deep(.vxe-table--render-wrapper) {
  .vxe-table--header-wrapper {
    background-color: transparent !important;
  }
  .vxe-header--column {
    background-color: transparent !important;
  }
  .vxe-table--header-inner-wrapper {
    background-color: transparent !important;
  }
  .vxe-table--body-inner-wrapper {
    background-color: transparent !important;
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}
</style>
