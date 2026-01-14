<template>
  <div class="flex h-full flex-col">
    <SearchBar
      :msg-type-list="msgTypeList"
      :selected-length="selection.length"
      @search="handleSearch"
      @add="handleAdd"
      @delete="handleDeleteList"
    />

    <div class="mt-[8px] flex-1 overflow-hidden">
      <Table
        ref="tableRef"
        :table-data="tableData"
        :loading="loading"
        :msg-type-list="msgTypeList"
        @edit="handleEdit"
        @delete="handleDelete"
        @selection-change="handleSelectionChange"
      />
    </div>

    <Modal
      v-model:visible="dialogVisible"
      :title="dialogTitle"
      :msg-type-list="msgTypeList"
      :init-data="currentData"
      @save="handleSave"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

import type {
  DingMsgConfigVo,
  SaveDingBootDTO,
} from '@/api/generated/sat-information'
import { useAppStore } from '@/store'

import Modal from './components/Modal.vue'
import SearchBar from './components/SearchBar.vue'
import Table from './components/Table.vue'
import { useDingRobotManage } from './hooks/useDingRobotManage'

const {
  loading,
  tableData,
  msgTypeList,
  getMsgTypeList,
  getData,
  deleteDingRobot,
  deleteDingRobotList,
  saveDingRobot,
} = useDingRobotManage()
const appStore = useAppStore()

const dialogVisible = ref(false)
const dialogTitle = ref('钉钉机器人配置')
const currentData = ref<SaveDingBootDTO | null>(null)
const selection = ref<any[]>([])
const searchQuery = ref<any>({})
const tableRef = ref<any>(null)
const satelliteList = computed(() => appStore.satelliteGroupCascader)

onMounted(() => {
  getMsgTypeList()
  appStore.getSatelliteGroup()
  getData({})
})

const handleSearch = (query: any) => {
  searchQuery.value = { ...query }
  getData(searchQuery.value)
}

const handleAdd = () => {
  dialogTitle.value = '新增钉钉机器人配置'
  currentData.value = null
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  dialogTitle.value = '编辑钉钉机器人配置'
  currentData.value = {
    id: row.id,
    name: row.name || '',
    webhook: row.webhook || '',
    signKey: row.signKey || '',
    configList:
      row.configList?.map((config: DingMsgConfigVo) => {
        const msgTypes = config.msgCfg ? JSON.parse(config.msgCfg) : []
        return {
          satelliteId: config.satelliteId || '',
          msgTypes: msgTypes.map((msgType: string) => msgType.toString()),
        }
      }) || [],
  }
  dialogVisible.value = true
}

const handleDelete = async (row: any) => {
  const success = await deleteDingRobot(row)
  if (success) {
    getData(searchQuery.value)
  }
}

const handleDeleteList = async () => {
  const selected = tableRef.value.getSelection()
  if (!selected || selected.length === 0) {
    return
  }
  const dataIds = selected.map((item: any) => item.id)
  const success = await deleteDingRobotList(dataIds)
  if (success) {
    getData(searchQuery.value)
  }
}

const handleSave = async (formData: SaveDingBootDTO) => {
  const success = await saveDingRobot(formData)
  if (success) {
    dialogVisible.value = false
    getData(searchQuery.value)
  }
}

const handleSelectionChange = (val: any[]) => {
  selection.value = val
}
</script>

<style scoped lang="scss"></style>
