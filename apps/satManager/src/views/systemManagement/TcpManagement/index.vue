<template>
  <div class="flex h-full flex-col">
    <SearchBar
      :provider-list="providerList"
      :selected-length="selection.length"
      @search="handleSearch"
      @add="handleAdd"
      @enable="handleEnable"
      @disable="handleDisable"
      @delete="handleDeleteList"
    />

    <div class="mt-[8px] flex-1 overflow-hidden">
      <Table
        ref="tableRef"
        :table-data="tableData"
        :loading="loading"
        @edit="handleEdit"
        @change-status="handleStatusChange"
        @delete="handleDelete"
        @selection-change="handleSelectionChange"
        @copy="handleCopy"
      />
    </div>

    <Modal
      v-model:visible="dialogVisible"
      :title="dialogTitle"
      :provider-list="providerList"
      :init-data="currentData"
      @save="handleSave"
    />
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'

import { onMounted, ref } from 'vue'

import {
  type ProviderTcpDTO,
  ProviderTcpDTODataTypeEnum,
  ProviderTcpDTOTypeEnum,
} from '@/api/generated/sat-information'

import Modal from './components/Modal.vue'
import SearchBar from './components/SearchBar.vue'
import Table from './components/Table.vue'
import { useTcpManage } from './hooks/useTcpManage'

const {
  loading,
  tableData,
  providerList,
  getProviderList,
  getSatelliteList,
  getData,
  startAutoRefresh,
  deleteTcp,
  deleteTcpList,
  updateStatus,
  enableStatus,
  disableStatus,
  saveTcp,
} = useTcpManage()

const appStore = useAppStore()

const dialogVisible = ref(false)
const dialogTitle = ref('TCP配置')
const currentData = ref<ProviderTcpDTO | null>(null)
const selection = ref<any[]>([])
const searchQuery = ref<any>({ satelliteId: '' })
const tableRef = ref<any>(null)

onMounted(() => {
  getProviderList()
  getSatelliteList()
  getData({ satelliteId: '' })
  appStore.getSatelliteGroup()
  // 启动定时刷新
  startAutoRefresh({ satelliteId: '' })
})

const handleSearch = (query: any) => {
  searchQuery.value = { ...query, satelliteId: '' }
  getData(searchQuery.value)
  // 重新启动定时刷新，使用新的查询参数
  startAutoRefresh(searchQuery.value)
}

const handleAdd = () => {
  dialogTitle.value = '新增TCP配置'
  currentData.value = null
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  dialogTitle.value = '编辑TCP配置'
  currentData.value = {
    id: row.id,
    providerId: row.providerId || '',
    host: row.host || '',
    port: row.port || 0,
    type: row.type || ProviderTcpDTOTypeEnum.RECEIVE_TELEMETRY,
    server: row.server ?? false,
    dataType: row.dataType || ProviderTcpDTODataTypeEnum.SOURCE,
    dataHandle: row.dataHandle || '',
    tcpConfigs:
      row.tcpConfigs?.map((config: any) => ({
        satelliteId: config.satelliteId || '',
        satelliteCode: config.satelliteCode || '',
      })) || [],
  }
  dialogVisible.value = true
}

const handleCopy = (row: any) => {
  dialogTitle.value = '新增TCP配置'
  // 复制数据，移除 id
  currentData.value = {
    providerId: row.providerId || '',
    host: row.host || '',
    port: row.port || 0,
    type: row.type || ProviderTcpDTOTypeEnum.RECEIVE_TELEMETRY,
    server: row.server ?? false,
    dataType: row.dataType || ProviderTcpDTODataTypeEnum.SOURCE,
    dataHandle: row.dataHandle || '',
    tcpConfigs:
      row.tcpConfigs?.map((config: any) => ({
        satelliteId: config.satelliteId || '',
        satelliteCode: config.satelliteCode || '',
      })) || [],
  }
  dialogVisible.value = true
}

const handleStatusChange = async (row: any) => {
  const success = await updateStatus(row.id, !row.enable)
  if (success) {
    getData(searchQuery.value)
  }
}

const handleDelete = async (row: any) => {
  const success = await deleteTcp(row.id)
  if (success) {
    getData(searchQuery.value)
  }
}

const handleDeleteList = async () => {
  const selected = tableRef.value.getSelection()
  if (!selected || selected.length === 0) {
    return
  }
  const tcpIds = selected.map((item: any) => item.id)
  const success = await deleteTcpList(tcpIds)
  if (success) {
    getData(searchQuery.value)
  }
}

const handleEnable = async () => {
  const selected = tableRef.value.getSelection()
  if (!selected || selected.length === 0) {
    return
  }
  const tcpIds = selected.map((item: any) => item.id)
  const success = await enableStatus(tcpIds)
  if (success) {
    getData(searchQuery.value)
  }
}

const handleDisable = async () => {
  const selected = tableRef.value.getSelection()
  if (!selected || selected.length === 0) {
    return
  }
  const tcpIds = selected.map((item: any) => item.id)
  const success = await disableStatus(tcpIds)
  if (success) {
    getData(searchQuery.value)
  }
}

const handleSave = async (formData: ProviderTcpDTO) => {
  const success = await saveTcp(formData)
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
