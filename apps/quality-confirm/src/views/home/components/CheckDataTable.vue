<template>
  <div
    class="flex flex-1 flex-col rounded-lg border border-(--border-lighter) bg-(--fill-base) p-4 shadow-sm"
  >
    <div class="chart-title mb-4">
      <div class="title-bar"></div>
      <span class="text-[16px] font-bold text-(--text-primary)">
        待检查数据
      </span>
    </div>
    <div class="table-container min-h-0 flex-1 overflow-hidden">
      <vxe-table
        border="none"
        :data="data"
        height="auto"
        ref="Table"
        align="center"
        :row-config="{ isHover: true }"
        :virtual-y-config="{ enabled: true, gt: 0 }"
        size="medium"
        :header-cell-style="headerCellStyle"
        :cell-style="cellStyle"
      >
        <vxe-column title="序号" width="60" type="seq"></vxe-column>
        <vxe-column field="status" title="状态" width="100">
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
          title="流程策划"
          min-width="150"
          align="left"
        >
          <template #default="{ row }">
            <span>{{ row.processPlanName }} _ {{ row.executionTitle }}</span>
          </template>
        </vxe-column>
        <!-- <vxe-column field="type" title="待处理类型" width="120"></vxe-column> -->
        <vxe-column
          field="collectingFormCount"
          title="待签署数量"
          width="120"
        ></vxe-column>
      </vxe-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@quality/store'
import { VxeTableInstance } from 'vxe-table'

import { ref, watch } from 'vue'

import { Tag } from '@monorepo/ui'

const app = useAppStore()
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
const timer = ref<any>()
watch([() => app.containerSize.width], () => {
  clearTimeout(timer.value)
  timer.value = setTimeout(() => {
    Table.value?.recalculate(true)
  }, 200)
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

:deep(.vxe-table--header-wrapper) {
  background-color: var(--fill-light);
}
</style>
