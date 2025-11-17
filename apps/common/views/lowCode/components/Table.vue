<template>
  <div class="list" ref="tableRef">
    <vxe-table
      ref="Table"
      align="center"
      border="none"
      :data="tableData"
      :height="height"
      :loading="loading"
      :row-config="{ isHover: true }"
      :auto-resize="false"
      show-overflow
    >
      <vxe-column type="seq" width="50" title="序号" fixed="left" />
      <vxe-column field="formName" title="名称" min-width="160" />
      <vxe-column field="formDescription" title="描述" min-width="160" />
      <vxe-column field="createTime" title="创建时间" min-width="160" />
      <vxe-column field="formStatusText" title="状态" min-width="160" />
      <vxe-column field="action" title="操作" width="300">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Button type="primary" size="small" @click="handleEdit(row)">
              编辑
            </Button>

            <Button type="success" size="small" @click="handlePublish(row)">
              发布
            </Button>

            <Button type="warning" size="small" @click="handleDisable(row)">
              禁用
            </Button>

            <Button type="danger" size="small" @click="handleDelete(row)">
              删除
            </Button>

            <Button type="success" size="small" @click="handleShow(row)">
              回显
            </Button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>

    <ConfirmDialog
      v-model:visible="deleteDialogVisible"
      :confirm-text="`确定`"
      :title="`确定删除【${deleteData?.formName}】吗？`"
      :confirm-type="`danger`"
      @confirm="deleteConfirm"
      :loading="deleteLoading"
      append-to-body
    />

    <ConfirmDialog
      v-model:visible="publishDialogVisible"
      :confirm-text="`确定`"
      :title="`确定发布【${publishData?.formName}】吗？`"
      :confirm-type="`primary`"
      @confirm="publishConfirm"
      :loading="publishLoading"
      append-to-body
    />

    <ConfirmDialog
      v-model:visible="disableDialogVisible"
      :confirm-text="`确定`"
      :title="`确定禁用【${disableData?.formName}】吗？`"
      :confirm-type="`warning`"
      @confirm="disableConfirm"
      :loading="disableLoading"
      append-to-body
    />
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'

import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useRouter } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button, ConfirmDialog } from '@monorepo/ui'

import lowCodeAPI from '../../../api/low-code'
import { useAppStore } from '../../../store'
import eventbus from '../../../utils/eventbus'

const router = useRouter()

const Table = ref()
const tableData = ref([])

const tableRef = ref<HTMLElement>()
const { height } = useElementSize(tableRef)

const loading = ref(false)
const getList = async () => {
  loading.value = true
  try {
    const res = await lowCodeAPI.getFormList({
      formName: searchForm.value.searchContent,
      systemId: appStore.systemId,
    })
    tableData.value = res.info.records
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleEdit = (row: any) => {
  eventbus.$emit('editForm', row)
}

const disableDialogVisible = ref(false)
const disableData = ref<any>()
const disableLoading = ref(false)
const disableConfirm = async () => {
  disableLoading.value = true
  // await lowCodeAPI.disableForm(disableData.value.id)
  disableDialogVisible.value = false
  getList()
}

const handleDisable = (row: any) => {
  disableDialogVisible.value = true
  disableData.value = row
}

const publishDialogVisible = ref(false)
const publishData = ref<any>()
const publishLoading = ref(false)
const publishConfirm = async () => {
  publishLoading.value = true
  publishDialogVisible.value = false
  getList()
}

const deleteLoading = ref(false)
const deleteData = ref<any>()
const deleteDialogVisible = ref(false)
const deleteConfirm = async () => {
  deleteLoading.value = true
  const res = await lowCodeAPI.deleteForm(deleteData.value.id)

  if (res.status) {
    ElMessage.success('删除成功')
  }
  deleteLoading.value = false
  deleteDialogVisible.value = false
  getList()
}
const handleDelete = (row: any) => {
  deleteDialogVisible.value = true
  deleteData.value = row
}

const handlePublish = (row: any) => {
  publishDialogVisible.value = true
  publishData.value = row
}

const handleShow = (row: any) => {
  router.push(`/LowCodeView/${row.id}`)
}

const searchForm = ref<any>({
  searchContent: '',
})

onMounted(() => {
  height.value = Table.value.tableHeight
  getList()
  eventbus.$on('searchLowCode', (data: any) => {
    searchForm.value = data
    getList()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('searchLowCode')
})

const appStore = useAppStore()
watch(
  [() => appStore.containerSize.width],
  debounce(() => {
    Table.value?.recalculate(true)
  }, 100)
)
</script>

<style scoped lang="scss">
.list {
  margin-top: 15px;
  padding: 0 16px;
  height: calc(100% - 20px);
  border-radius: 12px !important;
  background-color: var(--fill-dark);

  :deep(.vxe-table--border-line) {
    border: none;
  }
}

/* 默认显示所有vxe-table的滚动条 */
:deep(.vxe-table--body-wrapper) {
  scrollbar-width: auto !important;

  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
    background-color: var(--fill-dark) !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--fill-darker) !important;
    border-radius: 10px;
  }

  &::-webkit-scrollbar-track {
    border-radius: 10px;
    // -webkit-box-shadow: inset 0 0 5px #f5f5f5 !important;
  }
}

:deep(.vxe-table--render-wrapper) {
  border-radius: 12px !important;
  background-color: var(--fill-dark);

  .vxe-table--header-wrapper {
    margin: 0 auto;
    // width: calc(100% - 32px);
    background: none !important;
    border-top-left-radius: 12px !important;
    border-top-right-radius: 12px !important;
  }
  .vxe-header--column {
    background: none !important;
    background-color: var(--fill-dark) !important;
  }
  .vxe-table--header-inner-wrapper {
    border-radius: 12px !important;
    background-color: var(--fill-dark);
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }

  .vxe-table--body-wrapper {
    color: var(--text-primary);
  }
}
</style>
