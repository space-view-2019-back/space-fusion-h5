<template>
  <Dialog
    v-model:visible="visible"
    title="选择工时表文件导入"
    width="520"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="picker">
      <div class="field">
        <div class="field__label">工时上报时间</div>
        <el-date-picker
          v-model="period"
          type="month"
          value-format="YYYY-MM"
          placeholder="选择工时上报时间"
          :cell-class-name="monthCellClass"
          style="width: 100%"
        />
        <p class="field__hint">
          导入的数据按所选工时上报时间归档，与文件内的周期不一致时会给出提示
        </p>
      </div>

      <div class="field">
        <div class="field__label">工时表文件</div>
        <input
          ref="fileInput"
          type="file"
          accept=".xlsx"
          class="file-input"
          @change="handleFileInput"
        />
        <div class="file-row">
          <el-button @click="pickFile">选择文件</el-button>
          <span v-if="fileName" class="file-name">{{ fileName }}</span>
        </div>
      </div>
    </div>

    <template #footer>
      <Button @click="handleClose">取消</Button>
      <Button
        type="primary"
        :disabled="!period || !file"
        @click="handleConfirm"
      >
        下一步
      </Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { Button, Dialog } from '@monorepo/ui'

import { listImportedPeriods } from '../../repository'

const visible = ref(false)
const period = ref('')
const file = ref<File | null>(null)
const fileName = ref('')
const fileInput = ref<HTMLInputElement>()
const importedPeriods = ref<{ period: string; label: string }[]>([])

const emit = defineEmits<{
  (e: 'confirm', payload: { period: string; file: File }): void
}>()

const pickFile = () => {
  fileInput.value?.click()
}

const monthCellClass = (cellDate: Date) => {
  const key = `${cellDate.getFullYear()}-${String(cellDate.getMonth() + 1).padStart(2, '0')}`
  return importedPeriods.value.some((item) => item.period === key)
    ? 'is-imported-month'
    : ''
}

const handleFileInput = (event: Event) => {
  const input = event.target as HTMLInputElement
  const raw = input.files?.[0]
  input.value = ''
  file.value = raw ?? null
  fileName.value = raw?.name ?? ''
}

const handleClose = () => {
  visible.value = false
}

const handleConfirm = () => {
  if (!period.value || !file.value) return
  emit('confirm', { period: period.value, file: file.value })
  visible.value = false
}

const open = () => {
  period.value = ''
  file.value = null
  fileName.value = ''
  importedPeriods.value = listImportedPeriods()
  visible.value = true
}

defineExpose({ open })
</script>

<style lang="scss" scoped>
.picker {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 4px 2px;
}

.field__label {
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.field__hint {
  margin: 6px 0 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--text-regular);
}

/* 月份选择面板上标记已导入的月份（面板 teleport 到 body，需全局样式） */
:global(.el-month-table td.is-imported-month .el-date-table-cell__text) {
  color: var(--success-color);
  font-weight: 700;
  text-decoration: underline;
  text-decoration-style: dotted;
  text-underline-offset: 3px;
}

.file-input {
  display: none;
}

.file-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.file-name {
  font-size: 13px;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
