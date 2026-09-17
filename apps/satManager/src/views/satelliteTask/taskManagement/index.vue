<template>
  <div class="flex h-full flex-col overflow-hidden">
    <div
      class="flex flex-1 flex-col overflow-hidden rounded-[3px] bg-(--fill-dark)"
    >
      <Tabs
        v-model="activeTab"
        @tab-change="handleTabChange"
        class="flex flex-1 flex-col overflow-hidden"
      >
        <!-- Tab 1: 测控任务 -->
        <TabPane
          label="测控任务"
          name="1"
          class="flex h-full flex-col"
          style="overflow: visible"
          v-if="commentList.includes('1')"
        >
          <div class="mb-[10px] flex items-center justify-between px-[12px]">
            <FormLabel label="任务时间">
              <DatePicker
                v-model="searchQuery.timeRange"
                type="datetimerange"
                placeholder="请选择任务时间"
                value-format="YYYY-MM-DD HH:mm:ss"
                format="YYYY-MM-DD HH:mm:ss"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                size="small"
                :shortcuts="frontAndBackShortcuts"
                class="w-[360px]"
              />
            </FormLabel>

            <div class="flex items-center gap-[8px]">
              <Button size="small" @click="openDataTransVerify">
                数传圈次核对
              </Button>
              <Button
                size="small"
                @click="handleAdd(1)"
                v-auth="['新建测控任务', route, app.satellite?.id]"
              >
                新建测控任务
              </Button>
            </div>
          </div>
          <div class="flex-1 overflow-hidden" v-if="activeTab === '1'">
            <TelemetryPlanTable
              :table-data="tableData"
              :loading="loading"
              @detail="handleDetail"
              @edit="handleEdit"
              @delete="deleteItem"
              @success="getData"
            />
            <div
              class="pagination-container flex h-[30px] items-center justify-center"
            >
              <Pagination
                v-model:current-page="searchQuery.page.current"
                size="small"
                :page-size="searchQuery.page.size"
                :page-sizes="pageSizeOptions"
                :total="searchQuery.page.total"
                background
                @size-change="handleSizeChange"
                layout="total, sizes, prev, pager, next, jumper"
              />
            </div>
          </div>
        </TabPane>

        <!-- Tab 2: 数传任务 -->
        <TabPane
          label="数传任务"
          name="2"
          class="flex h-full flex-col"
          v-if="commentList.includes('2')"
        >
          <div class="mb-[10px] flex justify-between px-[12px]">
            <FormLabel label="任务时间">
              <DatePicker
                v-model="searchQuery.timeRange"
                type="datetimerange"
                placeholder="请选择任务时间"
                value-format="YYYY-MM-DD HH:mm:ss"
                format="YYYY-MM-DD HH:mm:ss"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                size="small"
                :shortcuts="frontAndBackShortcuts"
                class="w-[360px]"
              />
            </FormLabel>

            <div class="flex items-center gap-[8px]">
              <Button size="small" @click="openDataAnalysis">
                数据分析
              </Button>
              <Button
                size="small"
                @click="handleAdd(2)"
                v-auth="['新建编辑数传任务', route, app.satellite?.id]"
              >
                新建数传任务
              </Button>
            </div>
          </div>
          <div class="flex-1 overflow-hidden" v-if="activeTab === '2'">
            <DataTransmissionTaskTable
              :table-data="tableData"
              :loading="loading"
              @detail="handleDetail"
              @edit="handleEdit"
              @delete="deleteItem"
              @refresh="getData"
            />

            <div
              class="pagination-container flex h-[30px] items-center justify-center"
            >
              <Pagination
                v-model:current-page="searchQuery.page.current"
                size="small"
                :page-size="searchQuery.page.size"
                :page-sizes="pageSizeOptions"
                :total="searchQuery.page.total"
                @size-change="handleSizeChange"
                background
                layout="total, sizes, prev, pager, next, jumper"
              />
            </div>
          </div>
        </TabPane>

        <!-- Tab 3: 成像任务 -->
        <TabPane
          label="成像任务"
          name="3"
          class="flex h-full flex-col overflow-hidden"
          v-if="commentList.includes('3')"
        >
          <div class="mb-[10px] flex justify-between px-[12px]">
            <FormLabel label="任务时间">
              <DatePicker
                v-model="searchQuery.timeRange"
                type="datetimerange"
                placeholder="请选择任务时间"
                value-format="YYYY-MM-DD HH:mm:ss"
                format="YYYY-MM-DD HH:mm:ss"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                size="small"
                :shortcuts="frontAndBackShortcuts"
                class="w-[360px]"
              />
            </FormLabel>

            <Button
              size="small"
              @click="handleAdd(3)"
              v-auth="['新建编辑成像任务', route, app.satellite?.id]"
            >
              新建成像任务
            </Button>
          </div>
          <div class="flex-1 overflow-hidden" v-if="activeTab === '3'">
            <ImagingTaskTable
              :table-data="tableData"
              :loading="loading"
              @detail="handleDetail"
              @edit="handleEdit"
              @delete="deleteItem"
            />

            <div
              class="pagination-container flex h-[30px] items-center justify-center"
            >
              <Pagination
                v-model:current-page="searchQuery.page.current"
                size="small"
                :page-size="searchQuery.page.size"
                :page-sizes="pageSizeOptions"
                :total="searchQuery.page.total"
                @size-change="handleSizeChange"
                background
                layout="total, sizes, prev, pager, next, jumper"
              />
            </div>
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
    <DataTransVerifyDialog ref="dataTransVerifyDialogRef" />
    <DataAnalysisDialog ref="dataAnalysisDialogRef" />
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { useUserStore } from '@common/store'
import dayjs from 'dayjs'

// import { frontAndBackShortcuts } from '@satManager/utils/dateUtils'

import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'

import {
  Button,
  DatePicker,
  FormLabel,
  Pagination,
  Select,
  SelectOption,
  TabPane,
  Tabs,
} from '@monorepo/ui'

import {
  pageSizeOptions,
  useTaskManage,
} from '@/views/satelliteTask/taskManagement/hooks/useTaskManage'

import DataAnalysisDialog from './components/DataAnalysisDialog.vue'
import DataTransmissionTaskTable from './components/DataTransmissionTaskTable.vue'
import DataTransVerifyDialog from './components/DataTransVerifyDialog.vue'
import ImagingTaskTable from './components/ImagingTaskTable.vue'
import Modal from './components/Modal.vue'
import TelemetryPlanTable from './components/TelemetryPlanTable.vue'

const app = useAppStore()

const {
  loading,
  tableData,
  satelliteList,
  searchQuery,
  getData,
  deleteItem,
  getCaretakerList,
  pageParamMap,
  getStationList,
} = useTaskManage()

const userStore = useUserStore()

const route = useRoute()

const dialogVisible = ref(false)
const dialogType = ref(1)
const currentData = ref<any>(null)
const currentTaskType = ref<string | number | undefined>()
const dataTransVerifyDialogRef = ref<InstanceType<
  typeof DataTransVerifyDialog
> | null>(null)
const dataAnalysisDialogRef = ref<InstanceType<
  typeof DataAnalysisDialog
> | null>(null)

const openDataTransVerify = () => {
  dataTransVerifyDialogRef.value?.open()
}

const openDataAnalysis = () => {
  dataAnalysisDialogRef.value?.open()
}

const commentList = ref<string[]>(['1', '2', '3'])

// localStorage key for saving active tab
const localCurrentTabKey = 'taskManagementCurrentTab'

// Initialize activeTab from localStorage or default to '1'
const getInitialTab = () => {
  const savedTab = localStorage.getItem(localCurrentTabKey)
  const validTabs = ['1', '2', '3']
  return savedTab && validTabs.includes(savedTab) ? savedTab : '1'
}

const activeTab = ref(getInitialTab())

const handleSizeChange = (size: number) => {
  searchQuery.value.page.size = size
  getData()
}

const handleTabChange = (name: any) => {
  tableData.value = []
  // Save current tab to localStorage
  localStorage.setItem(localCurrentTabKey, name)

  const type = Number(name)
  dialogType.value = type
  searchQuery.value.taskType = type

  pageParamMap[type || 1].current = searchQuery.value.page.current
  pageParamMap[type || 1].size = searchQuery.value.page.size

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

// 强制刷新Dom
const refreshIndex = ref(0)
const refreshDom = () => {
  refreshIndex.value++
}

const handleAdd = (type: number) => {
  refreshDom()

  nextTick(() => {
    showType.value = 'add'
    dialogType.value = type
    // Pre-fill satelliteId
    currentData.value = {
      satelliteId: app.satellite?.id,
    }
    dialogVisible.value = true
  })
}

const showType = ref<'add' | 'edit' | 'detail'>('add')
const handleEdit = (row: any) => {
  refreshDom()

  nextTick(() => {
    dialogType.value = searchQuery.value.taskType as number
    currentData.value = row
    showType.value = 'edit'
    dialogVisible.value = true
  })
}

const handleDetail = (row: any) => {
  refreshDom()
  nextTick(() => {
    showType.value = 'detail'
    currentData.value = row
    dialogVisible.value = true
  })
}

const handleSuccess = () => {
  getData()
}

onMounted(() => {
  app.getSatelliteGroup()
  app.setConstellationPageHeaderVisible(true)
  userStore.getUserListAndMap()

  // Restore tab state and trigger data load
  const restoredTab = activeTab.value
  if (restoredTab) {
    const type = Number(restoredTab)
    dialogType.value = type
    searchQuery.value.taskType = type

    if (type === 1) {
      searchQuery.value.taskType = Number(currentTaskType.value) || 1
    } else {
      searchQuery.value.taskType = type
    }
  }

  getData()
  getCaretakerList()
  getStationList()
})

onBeforeUnmount(() => {
  app.setConstellationPageHeaderVisible(false)
})

const frontAndBackShortcuts = computed(() => {
  return [
    {
      text: '最近1天',
      value: [
        dayjs().subtract(1, 'day').toISOString(),
        dayjs().add(1, 'day').toISOString(),
      ],
    },
    {
      text: '最近3天',
      value: [
        dayjs().subtract(3, 'day').toISOString(),
        dayjs().add(3, 'day').toISOString(),
      ],
    },
    {
      text: '最近7天',
      value: [
        dayjs().subtract(7, 'day').toISOString(),
        dayjs().add(7, 'day').toISOString(),
      ],
    },
    {
      text: '最近1个月',
      value: [
        dayjs().subtract(1, 'month').toISOString(),
        dayjs().add(1, 'month').toISOString(),
      ],
    },
    {
      text: '最近3个月',
      value: [
        dayjs().subtract(3, 'month').toISOString(),
        dayjs().add(3, 'month').toISOString(),
      ],
    },
    {
      text: '最近半年',
      value: [
        dayjs().subtract(6, 'month').toISOString(),
        dayjs().add(6, 'month').toISOString(),
      ],
    },
  ]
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

/* 默认显示所有vxe-table的滚动条 */
:deep(.vxe-table--body-wrapper) {
  scrollbar-width: thin !important;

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
  }
}
</style>
