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
  getProjectEnumValue,
  PROJECT_CATEGORY_OPTIONS,
  PROJECT_TYPE_OPTIONS,
} from '@bizOps/constants/projectEnums'
import { useUserStore } from '@common/store'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage, type UploadUserFile } from 'element-plus'

import { Button, Dialog, UploadList } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

import { saveLocalProjectDraft } from './utils/projectDraftStorage'

const userStore = useUserStore()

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
  // Excel 填中文 label（或数字 code）→ 枚举 value，供下拉回显
  const projectCategory = getProjectEnumValue(
    PROJECT_CATEGORY_OPTIONS,
    row.projectCategory
  )
  const projectType = getProjectEnumValue(PROJECT_TYPE_OPTIONS, row.projectType)

  return {
    projectName: (row.projectName || '').trim(),
    projectNumber: '',
    projectType: projectType as unknown as number,
    projectCategory: projectCategory as unknown as number,
    userName: (row.userName || '').trim(),
    projectLeaderId: resolveUserIdByName(row.projectLeaderName),
    // 责任部门需在创建时人工选择
    responsibleDeptId: '',
    userInitialDemand: (row.userInitialDemand || '').trim(),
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
