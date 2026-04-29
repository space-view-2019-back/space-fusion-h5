<template>
  <div class="window-content">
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
  getCustomParamTabChannel,
} from '../constants/customParamDisplayBus'

defineOptions({
  name: 'CustomParamWindowContent',
})

const props = defineProps<{
  /** 与 VueDragSplit window.key 一致，用于 EventBus 定向投递 */
  windowKey: string
}>()

const columns = ref<any[]>([])
const rows = ref<any[]>([])

const tableV2StableKey = computed(
  () =>
    `${rows.value?.length ?? 0}:${(columns.value || [])
      .map((c) => String(c?.key ?? ''))
      .join('|')}`
)

function onTabPayload(payload: { columns: any[]; rows: any[] }) {
  columns.value = payload.columns ?? []
  rows.value = payload.rows ?? []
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

.window-table-wrap {
  flex: 1;
  min-height: 0;
  min-width: 0;
}
</style>
