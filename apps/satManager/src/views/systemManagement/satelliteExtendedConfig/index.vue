<template>
  <div class="flex h-full flex-col">
    <SearchBar
      :selected-length="selection.length"
      @search="handleSearch"
      @add="handleAdd"
      @delete="handleDeleteList"
    />

    <div class="mt-2 flex-1 overflow-hidden">
      <Table
        ref="tableRef"
        :table-data="tableData"
        :loading="loading"
        @edit="handleEdit"
        @delete="handleDelete"
        @selection-change="handleSelectionChange"
      />
    </div>

    <Modal
      v-model:visible="dialogVisible"
      :title="dialogTitle"
      :init-data="currentData"
      @save="handleSave"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'

import type { BSatelliteExt } from '@/api/generated/sat-basic'
import { useAppStore } from '@/store'

import Modal from './components/Modal.vue'
import SearchBar from './components/SearchBar.vue'
import Table from './components/Table.vue'
import { useSatelliteExtManage } from './hooks/useSatelliteExtManage'

const {
  loading,
  tableData,
  getData,
  getSatelliteExtById,
  deleteSatelliteExt,
  deleteSatelliteExtList,
  saveSatelliteExt,
  updateSatelliteExt,
} = useSatelliteExtManage()

const appStore = useAppStore()

const dialogVisible = ref(false)
const dialogTitle = ref('卫星扩展配置')
const currentData = ref<BSatelliteExt | null>(null)
const selection = ref<BSatelliteExt[]>([])
const searchQuery = ref<Partial<BSatelliteExt>>({})
const tableRef = ref<any>(null)

onMounted(() => {
  appStore.getSatelliteGroup()
  getData({})
})

const handleSearch = (query: Partial<BSatelliteExt>) => {
  searchQuery.value = { ...query }
  getData(searchQuery.value)
}

const handleAdd = () => {
  dialogTitle.value = '新增卫星扩展配置'
  currentData.value = null
  dialogVisible.value = true
}

const handleEdit = async (row: BSatelliteExt) => {
  dialogTitle.value = '编辑卫星扩展配置'
  const latestData = await getSatelliteExtById(row.id!)
  currentData.value = latestData ?? { ...row }
  dialogVisible.value = true
}

const handleDelete = async (row: BSatelliteExt) => {
  const success = await deleteSatelliteExt(row)
  if (success) {
    getData(searchQuery.value)
  }
}

const handleDeleteList = async () => {
  const selected = tableRef.value.getSelection()
  if (!selected || selected.length === 0) {
    return
  }
  const dataIds = selected.map((item: BSatelliteExt) => item.id!)
  const success = await deleteSatelliteExtList(dataIds)
  if (success) {
    getData(searchQuery.value)
  }
}

const handleSave = async (formData: BSatelliteExt) => {
  const success = formData.id
    ? await updateSatelliteExt(formData)
    : await saveSatelliteExt(formData)
  if (success) {
    dialogVisible.value = false
    getData(searchQuery.value)
  }
}

const handleSelectionChange = (val: BSatelliteExt[]) => {
  selection.value = val
}
</script>

<style scoped lang="scss"></style>
