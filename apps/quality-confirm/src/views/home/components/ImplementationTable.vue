<template>
  <div
    class="flex flex-[1.5] flex-col rounded-lg border border-(--border-lighter) bg-(--fill-base) p-4 shadow-sm"
  >
    <div class="chart-title mb-4">
      <div class="title-bar"></div>
      <span class="text-[16px] font-bold text-(--text-primary)">
        型号实施情况统计
      </span>
    </div>
    <div class="min-h-0 flex-1 overflow-hidden" ref="tableRef">
      <vxe-table
        ref="Table"
        border="none"
        :data="data"
        :height="height"
        align="center"
        :style="{ width: `${width - 10}px` }"
        :row-config="{ isHover: true }"
        size="medium"
        :header-cell-style="headerCellStyle"
        :cell-style="cellStyle"
        :virtual-y-config="{ enabled: true, gt: 0 }"
      >
        <vxe-column type="seq" title="序号" width="60"></vxe-column>
        <vxe-column field="executionTitle" title="状态" width="100">
          <template #default="{ row }">
            <div v-if="row.approvalStatus === 0">
              <Tag type="warning" effect="plain" size="small">采集中</Tag>
            </div>
            <div v-if="row.approvalStatus === 1">
              <Tag type="success" effect="plain" size="small">已完成</Tag>
            </div>
            <div v-if="row.approvalStatus === 2">
              <Tag type="danger" effect="plain" size="small">已拒绝</Tag>
            </div>
          </template>
        </vxe-column>

        <vxe-column
          field="processPlanName"
          title="型号名称"
          min-width="150"
          align="left"
        ></vxe-column>

        <vxe-column
          field="executionTitle"
          title="策划标题"
          min-width="150"
          align="left"
        >
          <template #default="{ row }">
            <div>
              <Button
                size="small"
                link
                type="primary"
                @click="handleClick(row)"
              >
                {{ row.executionTitle }}
              </Button>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="completedNodeCount" title="节点" width="120">
          <template #default="{ row }">
            <span>{{ row.completedNodeCount }}/{{ row.totalNodeCount }}</span>
          </template>
        </vxe-column>
        <vxe-column field="completedFormCount" title="节点总小表" width="120">
          <template #default="{ row }">
            <span>{{ row.completedFormCount }}/{{ row.totalFormCount }}</span>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <InfoDialog
      v-model:visible="infoDialogVisible"
      :processPlanDefinition="processPlanDefinition"
    />
  </div>
</template>

<script setup lang="ts">
import {
  getExecutedCaseListApi,
  getProcessPlanExecutionNodeApprovalStatusDetailApi,
} from '@quality/api/process'
import { useAppStore } from '@quality/store'
import InfoDialog from '@quality/views/executedCase/components/InfoDialog.vue'
import { useElementSize } from '@vueuse/core'
import { VxeTableInstance } from 'vxe-table'

import { ref, watch } from 'vue'

import { Button, Tag } from '@monorepo/ui'

const app = useAppStore()
const tableRef = ref<HTMLElement>()
defineProps<{
  data: any[]
}>()

// 表格样式配置
const headerCellStyle = {
  background: 'var(--fill-light)',
  color: 'var(--text-regular)',
  fontWeight: '500',
}

const cellStyle = {
  color: 'var(--text-primary)',
}

const Table = ref<VxeTableInstance>()
const { height, width } = useElementSize(tableRef)
const timer = ref<any>()
watch([() => app.containerSize.width], () => {
  clearTimeout(timer.value)
  timer.value = setTimeout(() => {
    Table.value?.recalculate(true)
  }, 200)
})

const infoDialogVisible = ref(false)
const processPlanDefinition = ref<any>(null)
const handleClick = async (row: any) => {
  const res = await getProcessPlanExecutionNodeApprovalStatusDetailApi(
    row.processPlanExecutionId
  )
  if (res.status) {
    infoDialogVisible.value = true
    if (!res.info) {
      return
    }

    processPlanDefinition.value = {
      ...res.info,
      processPlanNodeList: res.info.processPlanNodeList.map((item: any) => ({
        ...item,
        processPlanNodeJoinList: item.processPlanNodeJoinList.map((j: any) => ({
          ...j,
          approveUserIdList: JSON.parse(j.approveUserIds),
          checkRecordUserIdList: JSON.parse(j.checkRecordUserIds),
          reviewUserIdList: JSON.parse(j.reviewUserIds),
        })),
      })),
    }
  }
}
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

.status-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 4px;

  &.completed {
    background-color: var(--success-color);
  }
}

:deep(.vxe-table--header-wrapper) {
  background-color: var(--fill-light);
}
</style>
