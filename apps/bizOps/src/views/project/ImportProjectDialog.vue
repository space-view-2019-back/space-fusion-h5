<template>
  <Dialog
    v-model:visible="dialogVisible"
    width="560"
    title="导入项目"
    :close-on-click-modal="false"
    destroy-on-close
    @close="handleClose"
  >
    <div class="import-body">
      <p class="tip-text">
        上传项目模板文件后，解析结果将写入草稿箱，请在草稿中编辑并手动提交。
      </p>
      <UploadList
        v-model:file-list="fileList"
        tip="支持 xlsx、xls、csv 格式"
        :types="['.xlsx', '.xls', '.csv']"
        :limit="1"
        :single="true"
      />
    </div>

    <template #footer>
      <Button @click="handleClose">取消</Button>
      <Button type="primary" :loading="loading" @click="handleConfirm">
        确定
      </Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import {
  importProjectApi,
  ProjectFormData,
  ProjectImportRowVO,
} from '@bizOps/api/project'
import {
  BUSINESS_TYPE_OPTIONS,
  PROJECT_DICT_LABELS,
  PROJECT_TYPE_ATTR_OPTIONS,
} from '@bizOps/constants/projectEnums'
import { useUserStore } from '@common/store'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage, type UploadUserFile } from 'element-plus'

import { Button, Dialog, UploadList } from '@monorepo/ui'

import { useCustomDictStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { saveLocalProjectDraft } from './utils/projectDraftStorage'

const userStore = useUserStore()
const customDictStore = useCustomDictStore()

const dialogVisible = ref(false)
const loading = ref(false)
const fileList = ref<UploadUserFile[]>([])

const handleClose = () => {
  dialogVisible.value = false
  fileList.value = []
}

/** 按姓名匹配用户 ID（用户树叶子节点） */
const resolveUserIdByName = (name?: string): string => {
  const keyword = (name || '').trim()
  if (!keyword) return ''

  const stack = [...(userStore.userList as any[])]
  while (stack.length) {
    const node = stack.pop()
    if (!node) continue
    if (Array.isArray(node.children) && node.children.length) {
      stack.push(...node.children)
      continue
    }
    if (String(node.label || '').trim() === keyword) {
      return String(node.value ?? '')
    }
  }
  return ''
}

/** 导入行 → 项目表单草稿数据 */
const mapImportRowToFormData = (row: ProjectImportRowVO): ProjectFormData => {
  const projectTypeRaw = row.projectType
  const projectTypeNum =
    projectTypeRaw === undefined || projectTypeRaw === null || projectTypeRaw === ''
      ? undefined
      : Number(projectTypeRaw)

  const taskSourceList =
    Array.isArray(row.taskSourceList) && row.taskSourceList.length
      ? row.taskSourceList.map((item) => String(item || '').trim()).filter(Boolean)
      : ['']

  // Excel 填中文 label → 字典 value，供下拉回显
  const businessType = customDictStore.getDictValueByLabel(
    'businessType',
    row.businessType,
    BUSINESS_TYPE_OPTIONS
  )
  const projectTypeAttr = customDictStore.getDictValueByLabel(
    'projectTypeAttr',
    row.projectTypeAttr,
    PROJECT_TYPE_ATTR_OPTIONS
  )

  return {
    creationDate: row.creationDate || '',
    projectName: (row.projectName || '').trim(),
    projectNumber: (row.projectNumber || '').trim(),
    projectType: (Number.isNaN(projectTypeNum as number)
      ? undefined
      : projectTypeNum) as unknown as number,
    businessType: businessType as unknown as number,
    projectTypeAttr: projectTypeAttr as unknown as number,
    projectCategory: undefined as unknown as number,
    establishmentBasis: (row.establishmentBasis || '').trim(),
    taskSourceList: taskSourceList.length ? taskSourceList : [''],
    undertakingUnit: (row.undertakingUnit || '').trim(),
    projectLeaderId: resolveUserIdByName(row.projectLeaderName),
    fundingChannel: (row.fundingChannel || '').trim(),
    budgetEstimate: row.budgetEstimate as unknown as number,
    estimatedTotalCost: row.estimatedTotalCost as unknown as number,
    reservedCost: row.reservedCost,
    reservedCostCalc: undefined,
    devStartDate: row.devStartDate || '',
    devEndDate: row.devEndDate || '',
    devDurationDays: row.devDurationDays,
    devDurationDaysCalc: undefined,
    deliverables: (row.deliverables || '').trim(),
    startTime: row.startTime || '',
    schedulePlan: (row.schedulePlan || '').trim(),
    otherNotes: (row.otherNotes || '').trim(),
    attachmentList: [],
    // 保留姓名原文，便于负责人未匹配时人工核对
    projectLeaderName: (row.projectLeaderName || '').trim(),
  } as ProjectFormData
}

const handleConfirm = async () => {
  if (!fileList.value.length) {
    ElMessage.warning('请上传文件')
    return
  }

  const file = fileList.value[0]?.raw
  if (!file) {
    ElMessage.warning('请重新选择文件')
    return
  }

  loading.value = true
  try {
    if (!userStore.userList?.length) {
      await userStore.getUserListAndMap()
    }
    await customDictStore.loadCustomDictList(PROJECT_DICT_LABELS)

    const { status, info } = await importProjectApi(file)
    if (!status) return

    const rows = Array.isArray(info) ? info : []
    if (!rows.length) {
      ElMessage.warning('未解析到可导入的项目数据')
      return
    }

    let savedCount = 0
    rows.forEach((row, index) => {
      const formData = mapImportRowToFormData(row)
      const projectName =
        formData.projectName || `导入项目_行${row.rowNum ?? index + 1}`
      formData.projectName = projectName
      saveLocalProjectDraft({
        projectName,
        projectData: JSON.stringify(formData),
        sourceType: 'import',
      })
      savedCount += 1
    })

    ElMessage.success(`已导入 ${savedCount} 条项目到草稿箱`)
    handleClose()
    eventbus.$emit('openProjectDraftDialog')
  } catch (error) {
    console.error('导入项目失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  eventbus.$on('openImportProjectDialog', () => {
    dialogVisible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('openImportProjectDialog')
})
</script>

<style lang="scss" scoped>
.import-body {
  padding: 8px 4px 4px;
}

.tip-text {
  margin: 0 0 12px;
  color: var(--text-regular);
  font-size: 13px;
  line-height: 1.5;
}
</style>
