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
      align="center"
    >
      <vxe-column type="seq" width="70" fixed="left" title="序号" />
      <vxe-column field="processName" title="流程名称" min-width="200" />
      <vxe-column field="createBy" title="创建人" min-width="100">
        <template #default="{ row }">
          <Tag type="primary" effect="plain">
            {{ user.idNicknameMap[row.createBy] }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="updateBy" title="更新人" min-width="100">
        <template #default="{ row }">
          <Tag type="success" effect="plain">
            {{ user.idNicknameMap[row.updateBy] }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="description" title="描述" min-width="200" />
      <vxe-column field="createAt" title="创建时间" min-width="200" />
      <vxe-column field="updateAt" title="更新时间" min-width="200" />
      <vxe-column field="version" title="版本" min-width="200" />

      <vxe-column title="操作" min-width="190">
        <template #default="{ row }">
          <Button
            type="primary"
            link
            @click="handleFlow(row)"
            :loading="row.handleLoading"
          >
            查看
          </Button>
          <Button type="success" link @click="handleEdit(row)">编辑</Button>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
  <div class="pagination-container">
    <Pagination
      v-model:current="current"
      v-model:page-size="pageSize"
      :total="total"
      :page-sizes="[10, 20, 30]"
      @change="updateTable"
    />
  </div>
</template>

<script lang="ts" setup>
import { VxeTableInstance } from 'vxe-table'

import { onMounted, onUnmounted, ref } from 'vue'

import { Button, Pagination, Tag } from '../../../../../packages/ui'
import {
  byBusinessApi,
  processConversionsApi,
} from '../../../api/code-wave-process/process'
import { useProcessStore, useUserStore } from '../../../store'
import eventbus from '../../../utils/eventbus'
import { createStartNode } from '../hooks'

const user = useUserStore()
const processStore = useProcessStore()

const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()

onMounted(async () => {
  eventbus.$on('queryTable', async () => {
    await updateTable()
  })
  await updateTable()
})
onUnmounted(() => {
  eventbus.$off('queryTable')
})

const current = ref(1)
const pageSize = ref(10)
const total = ref(0)

/**
 * 更新表格数据
 */
const tableLoading = ref(false)
const tableData = ref<any[]>([])
const updateTable = async () => {
  tableLoading.value = true
  const { status, info } = await processConversionsApi({
    current: current.value,
    pageSize: pageSize.value,
  })
  if (status) {
    tableData.value = info.records
    total.value = info.total
  }
  tableLoading.value = false
}

/**
 * 查看流程
 */
const handleFlow = async (row: any) => {
  row.handleLoading = true
  try {
    const { status, info } = await byBusinessApi(row.busId)
    if (status) {
      if (info.processJson) {
        info.processJson = JSON.parse(info.processJson)
        processStore.setHasProcessJson(true)
      } else {
        info.processJson = createStartNode()
        processStore.setHasProcessJson(false)
      }
      eventbus.$emit('goProcessDesign', info)
    }
  } finally {
    row.handleLoading = false
  }
}

/**
 * 编辑流程
 */
const handleEdit = (row: any) => {
  eventbus.$emit('openCreateFlowDialog', { row, mode: 'modify' })
}
</script>
<style lang="scss" scoped>
.table-container {
  flex: 1;
  overflow: hidden;
  border-radius: 8px;
}
.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 8px;
  padding: 8px;
  background-color: var(--fill-dark);
}
</style>
