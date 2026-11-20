<template>
  <Dialog
    v-model:visible="dialogVisible"
    width="980"
    title="项目草稿"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="draft-dialog-body">
      <div class="toolbar">
        <Input
          v-model="searchForm.projectName"
          placeholder="请输入项目名称"
          clearable
          class="search-input"
          @keyup.enter="handleSearch"
        />
        <Button type="primary" @click="handleSearch">查询</Button>
        <Button
          type="danger"
          v-if="selectedRows.length || loading"
          :loading="deleteLoading"
          @click="handleBatchDelete"
        >
          批量删除( {{ selectedRows.length }} )
        </Button>
      </div>

      <div class="table-wrap">
        <vxe-table
          :data="tableData"
          :loading="loading"
          border
          stripe
          align="center"
          show-overflow
          height="420"
          row-id="id"
          @checkbox-change="handleCheckboxChange"
          @checkbox-all="handleCheckboxChange"
        >
          <vxe-column type="checkbox" width="56" />
          <vxe-column type="seq" title="序号" width="70" />
          <vxe-column field="projectName" title="项目名称" min-width="220" />
          <vxe-column title="类型" width="90">
            <template #default="{ row }">
              <Tag
                size="small"
                :type="row.sourceType === 'import' ? 'warning' : 'info'"
              >
                {{ getProjectDraftSourceLabel(row.sourceType) }}
              </Tag>
            </template>
          </vxe-column>
          <vxe-column field="createdAt" title="创建时间" min-width="170" />
          <vxe-column field="updatedAt" title="更新时间" min-width="170" />
          <vxe-column title="操作" width="140" fixed="right">
            <template #default="{ row }">
              <Button type="primary" link @click="handleEdit(row)">编辑</Button>
              <Button type="danger" link @click="handleDelete(row)">
                删除
              </Button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>

      <div class="pagination-container">
        <Pagination
          v-model:current-page="current"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 30]"
          @change="getDraftList"
        />
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import {
  batchDeleteLocalProjectDraft,
  getLocalProjectDraftPage,
  getProjectDraftSourceLabel,
  LocalProjectDraft,
} from './utils/projectDraftStorage'

import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Dialog, Input, Pagination, Tag } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

const dialogVisible = ref(false)
const loading = ref(false)
const deleteLoading = ref(false)
const current = ref(1)
const pageSize = ref(10)
const total = ref(0)
const tableData = ref<LocalProjectDraft[]>([])
const selectedRows = ref<LocalProjectDraft[]>([])

const searchForm = reactive({
  projectName: '',
})

const getDraftList = async (
  currentPageOrForce?: number | boolean,
  _pageSize?: number
) => {
  const force =
    typeof currentPageOrForce === 'boolean' ? currentPageOrForce : false
  if (loading.value && !force) return
  loading.value = true
  try {
    const info = getLocalProjectDraftPage({
      current: current.value || undefined,
      size: pageSize.value || undefined,
      projectName: searchForm.projectName || undefined,
    })
    tableData.value = info.records || []
    total.value = info.total || 0
    selectedRows.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = async () => {
  if (loading.value) return
  current.value = 1
  await getDraftList()
}

const handleEdit = (row: LocalProjectDraft) => {
  if (!row.projectData) {
    ElMessage.warning('该草稿缺少项目数据，无法编辑')
    return
  }
  try {
    const draftData = JSON.parse(row.projectData)
    dialogVisible.value = false
    eventbus.$emit('openCreateProjectDialog', {
      mode: 'create',
      row: draftData,
      draftId: row.id,
    })
  } catch (error) {
    ElMessage.error('草稿数据解析失败')
  }
}

const handleCheckboxChange = ({
  records,
}: {
  records: LocalProjectDraft[]
}) => {
  selectedRows.value = records || []
}

const executeBatchDelete = async (rows: LocalProjectDraft[]) => {
  const ids = rows.map((item) => item.id)

  if (!ids.length) {
    ElMessage.warning('未获取到有效草稿ID')
    return
  }

  deleteLoading.value = true
  try {
    batchDeleteLocalProjectDraft(ids)
    ElMessage.success('删除成功')
    if (tableData.value.length && ids.length >= tableData.value.length) {
      current.value = Math.max(1, current.value - 1)
    }
    selectedRows.value = []
    await getDraftList(true)
  } finally {
    deleteLoading.value = false
  }
}

const handleDelete = async (row: LocalProjectDraft) => {
  try {
    await ElMessageBox.confirm(
      `确定删除草稿【${row.projectName || row.id}】吗？`,
      '提示',
      {
        type: 'warning',
        confirmButtonText: '确定',
        cancelButtonText: '取消',
      }
    )
    await executeBatchDelete([row])
  } catch (error) {
    // 取消不处理
  }
}

const handleBatchDelete = async () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先勾选要删除的草稿')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定批量删除已选中的 ${selectedRows.value.length} 条草稿吗？`,
      '提示',
      {
        type: 'warning',
        confirmButtonText: '确定',
        cancelButtonText: '取消',
      }
    )
    await executeBatchDelete(selectedRows.value)
  } catch (error) {
    // 取消不处理
  }
}

onMounted(() => {
  eventbus.$on('openProjectDraftDialog', async () => {
    dialogVisible.value = true
    current.value = 1
    pageSize.value = 10
    await getDraftList()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('openProjectDraftDialog')
})
</script>

<style scoped lang="scss">
.draft-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-input {
  width: 280px;
}

.table-wrap {
  min-height: 0;
}

.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding-top: 4px;
}
</style>
