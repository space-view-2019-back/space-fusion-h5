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
        上传项目模板文件后，后端解析并直接保存到项目列表；模板里没有的字段保持为空。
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
      <Button type="primary" :loading="importing" @click="handleImport">
        导入
      </Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { batchSaveProjectApi, importProjectApi } from '@bizOps/api/project'
import { PROJECT_TYPE_CODE } from '@bizOps/constants/projectEnums'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage, type UploadUserFile } from 'element-plus'

import { Button, Dialog, UploadList } from '@monorepo/ui'

import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { useProjectDeptOptions } from './utils/deptOptions'
import {
  buildDeptIdByNameMap,
  buildUserIdByNameMap,
  mapImportRows,
  SkippedImportRow,
} from './utils/projectImport'
import { useProjectMenu } from './utils/useProjectMenu'

const userStore = useUserStore()
const { getDeptIdByUser } = useProjectDeptOptions()
const projectMenu = useProjectMenu()

/** 导入的项目类型：所在菜单决定，市场开拓页导入为开拓项目 */
const projectType = computed(
  () => projectMenu.value?.projectType ?? PROJECT_TYPE_CODE.EXPLORE
)

const dialogVisible = ref(false)
const importing = ref(false)
const fileList = ref<UploadUserFile[]>([])

const handleClose = () => {
  dialogVisible.value = false
  fileList.value = []
}

/** 未导入行的原因文案 */
const describeSkipped = (skipped: SkippedImportRow[]) => {
  const details = skipped
    .slice(0, 3)
    .map(
      (item) =>
        `第 ${item.rowNum ?? '-'} 行${item.projectName ? `（${item.projectName}）` : ''}缺少${item.missing.join('、')}`
    )
  const rest = skipped.length - details.length
  return (
    details.join('；') + (rest > 0 ? `；另有 ${rest} 行同样缺少必填字段` : '')
  )
}

/** 解析模板并直接落库，导入的项目随即出现在项目列表 */
const handleImport = async () => {
  const file = fileList.value[0]?.raw
  if (!file) {
    ElMessage.warning('请上传文件')
    return
  }

  importing.value = true
  try {
    if (!userStore.userList?.length) {
      await userStore.getUserListAndMap()
    }
    if (!userStore.deptList?.length) {
      await userStore.getDeptList()
    }

    const { status, info } = await importProjectApi(file, projectType.value)
    if (!status) return

    const importRows = Array.isArray(info) ? info : []
    if (!importRows.length) {
      ElMessage.warning('未解析到可导入的项目数据')
      return
    }

    const { rows, skipped } = mapImportRows(importRows, projectType.value, {
      userIdByName: buildUserIdByNameMap(userStore.userList as any[]),
      deptIdByName: buildDeptIdByNameMap(userStore.deptList as any[]),
      deptIdByUser: getDeptIdByUser,
    })

    if (!rows.length) {
      ElMessage.warning(`没有可导入的数据行：${describeSkipped(skipped)}`)
      return
    }

    const { status: saved, info: savedIds } = await batchSaveProjectApi(
      rows,
      projectType.value
    )
    if (!saved) return

    const savedCount = Array.isArray(savedIds) ? savedIds.length : rows.length
    ElMessage.success(`已导入 ${savedCount} 条项目`)
    if (skipped.length) {
      ElMessage.warning(
        `${skipped.length} 行未导入：${describeSkipped(skipped)}`
      )
    }

    handleClose()
    eventbus.$emit('searchProject')
  } catch (error) {
    console.error('导入项目失败:', error)
  } finally {
    importing.value = false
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
