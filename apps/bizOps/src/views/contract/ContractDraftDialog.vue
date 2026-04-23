<template>
  <Dialog
    v-model:visible="dialogVisible"
    width="980"
    title="合同草稿"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="draft-dialog-body">
      <div class="toolbar">
        <Input
          v-model="searchForm.contractName"
          placeholder="请输入合同名称"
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
          <vxe-column field="contractName" title="合同名称" min-width="260" />
          <vxe-column field="createdAt" title="创建时间" min-width="180" />
          <vxe-column field="updatedAt" title="更新时间" min-width="180" />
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
  batchDeleteContractDraftApi,
  ContractDraftItem,
  getContractDraftPageApi,
} from '@bizOps/api/contract'

import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Dialog, Input, Pagination } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

const dialogVisible = ref(false)
const loading = ref(false)
const deleteLoading = ref(false)
const current = ref(1)
const pageSize = ref(10)
const total = ref(0)
const tableData = ref<ContractDraftItem[]>([])
const selectedRows = ref<ContractDraftItem[]>([])

const searchForm = reactive({
  contractName: '',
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
    const params = {
      current: current.value || undefined,
      size: pageSize.value || undefined,
      contractName: searchForm.contractName || undefined,
    }
    const { status, info } = await getContractDraftPageApi(params)
    if (status) {
      tableData.value = (info.records || []).map((item) => ({
        ...item,
        createdAt: item.createdAt || item.createTime || '',
        updatedAt: item.updatedAt || item.updateTime || '',
      }))
      total.value = info.total || 0
      selectedRows.value = []
    }
  } finally {
    loading.value = false
  }
}

const handleSearch = async () => {
  if (loading.value) return
  current.value = 1
  await getDraftList()
}

const handleReset = async () => {
  if (loading.value) return
  searchForm.contractName = ''
  current.value = 1
  await getDraftList()
}

const handleEdit = (row: ContractDraftItem) => {
  if (!row.contractData) {
    ElMessage.warning('该草稿缺少合同数据，无法编辑')
    return
  }
  try {
    const draftData = JSON.parse(row.contractData)
    dialogVisible.value = false
    eventbus.$emit('openCreateContractDialog', {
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
  records: ContractDraftItem[]
}) => {
  selectedRows.value = records || []
}

const executeBatchDelete = async (rows: ContractDraftItem[]) => {
  const ids = rows.map((item) => item.id)

  if (!ids.length) {
    ElMessage.warning('未获取到有效草稿ID')
    return
  }

  deleteLoading.value = true
  try {
    const { status } = await batchDeleteContractDraftApi({ ids })
    if (status) {
      ElMessage.success('删除成功')
      // 当前页被删空时，自动回到上一页，避免看起来“没刷新”
      if (tableData.value.length && ids.length >= tableData.value.length) {
        current.value = Math.max(1, current.value - 1)
      }
      selectedRows.value = []
      await getDraftList(true)
    }
  } finally {
    deleteLoading.value = false
  }
}

const handleDelete = async (row: ContractDraftItem) => {
  try {
    await ElMessageBox.confirm(
      `确定删除草稿【${row.contractName || row.id}】吗？`,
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
  eventbus.$on('openContractDraftDialog', async () => {
    dialogVisible.value = true
    current.value = 1
    pageSize.value = 10
    await getDraftList()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('openContractDraftDialog')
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
