<template>
  <div class="h-full w-full">
    <vxe-table
      ref="TableRef"
      :data="data"
      :height="tableHeight"
      :row-config="{ height: 30, isHover: true }"
      :auto-resize="false"
      :header-cell-config="{
        height: 40,
      }"
      :scroll-y="{ enabled: true, gt: 1 }"
      border="none"
      show-overflow="tooltip"
    >
      <vxe-column field="starName" title="卫星名称" minWidth="120" />
      <vxe-column field="monitorItem" title="监视项" minWidth="160" />
      <vxe-column field="monitorResult" title="监视结果" minWidth="160" />
    </vxe-table>
  </div>
</template>

<script setup lang="ts">
import { VxeColumn, VxeTable } from 'vxe-table'
import type { VxeTableInstance } from 'vxe-table'

import { ref } from 'vue'

import type { NormalMonitorTableRow } from './surveillancePanelTableTypes'

defineProps<{
  data: NormalMonitorTableRow[]
  tableHeight: number
}>()

const TableRef = ref<VxeTableInstance>()

defineExpose({
  recalculate() {
    TableRef.value?.recalculate(true)
  },
})
</script>

<script lang="ts">
export default {
  name: 'NormalMonitorTable',
}
</script>
