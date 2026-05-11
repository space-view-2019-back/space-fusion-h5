<template>
  <div class="window-content">
    <SatelliteSelectBar
      :model-value="checkedSatelliteIds"
      :options="selectedSatelliteOptions"
      class="window-satellite-strip"
      @update:model-value="handleSatelliteIdsChange"
    />

    <div class="window-table-wrap">
      <el-auto-resizer>
        <template #default="{ height, width }">
          <el-table-v2
            v-if="width > 0"
            :key="tableV2StableKey"
            :columns="columns"
            :data="rows"
            row-key="_uniqueKey"
            :width="width"
            :height="height - 2"
            :row-height="40"
            fixed
          />
        </template>
      </el-auto-resizer>
    </div>
  </div>
</template>

<script setup lang="ts">
import Bus from '@satManager/utils/eventbus'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import {
  CUSTOM_PARAM_REQUEST_TAB,
  CUSTOM_PARAM_UPDATE_SATELLITES,
  getCustomParamTabChannel,
} from '../constants/customParamDisplayBus'
import SatelliteSelectBar from './SatelliteSelectBar.vue'

defineOptions({
  name: 'CustomParamWindowContent',
})

const props = defineProps<{
  /** 与 VueDragSplit window.key 一致，用于 EventBus 定向投递 */
  windowKey: string
}>()

const columns = ref<any[]>([])
const rows = ref<any[]>([])
const selectedSatelliteOptions = ref<Array<{ value: string; label: string }>>(
  []
)
const checkedSatelliteIds = ref<string[]>([])
/** 兜底全选仅在首包初始化时触发一次，避免用户取消全选后被反向强制全选 */
const didInitDefaultSatelliteSelection = ref(false)

const tableV2StableKey = computed(
  () =>
    `${rows.value?.length ?? 0}:${(columns.value || [])
      .map((c) => String(c?.key ?? ''))
      .join('|')}`
)

function onTabPayload(payload: {
  columns: any[]
  rows: any[]
  selectedSatelliteOptions?: Array<{ value: string; label: string }>
  checkedSatelliteIds?: string[]
}) {
  const nextOptions = payload.selectedSatelliteOptions ?? []
  const nextChecked = payload.checkedSatelliteIds ?? []
  selectedSatelliteOptions.value = nextOptions
  // EventBus 兜底：父级尚未完成默认勾选初始化时，子级按当前选项全选并回传
  if (
    !didInitDefaultSatelliteSelection.value &&
    nextOptions.length > 0 &&
    nextChecked.length === 0
  ) {
    didInitDefaultSatelliteSelection.value = true
    handleSatelliteIdsChange(nextOptions.map((item) => String(item.value)))
  } else {
    checkedSatelliteIds.value = nextChecked
  }
  columns.value = payload.columns ?? []
  rows.value = payload.rows ?? []
}

function handleSatelliteIdsChange(ids: string[]) {
  checkedSatelliteIds.value = ids
  Bus.$emit(CUSTOM_PARAM_UPDATE_SATELLITES, ids)
}

onMounted(() => {
  const channel = getCustomParamTabChannel(props.windowKey)
  Bus.$on(channel, onTabPayload)
  Bus.$emit(CUSTOM_PARAM_REQUEST_TAB, props.windowKey)
})

onBeforeUnmount(() => {
  Bus.$off(getCustomParamTabChannel(props.windowKey))
})
</script>

<style scoped lang="scss">
.window-content {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.window-satellite-strip {
  flex: none;
}

.window-table-wrap {
  flex: 1;
  min-height: 0;
  min-width: 0;
}
</style>
