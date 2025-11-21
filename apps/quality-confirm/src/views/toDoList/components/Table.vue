<template>
  <div ref="tableRef" class="h-full">
    <vxe-table
      ref="Table"
      align="center"
      border="none"
      :data="tableData"
      :height="height - 10"
      :loading="loading"
      :row-config="{ isHover: true }"
      :auto-resize="false"
      show-overflow
    >
      <vxe-column type="seq" width="50" title="序号" fixed="left" />
      <vxe-column field="executionTitle" title="执行标题" min-width="160" />
      <vxe-column field="nodeName" title="节点名称" min-width="160" />
      <vxe-column field="definitionName" title="定义名称" min-width="160" />
      <vxe-column field="targetFormName" title="目标表单名称" min-width="160" />
      <vxe-column field="action" title="操作" width="300">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Button
              type="primary"
              size="small"
              @click="fillInForm(row)"
              v-if="row.executionNodeId"
            >
              填写表单
            </Button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>
    <FillInFormDialog
      v-model:visible="fillInFormDialogVisible"
      :data="fillInFormData"
    />
  </div>
</template>

<script setup lang="ts">
import { getToDoListApi } from '@quality/api/process'
import { ToDoListRecord } from '@quality/api/process/types'
import eventbus from '@quality/utils/eventbus'
import { useElementSize } from '@vueuse/core'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import { Button } from '@monorepo/ui'

import FillInFormDialog from './FillInFormDialog.vue'

const tableData = ref<ToDoListRecord[]>([])
const loading = ref(false)

const tableRef = ref<HTMLElement>()
const { height } = useElementSize(tableRef)

const getList = async () => {
  loading.value = true
  const res = await getToDoListApi()
  if (res.status) {
    tableData.value = res.info.records
  }
  loading.value = false
}

const fillInFormDialogVisible = ref(false)
const fillInFormData = ref<ToDoListRecord>()
const fillInForm = (row: ToDoListRecord) => {
  fillInFormDialogVisible.value = true
  fillInFormData.value = row
}

onMounted(() => {
  getList()

  eventbus.$on('searchToDoList', (data: any) => {
    getList()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('searchToDoList')
})
</script>

<style scoped lang="scss"></style>
