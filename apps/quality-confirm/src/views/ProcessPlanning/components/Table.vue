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
      :virtual-y-config="{ enabled: true, gt: 10 }"
      :auto-resize="false"
      :min-height="400"
      show-overflow
    >
      <vxe-column type="seq" width="50" title="序号" fixed="left" />
      <vxe-column field="modelId" title="型号" min-width="100" resizable>
        <template #default="{ row }">
          <div>{{ getModelName(row) }}</div>
        </template>
      </vxe-column>
      <vxe-column field="name" title="名称" min-width="120" resizable />
      <vxe-column field="description" title="描述" min-width="160" resizable />
      <vxe-column field="createAt" title="创建时间" width="160" />
      <vxe-column field="updateAt" title="更新时间" width="160" />
      <vxe-column field="latestVersion" title="最新版本号" width="100" />
      <vxe-column field="totalVersionCount" title="总版本数量" width="100" />
      <vxe-column
        field="publishedVersionCount"
        title="已发布版本数量"
        width="120"
      />
      <vxe-column field="action" title="操作" width="200">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Button type="primary" size="small" @click="showProcessDialog(row)">
              查看
            </Button>
            <Button type="primary" size="small" @click="editProcessDialog(row)">
              编辑
            </Button>
            <Button type="success" size="small" @click="publishProcess(row)">
              执行
            </Button>
            <!-- <Button type="danger" size="small" @click="deleteProcess(row)">
              删除
            </Button> -->
          </div>
        </template>
      </vxe-column>
    </vxe-table>

    <ProcessDialog
      v-model:visible="processDialogVisible"
      :processPlanDefinition="processPlanDefinition"
      @refresh="getList"
    />
    <PlanExecuteDialog
      v-model:visible="planExecuteDialogVisible"
      :processDefinition="processPlanDefinition"
      @refresh="getList"
    />
  </div>
</template>

<script setup lang="ts">
import {
  executeProcessPlanVersionApi,
  getProcessDefinitionListApi,
} from '@quality/api/process'
import { ProcessDefinitionRecord } from '@quality/api/process/types'
import { useAppStore } from '@quality/store'
import { useProcessPlanningStore } from '@quality/store/modules/processPlanning'
import eventbus from '@quality/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'

import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Tag } from '@monorepo/ui'

import PlanExecuteDialog from './PlanExecuteDialog.vue'
import ProcessDialog from './ProcessDialog.vue'

const app = useAppStore()

const tableRef = ref<HTMLElement>()
const { height } = useElementSize(tableRef)

const loading = ref(false)

eventbus.$on('refreshProcessList', () => {
  getList()
})

const ProcessPlanning = useProcessPlanningStore()

const planName = ref('')
const tableData = ref<ProcessDefinitionRecord[]>([])
const getList = async () => {
  loading.value = true
  try {
    const res = await getProcessDefinitionListApi({
      name: planName.value,
    })

    if (res.status) {
      tableData.value = res.info.records
    } else {
      tableData.value = []
    }
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const getModelName = (row: any) => {
  return (
    ProcessPlanning.modelList.find((item: any) => item.value == row.modelId)
      ?.label || '-'
  )
}

const processDialogVisible = ref(false)
// 流程策划定义
const processPlanDefinition = ref()
const showProcessDialog = (row: any) => {
  processDialogVisible.value = true
  processPlanDefinition.value = row
}

const editProcessDialog = (row: any) => {
  eventbus.$emit('editProcessPlanDefinition', row)
}

const planExecuteDialogVisible = ref(false)
const publishProcess = (row: ProcessDefinitionRecord) => {
  planExecuteDialogVisible.value = true
  processPlanDefinition.value = row
}

const deleteProcess = (row: ProcessDefinitionRecord) => {
  ElMessageBox.confirm('确定删除该流程策划定义吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'error',
    buttonSize: 'small',
  }).then(() => {})
}
eventbus.$on('refreshProcessList', () => {
  getList()
})

eventbus.$on('searchProcessPlanDefinition', (data: any) => {
  planName.value = data.searchContent
  getList()
})

onBeforeUnmount(() => {
  eventbus.$off('refreshProcessList')
  eventbus.$off('searchProcessPlanDefinition')
})

onMounted(() => {
  getList()
})

const Table = ref<any>()
watch(
  [() => app.containerSize.width],
  debounce(() => {
    Table.value?.recalculate(true)
  }, 100)
)
</script>

<style scoped lang="scss"></style>
