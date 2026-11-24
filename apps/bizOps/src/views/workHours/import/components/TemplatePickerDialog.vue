<template>
  <Dialog
    v-model:visible="visible"
    title="下载导入模板"
    width="560"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="picker">
      <div class="field">
        <div class="field__label">模板包含的项目</div>
        <el-select
          v-model="projectCodes"
          multiple
          filterable
          collapse-tags
          collapse-tags-tooltip
          :max-collapse-tags="3"
          placeholder="不选则包含全部项目"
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
          <el-button link @click="clearAll">清空</el-button>
        </div>
        <p class="field__hint">
          模板会按所选项目生成列，填写后可直接回传导入；未选择项目时按全部项目生成
        </p>
      </div>
    </div>

    <template #footer>
      <Button @click="handleClose">取消</Button>
      <Button type="primary" :loading="downloading" @click="handleDownload">
        下载模板
      </Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Dialog } from '@monorepo/ui'

import { buildExportWorkbook, downloadWorkbook } from '../../excel/export'
import { getLatestSheet, listProjects } from '../../repository'
import {
  downloadTemplateFile,
  readTemplateProjects,
  writeTemplateProjects,
} from '../../utils'

interface ProjectOption {
  label: string
  value: string
}

const visible = ref(false)
const downloading = ref(false)
const projectCodes = ref<string[]>([])
const projectOptions = ref<ProjectOption[]>([])

const open = () => {
  projectCodes.value = readTemplateProjects()
  projectOptions.value = listProjects().map((item) => ({
    label: item.name ? `${item.code} ${item.name}` : item.code,
    value: item.code,
  }))
  visible.value = true
}

const selectAll = async () => {
  try {
    await ElMessageBox.confirm(
      `确认选择全部 ${projectOptions.value.length} 个项目？`,
      '全选项目',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
    )
  } catch {
    return
  }
  projectCodes.value = projectOptions.value.map((item) => item.value)
}

const clearAll = async () => {
  try {
    await ElMessageBox.confirm(
      '清空后模板将按全部项目生成，确认清空已选项目？',
      '清空项目',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
    )
  } catch {
    return
  }
  projectCodes.value = []
}

const handleClose = () => {
  visible.value = false
}

const handleDownload = async () => {
  const sheet = getLatestSheet()
  if (!sheet) {
    downloadTemplateFile()
    visible.value = false
    ElMessage.success('模板已下载')
    return
  }
  downloading.value = true
  try {
    const workbook = buildExportWorkbook(
      sheet.columns,
      [],
      projectCodes.value,
      '____年__月__日-____年__月__日工时统计表'
    )
    await downloadWorkbook(workbook, '项目工时表模板.xlsx')
    writeTemplateProjects(projectCodes.value)
    visible.value = false
    ElMessage.success('模板已下载')
  } catch (error) {
    console.error('生成工时表模板失败:', error)
    ElMessage.error('模板生成失败，请重试')
  } finally {
    downloading.value = false
  }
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

/* 多选标签保持单行，超出部分隐藏 */
:deep(.el-select__selection) {
  flex-wrap: nowrap;
  overflow: hidden;
}
</style>
