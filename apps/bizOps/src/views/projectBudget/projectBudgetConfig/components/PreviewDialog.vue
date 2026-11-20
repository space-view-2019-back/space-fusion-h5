<template>
  <Dialog
    v-model:visible="visible"
    title="预览编制效果"
    fullscreen
    :close-on-click-modal="false"
    destroy-on-close
    @close="handleClose"
  >
    <div class="preview-body">
      <div class="preview-toolbar">
        <p class="preview-tip">
          模板只维护一级科目；二级明细由填报人自定义（如星敏感器），不进模板。
          下表按当前年度展示编制表头骨架（上年/本年），只读。
        </p>
        <div class="preview-year">
          <span>预算年度</span>
          <InputNumber
            v-model="budgetYear"
            :min="2000"
            :max="2100"
            :controls="true"
            style="width: 140px"
          />
        </div>
      </div>

      <div v-if="!budgetTemplateId" class="preview-empty">请先选择预算模板</div>
      <BudgetReportingTable
        v-else-if="visible && budgetTemplateId"
        :key="`preview-${budgetTemplateId}-${budgetYear}`"
        :budget-template-id="budgetTemplateId"
        :budget-year="budgetYear"
        mode="preview"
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

import { Button, Dialog, InputNumber } from '@monorepo/ui'

import BudgetReportingTable from '../../budgetreporting/components/BudgetReportingTable.vue'

const visible = ref(false)
const budgetTemplateId = ref<number | string | null>(null)
const budgetYear = ref(new Date().getFullYear())

const open = (templateId: number | string) => {
  budgetTemplateId.value = templateId
  budgetYear.value = new Date().getFullYear()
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
  height: calc(100vh - 120px);
  min-height: 0;
  color: var(--text-primary);
  background: var(--bg-page);
}

:deep(.el-dialog__body) {
  height: calc(100vh - 120px);
  overflow: hidden;
  padding: 16px 20px;
  background: var(--bg-page);
}

.preview-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.preview-tip {
  flex: 1;
  min-width: 240px;
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--text-regular);
}

.preview-year {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-regular);
}

.preview-empty {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  color: var(--text-regular);
}

.preview-table {
  flex: 1;
  min-height: 0;
}
</style>
