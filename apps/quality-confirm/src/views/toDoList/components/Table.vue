<template>
  <div ref="tableRef" class="h-full">
    <vxe-table
      ref="Table"
      align="center"
      border="none"
      :data="tableDataList"
      :height="height - 10"
      :loading="loading"
      :row-config="{ isHover: true }"
      :virtual-y-config="{ enabled: true, gt: 0 }"
      :auto-resize="false"
      show-overflow
    >
      <vxe-column type="seq" width="50" title="序号" fixed="left" />
      <vxe-column
        field="executionTitle"
        title="执行标题"
        min-width="160"
        resizable
      />
      <vxe-column field="nodeName" title="节点名称" min-width="160 " />
      <vxe-column field="definitionName" title="定义名称" min-width="160" />
      <vxe-column
        field="targetFormName"
        title="目标表单名称"
        min-width="160"
        resizable
      />

      <vxe-column field="status" title="状态" min-width="160" resizable>
        <template #default="{ row }">
          <Tag
            :type="statusMap[row.status].type"
            size="small"
            class="cursor-auto!"
            effect="plain"
          >
            {{ statusMap[row.status].label }}
          </Tag>
        </template>
      </vxe-column>

      <vxe-column field="action" title="操作" width="200">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Button
              type="primary"
              size="small"
              @click="fillInForm(row)"
              v-if="row.executionNodeId"
              :loading="btnLoading === row.processPlanNodeJoinId"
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
      @refresh="getList"
    />
  </div>
</template>

<script setup lang="ts">
import {
  getToDoListApi,
  queryNodeJoinDefaultValuesApi,
} from '@quality/api/process'
import { ToDoListRecord } from '@quality/api/process/types'
import { useAppStore } from '@quality/store'
import eventbus from '@quality/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'
import { VxeTableInstance } from 'vxe-table'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { Button, Tag } from '@monorepo/ui'

import FillInFormDialog from './FillInFormDialog.vue'

const app = useAppStore()

const tableData = ref<ToDoListRecord[]>([])
const loading = ref(false)

const tableRef = ref<HTMLElement>()
const { height } = useElementSize(tableRef)

const getList = async () => {
  loading.value = true
  const res = await getToDoListApi({
    status: status.value === '-1' ? null : status.value,
  })
  if (res.status) {
    tableData.value = res.info.records
    if (todoId.value) {
      const todo = tableData.value.find(
        (item: any) => item.executionNodeId === todoId.value
      )
      if (todo) {
        fillInForm(todo)
      }
    }
  }
  loading.value = false
}

const fillInFormDialogVisible = ref(false)
const fillInFormData = ref<ToDoListRecord>()
const btnLoading = ref('')
const fillInForm = async (row: ToDoListRecord) => {
  btnLoading.value = row.processPlanNodeJoinId
  const res = await queryNodeJoinDefaultValuesApi(
    String(row.processPlanNodeJoinId)
  )
  if (res.status) {
    fillInFormData.value = {
      ...row,
      // @ts-ignore
      defaultValueList: res.info,
    }
    fillInFormDialogVisible.value = true
    btnLoading.value = ''
  }
}

const todoId = ref('')
onMounted(() => {
  const route = useRoute()
  if (route.params?.todoId) {
    todoId.value = route.params.todoId as string
  }
})

const statusMap: Record<string, { label: string; type: string }> = {
  0: {
    label: '发布失败',
    type: 'danger',
  },
  1: {
    label: '待填写',
    type: 'primary',
  },
  2: {
    label: '已填写',
    type: 'success',
  },
  3: {
    label: '已回退',
    type: 'warning',
  },
}

const Table = ref<VxeTableInstance>()
const timer = ref<any>()
watch([() => app.containerSize.width], () => {
  clearTimeout(timer.value)
  timer.value = setTimeout(() => {
    Table.value?.recalculate(true)
  }, 200)
})

const search = ref('')
const tableDataList = computed(() => {
  return tableData.value.filter((item: any) => {
    if (!search.value) {
      return item
    }
    if (
      PinyinMatch.match(item.executionTitle, search.value) ||
      PinyinMatch.match(item.nodeName, search.value) ||
      PinyinMatch.match(item.definitionName, search.value) ||
      PinyinMatch.match(item.targetFormName, search.value)
    ) {
      return item
    }
  })
})

const status = ref('-1')

onMounted(() => {
  getList()
  eventbus.$on('searchToDoList', ({ searchContent }: any) => {
    search.value = searchContent
  })

  eventbus.$on('getToDoList', (data: any) => {
    status.value = data.status
    getList()
  })

  eventbus.$on('submitEmbedFormSuccess', () => {
    getList()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('searchToDoList')
  eventbus.$off('getToDoList')
})
</script>

<style scoped lang="scss"></style>
