<template>
  <div class="user-pro-group-table" ref="tableContainer">
    <vxe-table
      ref="xTable"
      :data="tableData"
      :height="tableHeight"
      align="center"
      stripe
      border="inner"
      show-overflow
      show-header-overflow
      :scroll-y="{ enabled: true, gt: 0 }"
      :row-config="{ height: 60, useKey: true }"
      :virtual-y-config="{ enabled: true, gt: 0 }"
      :checkbox-config="{ trigger: 'row', highlight: true }"
      :loading="loading"
      @checkbox-change="onSelectionChange"
      @checkbox-all="onSelectionChange"
    >
      <vxe-column type="checkbox" width="50" fixed="left" />
      <vxe-column type="seq" width="70" title="序号" />
      <vxe-column field="userId" title="用户" min-width="150">
        <template #default="{ row }">
          {{ getUserName(row.userId) }}
        </template>
      </vxe-column>
      <vxe-column field="techGroup" title="专业组" min-width="150" />
      <vxe-column field="createTime" title="创建时间" min-width="180" />
      <vxe-column field="updateTime" title="更新时间" min-width="180" />
      <vxe-column field="createUserId" title="创建人" min-width="150">
        <template #default="{ row }">
          {{ getUserName(row.createUserId) }}
        </template>
      </vxe-column>
      <vxe-column field="updateUserId" title="更新人" min-width="150">
        <template #default="{ row }">
          {{ getUserName(row.updateUserId) }}
        </template>
      </vxe-column>
      <vxe-column title="操作" width="160" fixed="right">
        <template #default="{ row }">
          <Button
            link
            type="primary"
            @click.stop="handleEdit(row)"
            v-auth="['新增或编辑', route]"
          >
            编辑
          </Button>
          <Popconfirm title="确认删除该记录？" @confirm="handleDelete(row)">
            <template #reference>
              <Button link type="danger" v-auth="['删除', route]" @click.stop>
                删除
              </Button>
            </template>
          </Popconfirm>
        </template>
      </vxe-column>
    </vxe-table>

    <el-pagination
      layout="total, sizes, prev, pager, next"
      :total="total"
      :current-page="queryParams.current"
      :page-size="queryParams.size"
      :page-sizes="[10, 20, 50, 100]"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />

    <SaveDialog ref="saveDialogRef" @refresh="getList" />
    <BatchUpdateDialog ref="batchUpdateDialogRef" @refresh="getList" />
  </div>
</template>

<script lang="ts" setup>
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Popconfirm } from '@monorepo/ui'

import {
  batchRemoveUserTechGroupApi,
  getUserTechGroupListPageApi,
  removeUserTechGroupApi,
} from '@/api/userTechGroup'
import { UserTechGroupVo } from '@/api/userTechGroup/types'
import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import BatchUpdateDialog from './BatchUpdateDialog.vue'
import SaveDialog from './SaveDialog.vue'

const userStore = useUserStore()
const tableContainer = ref<HTMLElement>()
const xTable = ref()
const saveDialogRef = ref()
const batchUpdateDialogRef = ref()

const { height } = useElementSize(tableContainer)
const tableHeight = computed(() => height.value - 44)

const tableData = ref<UserTechGroupVo[]>([])
const total = ref(0)
const loading = ref(false)
const selectedRows = ref<UserTechGroupVo[]>([])
const route = useRoute()

const queryParams = ref({
  current: 1,
  size: 10,
  userId: undefined as number | undefined,
  techGroupId: undefined as number | undefined,
})

function getUserName(userId: number) {
  return userStore.idNicknameMap[userId] || userId
}

function onSelectionChange() {
  const records = xTable.value?.getCheckboxRecords() || []
  selectedRows.value = records
  eventbus.$emit('selectionChange', records)
}

const debounceGetList = debounce(async () => {
  try {
    const res = await getUserTechGroupListPageApi({
      current: queryParams.value.current,
      size: queryParams.value.size,
      userId: queryParams.value.userId,
      techGroupId: queryParams.value.techGroupId,
    })
    if (res.status) {
      tableData.value = res.info.records
      total.value = res.info.total
    }
  } finally {
    loading.value = false
  }
}, 200)

async function getList(hideLoading = false) {
  if (!hideLoading) loading.value = true
  debounceGetList()
}

function handleEdit(row: UserTechGroupVo) {
  saveDialogRef.value?.open(row)
}

async function handleDelete(row: UserTechGroupVo) {
  const res = await removeUserTechGroupApi({ id: row.id })
  if (res.status) {
    ElMessage.success('删除成功')
    getList()
  }
}

async function handleBatchDelete() {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择要删除的记录')
    return
  }
  await ElMessageBox.confirm(
    `确认批量删除选中的 ${selectedRows.value.length} 条记录？`,
    '提示',
    { type: 'warning' }
  )
  const ids = selectedRows.value.map((r) => r.id)
  const res = await batchRemoveUserTechGroupApi({ ids })
  if (res.status) {
    ElMessage.success('批量删除成功')
    xTable.value?.clearCheckboxRow()
    selectedRows.value = []
    eventbus.$emit('selectionChange', [])
    getList()
  }
}

function handleBatchUpdate() {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择要修改的记录')
    return
  }
  const ids = selectedRows.value.map((r) => r.id)
  batchUpdateDialogRef.value?.open(ids)
}

function handleSizeChange(size: number) {
  queryParams.value.size = size
  queryParams.value.current = 1
  getList()
}

function handleCurrentChange(page: number) {
  queryParams.value.current = page
  getList()
}

onMounted(() => {
  eventbus.$on('queryUserTechGroup', (params: any) => {
    queryParams.value = {
      ...queryParams.value,
      ...params,
      current: 1,
    }
    getList()
  })
  eventbus.$on('openSaveDialog', (row: UserTechGroupVo | null) => {
    saveDialogRef.value?.open(row)
  })
  eventbus.$on('openBatchUpdateDialog', () => {
    handleBatchUpdate()
  })
  eventbus.$on('triggerBatchDelete', () => {
    handleBatchDelete()
  })
  getList()
})

onBeforeUnmount(() => {
  eventbus.$off('queryUserTechGroup')
  eventbus.$off('openSaveDialog')
  eventbus.$off('openBatchUpdateDialog')
  eventbus.$off('triggerBatchDelete')
  eventbus.$off('selectionChange')
})
</script>

<style lang="scss" scoped>
.user-pro-group-table {
  display: flex;
  flex-direction: column;
  height: 100%;

  .el-pagination {
    justify-content: flex-end;
    padding: 6px 10px;
  }
}
</style>
