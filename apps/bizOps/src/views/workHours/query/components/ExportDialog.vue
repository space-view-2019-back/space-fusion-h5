<template>
  <Dialog
    v-model:visible="visible"
    title="导出工时数据"
    width="620"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="export-body">
      <div class="field">
        <div class="field__label">工时上报时间</div>
        <el-date-picker
          v-model="form.dateRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :clearable="true"
          style="width: 100%"
        />
        <p class="field__hint">不选则导出最近 12 个工时上报时间（近一年）</p>
      </div>

      <div class="field">
        <div class="field__label">导出项目</div>
        <el-select
          v-model="form.projectCodes"
          multiple
          filterable
          collapse-tags
          collapse-tags-tooltip
          :max-collapse-tags="4"
          clearable
          placeholder="不选择则导出全部项目"
          style="width: 100%"
        >
          <el-option
            v-for="opt in projectOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
        <div class="field__actions">
          <el-button link type="primary" @click="selectAll">全选</el-button>
          <el-button link @click="form.projectCodes = []">清空</el-button>
        </div>
        <p class="field__hint">
          {{
            restored
              ? `已恢复上次选择（${form.projectCodes.length} 个项目），可直接导出`
              : '导出后会记住本次选择的项目，下次打开自动回显'
          }}
        </p>
      </div>
    </div>

    <template #footer>
      <Button @click="handleClose">取消</Button>
      <Button type="primary" :loading="exporting" @click="handleExport">
        导出
      </Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog } from '@monorepo/ui'

import { buildExportWorkbook, downloadWorkbook } from '../../excel/export'
import { listSheetsForRange } from '../../repository'
import type { WorkHoursSheet } from '../../types'
import { readExportPrefs, writeExportPrefs } from '../../utils'

interface SelectOption {
  label: string
  value: string
}

const props = defineProps<{
  projectOptions: SelectOption[]
}>()

const emit = defineEmits<{
  (e: 'exported'): void
}>()

const visible = ref(false)
const exporting = ref(false)
const restored = ref(false)

const form = ref<{
  dateRange: [string, string] | null
  projectCodes: string[]
}>({
  dateRange: null,
  projectCodes: [],
})

watch(
  () => visible.value,
  (isVisible) => {
    if (!isVisible) return
    const prefs = readExportPrefs()
    form.value = {
      dateRange: prefs.dateRange ?? null,
      projectCodes: prefs.projectCodes ?? [],
    }
    restored.value = !!prefs.projectCodes?.length
  }
)

const selectAll = () => {
  form.value.projectCodes = props.projectOptions.map((opt) => opt.value)
}

const handleClose = () => {
  visible.value = false
}

const handleExport = async () => {
  const sheets = listSheetsForRange(form.value.dateRange || undefined)
  if (!sheets.length) {
    ElMessage.warning('所选工时上报时间内没有可导出的工时数据')
    return
  }

  exporting.value = true
  try {
    for (const sheet of sheets) {
      const workbook = buildExportWorkbook(
        sheet.columns,
        sheet.rows,
        form.value.projectCodes,
        `${sheet.periodLabel}工时统计表`
      )
      await downloadWorkbook(workbook, `工时统计表-${sheet.period}.xlsx`)
    }
    writeExportPrefs({
      dateRange: form.value.dateRange || undefined,
      projectCodes: form.value.projectCodes,
    })
    ElMessage.success(`已导出 ${sheets.length} 个工时上报时间的数据`)
    visible.value = false
    emit('exported')
  } catch (error) {
    console.error('导出工时数据失败:', error)
    ElMessage.error('导出失败，请重试')
  } finally {
    exporting.value = false
  }
}

defineExpose({ open: () => (visible.value = true) })
</script>

<style lang="scss" scoped>
.export-body {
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

.field__actions {
  display: flex;
  gap: 4px;
  margin-top: 4px;
}

.field__hint {
  margin: 6px 0 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--text-regular);
}

/* 区间输入框文字左对齐，与其他筛选项保持一致 */
:deep(.el-range-input) {
  text-align: left;
}

/* 多选标签保持单行，超出部分隐藏，控件不被纵向撑高 */
:deep(.el-select__selection) {
  flex-wrap: nowrap;
  overflow: hidden;
}
</style>
