<template>
  <div class="table-container" ref="tableContainer">
    <vxe-table
      border="none"
      show-overflow
      show-header-overflow
      ref="xTable"
      height="100%"
      :data="tableData"
      :row-config="{ isCurrent: true, isHover: true, useKey: true, height: 40 }"
      :loading="tableLoading"
      :sort-config="{ trigger: 'cell' }"
      :checkbox-config="{
        highlight: true,
        checkMethod: ({ row }: any) => !row.delFlag,
      }"
      align="center"
      @checkbox-change="handleCheckboxChange"
      @checkbox-all="handleCheckboxAll"
    >
      <vxe-column type="checkbox" width="50" fixed="left" />

      <vxe-column type="seq" width="70" fixed="left" title="序号" />
      <vxe-column title="用户" min-width="120">
        <template #default="{ row }">
          <Tag type="primary" effect="plain">
            {{ userStore.idNicknameMap[row.userId] }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column title="型号名称" field="modelName" min-width="200" />
      <vxe-column title="角色名称" field="roleName" min-width="200" />
      <vxe-column field="createAt" title="创建时间" min-width="180" />
      <vxe-column field="updateAt" title="更新时间" min-width="180" />
      <vxe-column title="操作" width="200" fixed="right">
        <template #default="{ row }">
          <Button type="primary" link @click="handleEdit(row)">编辑</Button>
          <Button
            type="danger"
            link
            @click="handleDelete(row)"
            v-if="!row.delFlag"
          >
            删除
          </Button>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
  <div class="pagination-container">
    <div class="batch-actions" v-if="selectedRowIds.length > 0">
      <Button type="danger" plain @click="handleBatchDelete" size="small">
        批量删除 ({{ selectedRowIds.length }})
      </Button>
    </div>
    <Pagination
      v-model:current="current"
      v-model:page-size="pageSize"
      :total="total"
      :page-sizes="[10, 20, 30, 50]"
      @change="updateTable"
      size="small"
    />
  </div>
</template>

<script lang="ts" setup>
import {
  batchDeleteModelRoleUserApi,
  deleteModelRoleUserApi,
  getModelRoleUserPageApi,
} from '@quality/api/wave/modelRoleUser'
import eventbus from '@quality/utils/eventbus'
import { VxeTableInstance } from 'vxe-table'

import { onMounted, onUnmounted, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Pagination, Tag } from '@monorepo/ui'

const props = defineProps<{
  userStore: any
}>()

const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()

const current = ref(1)
const pageSize = ref(20)
const total = ref(0)

const searchParams = ref<any>({})

onMounted(async () => {
  eventbus.$on('queryModelRoleUserTable', async () => {
    await updateTable()
  })
  eventbus.$on('searchModelRoleUser', (params: any) => {
    searchParams.value = params
    current.value = 1
    updateTable()
  })
  await updateTable()

  eventbus.$on('modelRoleUserRefresh', async () => {
    await updateTable()
  })
})

onUnmounted(() => {
  eventbus.$off('queryModelRoleUserTable')
  eventbus.$off('searchModelRoleUser')
  eventbus.$off('modelRoleUserRefresh')
})

/**
 * 更新表格数据
 */
const tableLoading = ref(false)
const tableData = ref<any[]>([])
const updateTable = async () => {
  tableLoading.value = true
  try {
    const { status, info } = await getModelRoleUserPageApi({
      current: current.value,
      size: pageSize.value,
      ...searchParams.value,
    })
    if (status) {
      tableData.value = info?.records || []
      total.value = info?.total || 0
      selectedRowIds.value = []
    }
  } finally {
    tableLoading.value = false
  }
}

/**
 * 编辑型号角色用户
 */
const handleEdit = (row: any) => {
  eventbus.$emit('openModelRoleUserDialog', { row, mode: 'modify' })
}

/**
 * 删除型号角色用户
 */
const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确认删除用户【${props.userStore.idNicknameMap[row.userId]}】与型号【${row.modelName}】角色【${row.roleName}】的绑定吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    const { status } = await deleteModelRoleUserApi(row.id)
    if (status) {
      ElMessage.success('删除成功')
      await updateTable()
    }
  } catch {
    // 用户取消
  }
}

/**
 * 批量删除
 */
const selectedRowIds = ref<string[]>([])
const handleCheckboxChange = ({ records }: any) => {
  selectedRowIds.value = records.map((row: any) => row.id)
}

const handleCheckboxAll = ({ records }: any) => {
  selectedRowIds.value = records.map((row: any) => row.id)
}

const handleBatchDelete = async () => {
  if (selectedRowIds.value.length === 0) {
    ElMessage.warning('请选择要删除的型号角色用户')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确认删除选中的 ${selectedRowIds.value.length} 个型号角色用户吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    const { status } = await batchDeleteModelRoleUserApi(selectedRowIds.value)
    if (status) {
      ElMessage.success('批量删除成功')
      selectedRowIds.value = []
      xTable.value?.clearCheckboxRow()
      await updateTable()
    }
  } catch {
    // 用户取消
  }
}
</script>

<style lang="scss" scoped>
.table-container {
  flex: 1;
  overflow: hidden;
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  margin-top: 8px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  padding: 8px;
  background-color: var(--fill-dark);
}

.batch-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-right: 32px;
}
</style>
