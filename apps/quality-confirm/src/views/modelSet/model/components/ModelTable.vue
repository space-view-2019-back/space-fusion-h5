<template>
  <div class="table-container" ref="tableContainer">
    <vxe-table
      v-bind="tableProps"
      :data="tableData"
      :loading="tableLoading"
      ref="xTable"
      :checkbox-config="{
        highlight: true,
        checkMethod: ({ row }: any) => row.type === 'model' && !row.delFlag,
      }"
      align="center"
      show-overflow
      @checkbox-change="handleCheckboxChange"
      @checkbox-all="handleCheckboxAll"
      :row-class-name="rowClassName"
    >
      <vxe-column type="checkbox" width="50" fixed="left" />
      <vxe-column type="seq" width="120" fixed="left" title="序号" tree-node />

      <!-- 名称列（树形节点） -->
      <vxe-column field="name" title="名称" min-width="250" align="left">
        <template #default="{ row }">
          <span>
            <template v-if="row.type === 'model'">
              {{ row.modelName }}
            </template>
            <template v-else-if="row.type === 'subsystem'">
              {{ row.subsystemName }}
            </template>
            <template v-else-if="row.type === 'device'">
              {{ row.deviceName }}
            </template>
          </span>
        </template>
      </vxe-column>

      <vxe-column field="modelCode" title="型号编码" min-width="150">
        <template #default="{ row }">
          {{ row.type === 'model' ? row.modelCode : '-' }}
        </template>
      </vxe-column>

      <vxe-column field="quantity" title="数量" width="100">
        <template #default="{ row }">
          <!-- -->
          <div v-if="row.type === 'device'">
            {{ row.quantity || '-' }}
          </div>
          <!-- 加粗 -->
          <div v-else-if="row.type === 'subsystem'">
            总计：
            <span class="font-bold">{{ getQuantity(row) }}</span>
          </div>
          <div v-else>-</div>
        </template>
      </vxe-column>

      <vxe-column field="status" title="状态" width="150">
        <template #default="{ row }">
          <div
            v-if="row.type === 'device'"
            class="flex items-center justify-center"
          >
            <Tag type="primary" effect="plain" v-if="row.status">
              {{ row.status }}
            </Tag>
            <span v-else>-</span>
          </div>
          <span v-else>-</span>
        </template>
      </vxe-column>

      <vxe-column field="createBy" title="创建人" min-width="150">
        <template #default="{ row }">
          <div>
            {{ ModelStore.userNicknameMap[row.createBy] || '-' }}
          </div>
        </template>
      </vxe-column>

      <vxe-column field="createAt" title="创建时间" min-width="180" />
      <vxe-column field="updateAt" title="更新时间" min-width="180" />

      <vxe-column title="操作" width="180" fixed="right">
        <template #default="{ row }">
          <template v-if="row.type === 'model'">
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
          <template v-else>-</template>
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
  batchDeleteModelApi,
  deleteModelApi,
  getModelPageApi,
  getModelSubsystemAndDeviceListApi,
} from '@quality/api/wave/mode'
import { useModelStore } from '@quality/store/modules/model'
import eventbus from '@quality/utils/eventbus'
import { VxeTableInstance, VxeTablePropTypes } from 'vxe-table'

import { computed, onMounted, onUnmounted, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Pagination, Tag } from '@monorepo/ui'

const ModelStore = useModelStore()

const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()

const current = ref(1)
const pageSize = ref(20)
const total = ref(0)

const searchParams = ref<any>({})

onMounted(async () => {
  eventbus.$on('queryModelTable', async () => {
    await updateTable()
  })
  eventbus.$on('searchModel', (params: any) => {
    searchParams.value = params
    current.value = 1
    updateTable()
  })
  await updateTable()
})

onUnmounted(() => {
  eventbus.$off('queryModelTable')
  eventbus.$off('searchModel')
})

const tableProps = computed<any>(() => ({
  stripe: false,
  border: 'none',
  showOverflow: true,
  showHeaderOverflow: true,
  height: '100%',
  rowConfig: { isCurrent: true, isHover: true, useKey: true, height: 48 },
  columnConfig: { resizable: true },
  treeConfig: {
    lazy: true,
    transform: false,
    rowField: 'rowId',
    parentField: 'parentId',
    showLine: true,
    children: 'children',
    hasChild: 'hasChild',
    loadMethod: handleLoadChildren,
    trigger: 'row',
  },
}))

/**
 * 懒加载子节点
 */
async function handleLoadChildren({ row }: any) {
  if (row.type === 'model') {
    const { status, info } = await getModelSubsystemAndDeviceListApi(row.id)
    if (status && info) {
      return (info as any[]).map((sub: any) => ({
        ...sub,
        rowId: `sub_${sub.id}`,
        parentId: row.rowId,
        type: 'subsystem',
        hasChild: sub.devices && sub.devices.length > 0,
      }))
    }
    return []
  } else if (row.type === 'subsystem') {
    return (row.devices || []).map((dev: any) => ({
      ...dev,
      rowId: `dev_${dev.id}`,
      parentId: row.rowId,
      type: 'device',
      hasChild: false,
    }))
  }
  return []
}

/**
 * 更新表格数据
 */
const tableLoading = ref(false)
const tableData = ref<any[]>([])
const updateTable = async () => {
  tableLoading.value = true
  try {
    const { status, info } = await getModelPageApi({
      current: current.value,
      size: pageSize.value,
      ...searchParams.value,
    })
    if (status) {
      tableData.value =
        info?.records.map((i: any) => ({
          ...i,
          rowId: `model_${i.id}`,
          type: 'model',
          hasChild: true,
        })) || []
      total.value = info?.total || 0
      selectedRowIds.value = []
    }
  } finally {
    tableLoading.value = false
  }
}

/**
 * 编辑型号
 */
const handleEdit = (row: any) => {
  eventbus.$emit('openModelDialog', { row, mode: 'modify' })
}

/**
 * 删除型号
 */
const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确认删除型号【${row.modelName}】吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    const { status } = await deleteModelApi(row.id)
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
  selectedRowIds.value = records
    .filter((r: any) => r.type === 'model')
    .map((row: any) => row.id)
}

const handleCheckboxAll = ({ records }: any) => {
  selectedRowIds.value = records
    .filter((r: any) => r.type === 'model')
    .map((row: any) => row.id)
}

const handleBatchDelete = async () => {
  if (selectedRowIds.value.length === 0) {
    ElMessage.warning('请选择要删除的型号')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确认删除选中的 ${selectedRowIds.value.length} 个型号吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    const { status } = await batchDeleteModelApi(selectedRowIds.value)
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

/**
 * 根据层级设置行样式
 */
const rowClassName = ({ row }: any) => {
  return `row-type-${row.type}`
}

const getQuantity = (row: any) => {
  if (row.type === 'subsystem') {
    return (
      row.devices.reduce(
        (acc: number, device: any) => acc + (device.quantity || 0),
        0
      ) || '-'
    )
  }

  return '-'
}
</script>

<style lang="scss" setup>
/* 样式会在下面补充 */
</style>

<style lang="scss" scoped>
.table-container {
  flex: 1;
  overflow: hidden;
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  margin-top: 8px;
  background-color: var(--fill-base);
  border: 1px solid var(--border-dark);
}

/* 树形层级缩进与背景色 */
:deep(.vxe-table--render-wrapper) {
  .vxe-table--body-wrapper {
    background-color: var(--fill-base) !important;
  }

  .vxe-body--row.row-type-model {
    font-weight: bold;
    color: var(--text-primary);
    background-color: var(--fill-base);
    /* 给型号行增加一个淡淡的底部边框，区分不同型号块 */
    box-shadow: inset 0 -1px 0 var(--border-lighter);
  }

  .vxe-body--row.row-type-subsystem {
    background-color: var(--fill-light);
    color: var(--text-regular);
  }

  .vxe-body--row.row-type-device {
    background-color: var(--fill-base);
    color: var(--text-regular);
    font-size: 13px;
  }

  /* 悬停色优化，使用主题中的淡紫色/蓝色 */
  .vxe-body--row:hover {
    background-color: var(--primary-color-9) !important;
  }

  /* 选中行样式 */
  .vxe-body--row.row--current {
    background-color: var(--primary-color-9) !important;
  }
}

/* 名称列标签样式 */
.name-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  &.model {
    font-size: 14px;
    color: var(--text-primary);
  }
  &.subsystem {
    font-size: 14px;
    color: var(--text-regular);
    font-weight: 500;
  }
  &.device {
    font-size: 13px;
    color: var(--text-regular);
    &::before {
      content: '•';
      color: var(--el-color-primary);
      margin-right: 4px;
      font-weight: bold;
    }
  }
}

.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  padding: 12px;
  background-color: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-top: none;
}

.batch-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-right: 32px;
}

/* 覆盖 vxe 默认树形图标颜色 */
:deep(.vxe-tree--node-btn) {
  color: var(--text-regular);
  &:hover {
    color: var(--el-color-primary);
  }
}

:deep(.vxe-table--border-line) {
  border: none;
}
</style>
