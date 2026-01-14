<template>
  <div class="flex h-full flex-col">
    <div
      class="flex flex-1 flex-col overflow-hidden rounded-[3px] bg-[var(--fill-dark)] p-[10px]"
    >
      <Tabs
        v-model="activeTab"
        @tab-change="handleTabChange"
        class="flex flex-1 flex-col"
      >
        <!-- Tab 1: 指令模板 -->
        <TabPane label="指令模板" name="1" class="flex h-full flex-col">
          <div class="mb-[10px] flex justify-between">
            <FormLabel label="数据类型" pickerLabelClass="mr-[12px]">
              <Select
                v-model="currentTaskType"
                @change="handleTaskTypeChange"
                clearable
                placeholder="请选择"
                size="small"
                class="custom-select"
              >
                <SelectOption
                  v-for="item in taskTypeOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </Select>
            </FormLabel>
            <Button
              type="primary"
              size="small"
              @click="handleAdd(1)"
              v-auth="['新增模版', route, app.satellite?.id]"
            >
              新建模板
            </Button>
          </div>
          <div class="flex-1 overflow-hidden">
            <InstructionTable
              :table-data="tableData"
              :loading="loading"
              @detail="handleDetail"
              @edit="handleEdit"
              @delete="deleteItem"
              @update-status="updateStatus"
            />
          </div>
        </TabPane>

        <!-- Tab 2: 指令块模板 -->
        <TabPane label="指令块模板" name="2" class="flex h-full flex-col">
          <div class="mb-[10px] flex justify-end">
            <Button
              type="primary"
              size="small"
              @click="handleAdd(2)"
              v-auth="['添加指令块', route, app.satellite?.id]"
            >
              新建指令块
            </Button>
          </div>
          <div class="flex-1 overflow-hidden">
            <InstructionBlockTable
              :table-data="tableData"
              :loading="loading"
              @detail="handleDetail"
              @edit="handleEdit"
              @delete="deleteItem"
            />
          </div>
        </TabPane>

        <!-- Tab 3: 数据块模板 -->
        <TabPane label="数据块模板" name="3" class="flex h-full flex-col">
          <div class="mb-[10px] flex justify-end">
            <Button
              type="primary"
              size="small"
              @click="handleAdd(3)"
              v-auth="['新建数据块', route, app.satellite?.id]"
            >
              新建数据块
            </Button>
          </div>
          <div class="flex-1 overflow-hidden">
            <DataBlockTable
              :table-data="tableData"
              :loading="loading"
              @detail="handleDetail"
              @edit="handleEdit"
              @delete="deleteItem"
            />
          </div>
        </TabPane>

        <!-- Tab 4: 数据块数据域模板 -->
        <TabPane label="数据块数据域模板" name="4" class="flex h-full flex-col">
          <div class="mb-[10px] flex justify-end">
            <Button
              type="primary"
              size="small"
              @click="handleAdd(4)"
              v-auth="['新建数据块数据域', route, app.satellite?.id]"
            >
              新建数据块数据域
            </Button>
          </div>
          <div class="flex-1 overflow-hidden">
            <DataBlockContentTable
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
import { useMenuList } from '@common/hooks/useMenuList'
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

import DataBlockContentTable from './components/DataBlockContentTable.vue'
import DataBlockTable from './components/DataBlockTable.vue'
import InstructionBlockTable from './components/InstructionBlockTable.vue'
import InstructionTable from './components/InstructionTable.vue'
import Modal from './components/Modal.vue'
import Search from './components/Search.vue'
import { useInstructionManage } from './hooks/useInstructionManage'

const app = useAppStore()

const {
  loading,
  tableData,
  satelliteList,
  searchQuery,
  getData,
  deleteItem,
  updateStatus,
} = useInstructionManage()

const dialogVisible = ref(false)
const dialogType = ref(1)
const currentData = ref<any>(null)
// const activeTab = ref('1')
const currentTaskType = ref<string | number | null>()

const taskTypeOptions = [
  { value: 1, label: '数传任务模板' },
  { value: 2, label: '成像任务模板' },
  { value: 3, label: '其他任务模板' },
  { value: 4, label: '载荷任务模板' },
  { value: 5, label: '载荷工作模板' },
]

const handleTabChange = (name: any) => {
  const type = parseInt(name)
  dialogType.value = type

  searchQuery.value.templateType = type
  // Reset task type when switching away from tab 1?
  // Maybe keep it if user switches back.
  // But if switching TO tab 1, we should use currentTaskType.
  if (type === 1) {
    searchQuery.value.taskType = currentTaskType.value
  } else {
    searchQuery.value.taskType = null
  }
  getData()
}

const handleTaskTypeChange = () => {
  searchQuery.value.taskType = currentTaskType.value
  getData()
}

const handleAdd = (type: number) => {
  showType.value = 'add'
  dialogType.value = type
  // Pre-fill satelliteId
  currentData.value = {
    satelliteId: searchQuery.value.satelliteId,
  }
  dialogVisible.value = true
}

const showType = ref<'add' | 'edit' | 'detail'>('add')
const handleEdit = (row: any) => {
  dialogType.value = searchQuery.value.templateType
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

// 菜单权限hooks
const { activeTab, commentList, route } = useMenuList('1')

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

:deep(.vxe-table--render-wrapper) {
  .vxe-table--header-wrapper {
    background-color: var(--fill-dark) !important;
    border-top-left-radius: 8px;
    border-top-right-radius: 8px;
  }

  color: var(--text-primary);
  background-color: var(--fill-dark) !important;
  .vxe-header--column {
    background-color: var(--bg-page) !important;
  }
  .vxe-table--header-inner-wrapper {
    background-color: var(--fill-dark) !important;
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark) !important;
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}
</style>
