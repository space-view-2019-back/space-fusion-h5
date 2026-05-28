<template>
  <BaseDialog
    v-model:visible="dialogVisible"
    :showFullScreen="true"
    :isFullScreen="localIsFullScreen"
    custom-class="curve-detail-dialog"
    width="50%"
    append-to-body
    @update:is-full-screen="onFullScreenChange"
  >
    <template #right-header>
      <div class="flex-1">
        <div class="text-xl font-bold text-(--text-primary)">
          {{ paramName }}
        </div>
      </div>
    </template>

    <div class="curve-detail-content">
      <CurveChart
        ref="chartRef"
        :param-name="paramName"
        :param-data-list="chartParamDataList"
        :color="curveColor"
        :max-value="maxValue"
        :max-view-value="maxViewValue"
        :min-value="minValue"
        :min-view-value="minViewValue"
        height="100%"
        @update:max-value="emit('update:maxValue', $event)"
        @update:min-value="emit('update:minValue', $event)"
      />
    </div>

    <template #footer>
      <div class="flex justify-end gap-2">
        <Button @click="dialogVisible = false">关闭</Button>
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'

import { BaseDialog, Button } from '@monorepo/ui'

import CurveChart from './CurveChart.vue'

const props = defineProps<{
  visible: boolean
  paramName: string
  /** 历史格式：月度均值数组（与 months/max/min 配合使用） */
  avg?: string[]
  /** 历史格式：月度最大值数组 */
  max?: string[]
  /** 历史格式：月度最小值数组 */
  min?: string[]
  curveColor: string
  months: string[]
  /** 新格式：直接传入 paramDataList（优先使用） */
  paramDataList?: string[][]
  /** 数据最大值 */
  maxValue?: number
  /** 视图最大值 */
  maxViewValue?: number
  /** 数据最小值 */
  minValue?: number
  /** 视图最小值 */
  minViewValue?: number
}>()

const emit = defineEmits<{
  'update:visible': [val: boolean]
  'update:maxValue': [value: number]
  'update:minValue': [value: number]
}>()

const dialogVisible = ref(props.visible)
const localIsFullScreen = ref(true)
const chartRef = ref<InstanceType<typeof CurveChart>>()

/**
 * 将旧格式 (months + avg/max/min) 转换为 CurveChart 所需的
 * paramDataList 格式：[[time, avg, ext], ...]
 * 如果直接传了 paramDataList 则优先使用
 */
const chartParamDataList = computed(() => {
  // 优先使用新格式
  if (props.paramDataList?.length) return props.paramDataList

  // 兼容旧格式：将 months/avg/max 组装为 paramDataList
  const { months, avg, max } = props
  if (!months?.length || !avg?.length) return []

  return months.map((month, i) => [
    month,
    avg[i] || '0',
    max?.[i] || avg[i] || '0',
  ])
})

watch(
  () => props.visible,
  (val) => {
    dialogVisible.value = val
    if (val) {
      nextTick(() => chartRef.value?.resize())
    }
  }
)

watch(dialogVisible, (val) => {
  emit('update:visible', val)
})

const onFullScreenChange = async (isFull: boolean) => {
  localIsFullScreen.value = isFull
  await nextTick()
  chartRef.value?.resize()
}
</script>

<style lang="scss">
.curve-detail-dialog {
  .curve-detail-content {
    display: flex;
    flex-direction: column;
    padding: 24px;
    height: 100%;
  }

  .curve-detail-chart {
    flex: 1;
    width: 100%;
    min-height: 320px;
  }

  :deep(.curve-chart) {
    flex: 1;
    min-height: 320px;
  }

  .left-container {
    display: none !important;
  }
}
</style>
