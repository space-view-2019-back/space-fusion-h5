<template>
  <div class="table-container" ref="tableContainer">
    <vxe-table
      stripe
      border="inner"
      show-overflow
      show-header-overflow
      ref="xTable"
      height="100%"
      :data="tableData"
      :row-config="{ isCurrent: true, isHover: true, useKey: true, height: 60 }"
      :column-config="{ resizable: true }"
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
      <vxe-column type="checkbox" width="60" fixed="left" />
      <vxe-column type="seq" width="70" fixed="left" title="序号" />
      <vxe-column field="modelName" title="型号名称" min-width="150" />
      <vxe-column field="subsystemName" title="分系统名称" min-width="200" />
      <vxe-column field="deviceName" title="设备名称" min-width="200" />
      <vxe-column field="quantity" title="数量" min-width="100" />
      <vxe-column field="status" title="状态" width="160">
        <template #default="{ row }">
          <Tag type="primary" effect="plain" v-if="row.status">
            {{ getStatusName(row.status) }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="remark" title="备注" min-width="200" />
      <vxe-column field="createAt" title="创建时间" min-width="180" />
      <vxe-column field="updateAt" title="更新时间" min-width="180" />
      <vxe-column title="操作" min-width="200" fixed="right">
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
      <Button type="danger" plain @click="handleBatchDelete">
        批量删除 ({{ selectedRowIds.length }})
      </Button>
    </div>
    <Pagination
      v-model:current="current"
      v-model:page-size="pageSize"
      :total="total"
      :page-sizes="[10, 20, 30, 50]"
      @change="updateTable"
    />
  </div>
</template>

<script lang="ts" setup>
import {
  batchDeleteModelSubsystemDeviceApi,
  deleteModelSubsystemDeviceApi,
  getModelSubsystemDevicePageApi,
  StatusEnum,
} from '@quality/api/wave/modelSubsystemDevice'
import eventbus from '@quality/utils/eventbus'
import { VxeTableInstance } from 'vxe-table'

import { computed, onMounted, onUnmounted, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Pagination, Tag } from '@monorepo/ui'

const props = defineProps<{
  modelList: any[]
  subsystemList: any[]
  deviceList: any[]
  modelSubsystemList: any[]
}>()

const getStatusName = (status: StatusEnum) => {
  const statusMap = {
    [StatusEnum.A]: 'A类设备',
    [StatusEnum.B]: 'B类设备',
    [StatusEnum.C]: 'C类设备',
    [StatusEnum.D]: 'D类设备',
    [StatusEnum.E_A]: 'E类设备-A类设备组合',
    [StatusEnum.E_B]: 'E类设备-B类设备组合',
    [StatusEnum.E_C]: 'E类设备-C类设备组合',
    [StatusEnum.E_D]: 'E类设备-D类设备组合',
  }
  return statusMap[status] || ''
}

const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()

const current = ref(1)
const pageSize = ref(20)
const total = ref(0)

const searchParams = ref<any>({})

onMounted(async () => {
  eventbus.$on('queryModelSubsystemDeviceTable', async () => {
    await updateTable()
  })
  eventbus.$on('searchModelSubsystemDevice', (params: any) => {
    searchParams.value = params
    current.value = 1
    updateTable()
  })
  await updateTable()
})

onUnmounted(() => {
  eventbus.$off('queryModelSubsystemDeviceTable')
  eventbus.$off('searchModelSubsystemDevice')
})

/**
 * 更新表格数据
 */
const tableLoading = ref(false)
const tableData = ref<any[]>([])
const updateTable = async () => {
  tableLoading.value = true
  try {
    const { status, info } = await getModelSubsystemDevicePageApi({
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
 * 编辑关联
 */
const handleEdit = (row: any) => {
  eventbus.$emit('openModelSubsystemDeviceDialog', { row, mode: 'modify' })
}

/**
 * 删除关联
 */
const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确认删除型号【${row.modelName}】与设备【${row.deviceName}】的关联吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    const { status } = await deleteModelSubsystemDeviceApi(row.id)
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
    ElMessage.warning('请选择要删除的关联')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确认删除选中的 ${selectedRowIds.value.length} 个关联吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    const { status } = await batchDeleteModelSubsystemDeviceApi(
      selectedRowIds.value
    )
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
