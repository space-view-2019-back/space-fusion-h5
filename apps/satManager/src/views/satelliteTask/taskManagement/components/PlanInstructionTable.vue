<template>
  <div class="h-full" ref="tableContainer">
    <vxe-table
      ref="dataTable"
      :data="data"
      stripe
      show-overflow="tooltip"
      :height="tableContainerHeight - 10"
      :scroll-y="{ enabled: true, gt: 20 }"
      :row-config="{ height: 100 }"
      empty-text="暂无数据..."
      class="instruction-table"
    >
      <vxe-column title="序号" type="seq" width="60" />
      <vxe-column
        title="指令名称"
        field="description"
        width="300"
        align="center"
      />
      <vxe-column title="指令内容" field="content" width="340" align="center" />
      <vxe-column title="发送进度" min-width="600" align="center">
        <template #default="{ row }">
          <InstructionSteps :key="row.id" :instruction="row" />
        </template>
      </vxe-column>
      <vxe-column title="操作" width="80" align="center">
        <template #default="{ row }">
          <Button
            type="text"
            @click="removePlanIns(row)"
            v-auth="['删除圈次指令', route, app.satellite?.id]"
          >
            删除
          </Button>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { telemetryPlanApi } from '@satManager/utils/generatedRequest'
import { useElementSize } from '@vueuse/core'

import { ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button } from '@monorepo/ui'

import { TelemetryPlanControllerApi } from '@/api/generated/sat-basic/apis/telemetry-plan-controller-api'

import InstructionSteps from './InstructionSteps.vue'

const route = useRoute()

const props = defineProps<{
  data: any[]
}>()

const emit = defineEmits<{
  refreshData: []
}>()

const tableContainer = ref<any>(null)
const { height: tableContainerHeight } = useElementSize(tableContainer)

const app = useAppStore()
/**
 * 删除圈次指令  sat-basic/telemetryPlan/getTelemetryPlanIns
 */
const removePlanIns = async (row: any) => {
  console.log(row, '-----')

  try {
    const response =
      await telemetryPlanApi.telemetryPlanControllerRemovePlanIns({
        satelliteId: String(row.satelliteId),
        insId: String(row.id),
      })
    if (response.data?.status) {
      ElMessage.success('圈次指令删除成功!')
      emit('refreshData')
    }
  } catch (error) {
    console.error('删除圈次指令失败:', error)
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.instruction-table {
  height: 100%;
  min-height: 0;
}
</style>
