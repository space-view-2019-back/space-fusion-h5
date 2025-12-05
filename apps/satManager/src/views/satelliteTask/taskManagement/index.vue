<template>
  <div class="flex h-full flex-col">
    <div
      class="flex flex-1 flex-col overflow-hidden rounded-[3px] bg-(--fill-dark) p-[10px]"
    >
      <Tabs
        v-model="activeTab"
        @tab-change="handleTabChange"
        class="flex flex-1 flex-col"
      >
        <!-- Tab 1: 测控任务 -->
        <TabPane label="测控任务" name="1" class="flex h-full flex-col">
          <div class="mb-[10px] flex justify-between">
            <Button type="primary" size="small" @click="handleAdd(1)">
              新建任务
            </Button>
          </div>
          <div class="flex-1 overflow-hidden">
            <TelemetryPlanTable
              :table-data="tableData"
              :loading="loading"
              @detail="handleDetail"
              @edit="handleEdit"
              @delete="deleteItem"
            />
          </div>
        </TabPane>

        <!-- Tab 2: 数传任务 -->
        <TabPane label="数传任务" name="2" class="flex h-full flex-col">
          <div class="mb-[10px] flex justify-between">
            <Button type="primary" size="small" @click="handleAdd(2)">
              新建任务
            </Button>
          </div>
          <div class="flex-1 overflow-hidden">
            <DataTransmissionTaskTable
              :table-data="tableData"
              :loading="loading"
              @detail="handleDetail"
              @edit="handleEdit"
              @delete="deleteItem"
            />
          </div>
        </TabPane>

        <!-- Tab 3: 成像任务 -->
        <TabPane label="成像任务" name="3" class="flex h-full flex-col">
          <div class="mb-[10px] flex justify-between">
            <Button type="primary" size="small" @click="handleAdd(3)">
              新建任务
            </Button>
          </div>
          <div class="flex-1 overflow-hidden">
            <ImagingTaskTable
              :table-data="tableData"
              :loading="loading"
              @detail="handleDetail"
              @edit="handleEdit"
              @delete="deleteItem"
            />
          </div>
        </TabPane>
      </Tabs>
    </div>

    <Modal
      v-model="dialogVisible"
      :type="dialogType"
      :data="currentData"
      :satellite-list="satelliteList"
      :show-type="showType"
      @success="handleSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import {
  Button,
  FormLabel,
  Select,
  SelectOption,
  TabPane,
  Tabs,
} from '@monorepo/ui'

import { useTaskManage } from '@/views/satelliteTask/taskManagement/hooks/useTaskManage'

import DataTransmissionTaskTable from './components/DataTransmissionTaskTable.vue'
import ImagingTaskTable from './components/ImagingTaskTable.vue'
import Modal from './components/Modal.vue'
import TelemetryPlanTable from './components/TelemetryPlanTable.vue'

const app = useAppStore()

const { loading, tableData, satelliteList, searchQuery, getData, deleteItem } =
  useTaskManage()

const dialogVisible = ref(false)
const dialogType = ref(1)
const currentData = ref<any>(null)
const activeTab = ref('1')
const currentTaskType = ref<string | number | undefined>()

const taskTypeOptions = [
  { value: 1, label: '测控任务' },
  { value: 2, label: '数传任务' },
  { value: 3, label: '成像任务' },
]

const handleTabChange = (name: any) => {
  const type = Number(name)
  dialogType.value = type

  searchQuery.value.taskType = type
  // Reset task type when switching away from tab 1?
  // Maybe keep it if user switches back.
  // But if switching TO tab 1, we should use currentTaskType.
  if (type === 1) {
    searchQuery.value.taskType = Number(currentTaskType.value) || 1
  } else {
    searchQuery.value.taskType = type
  }
  getData()
}

const handleTaskTypeChange = () => {
  searchQuery.value.taskType = Number(currentTaskType.value) || 1
  getData()
}

const handleAdd = (type: number) => {
  showType.value = 'add'
  dialogType.value = type
  // Pre-fill satelliteId
  currentData.value = {
    satelliteId: app.satellite?.id,
  }
  dialogVisible.value = true
}

const showType = ref<'add' | 'edit' | 'detail'>('add')
const handleEdit = (row: any) => {
  dialogType.value = searchQuery.value.taskType as number
  currentData.value = row
  showType.value = 'edit'
  dialogVisible.value = true
}

const handleDetail = (row: any) => {
  showType.value = 'detail'
  currentData.value = row
  dialogVisible.value = true
}

const handleSuccess = () => {
  getData()
}

onMounted(() => {
  app.getSatelliteGroup()
  app.setConstellationPageHeaderVisible(true)
  getData()
})

onBeforeUnmount(() => {
  app.setConstellationPageHeaderVisible(false)
})
</script>

<style scoped lang="scss">
:deep(.el-tabs__content) {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
:deep(.TabPane) {
  height: 100%;
  display: flex;
  flex-direction: column;
}
:deep(.custom-select) {
  width: 150px;
}
</style>
