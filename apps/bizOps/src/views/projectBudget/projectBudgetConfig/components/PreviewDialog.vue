<template>
  <Dialog
    v-model:visible="visible"
    title="预览编制效果"
    width="90%"
    top="4vh"
    :close-on-click-modal="false"
    destroy-on-close
    @close="handleClose"
  >
    <div class="preview-body">
      <p class="preview-tip">
        以下为当前模板在「预算编制」中的表格骨架（只读试看，不会保存数据）。
      </p>
      <div v-if="!budgetTemplateId" class="preview-empty">请先选择预算模板</div>
      <BudgetReportingTable
        v-else-if="visible"
        :budget-template-id="budgetTemplateId"
        mode="create"
        class="preview-table"
      />
    </div>
    <template #footer>
      <Button type="primary" @click="handleClose">关闭</Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { Button, Dialog } from '@monorepo/ui'

import BudgetReportingTable from '../../budgetreporting/components/BudgetReportingTable.vue'

const visible = ref(false)
const budgetTemplateId = ref<number | string | null>(null)

const open = (templateId: number | string) => {
  budgetTemplateId.value = templateId
  visible.value = true
}

const handleClose = () => {
  visible.value = false
  budgetTemplateId.value = null
}

defineExpose({ open })
</script>

<style lang="scss" scoped>
.preview-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: min(72vh, 780px);
  min-height: 420px;
}

.preview-tip {
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary);
}

.preview-empty {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
}

.preview-table {
  flex: 1;
  min-height: 0;
}
</style>
