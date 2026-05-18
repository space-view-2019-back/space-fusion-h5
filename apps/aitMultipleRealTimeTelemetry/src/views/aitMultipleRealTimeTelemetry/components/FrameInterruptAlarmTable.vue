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
      <vxe-column field="satelliteModel" title="所属型号" minWidth="120" />
      <vxe-column field="starName" title="所属卫星" minWidth="120" />
      <vxe-column
        field="frameAlarmContent"
        title="帧计数报警内容"
        minWidth="200"
      />
    </vxe-table>
  </div>
</template>

<script setup lang="ts">
import { VxeColumn, VxeTable } from 'vxe-table'
import type { VxeTableInstance } from 'vxe-table'

import { ref } from 'vue'

import type { FrameInterruptAlarmTableRow } from './surveillancePanelTableTypes'

defineProps<{
  data: FrameInterruptAlarmTableRow[]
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
  name: 'FrameInterruptAlarmTable',
}
</script>
