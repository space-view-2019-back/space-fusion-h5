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
      <vxe-column width="80" align="center" field="waterId" title="id" />
      <vxe-column field="userName" title="用户" width="60" align="center" />
      <vxe-column field="sendType" title="发送类型" width="80" align="center" />
      <vxe-column field="starName" title="卫星" width="100" />
      <vxe-column field="commandCode" title="指令代号" width="80" />
      <vxe-column field="commandName" title="指令名称" minWidth="110" />

      <vxe-column field="commandDataBlock" title="指令码" minWidth="150" />

      <vxe-column field="preJudgeInfo" title="前判信息" minWidth="150" />
      <vxe-column field="postJudgeInfo" title="后判信息" minWidth="150" />
      <vxe-column field="cackDesc" title="判读日志" minWidth="150" />
      <vxe-column field="commandResult" title="结果" width="60" align="center">
        <template #default="{ row }">
          <div
            v-if="!row.commandResult"
            class="flex items-center justify-center"
          >
            <Tag type="info" size="small">-</Tag>
          </div>
          <div
            v-else-if="row.commandResult == 48"
            class="flex items-center justify-center"
          >
            <Tag type="success" size="small">成功</Tag>
          </div>
          <div v-else class="flex items-center justify-center">
            <Tag type="danger" size="small">失败</Tag>
          </div>
        </template>
      </vxe-column>
      <vxe-column
        field="sendCommandTime"
        title="时间"
        width="160"
        align="center"
      />
    </vxe-table>
  </div>
</template>

<script setup lang="ts">
import { VxeColumn, VxeTable } from 'vxe-table'
import type { VxeTableInstance } from 'vxe-table'

import { ref } from 'vue'

import { Tag } from '@monorepo/ui'

import type { SurveillanceData } from '../hooks/useSurveillance'

defineProps<{
  data: SurveillanceData[]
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
  name: 'SurveillanceTable',
}
</script>
