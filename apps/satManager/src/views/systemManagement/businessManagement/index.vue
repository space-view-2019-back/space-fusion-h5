<template>
  <div class="flex h-full flex-col">
    <Search
      :provider-list="providerList"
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
import { onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import Modal from './components/Modal.vue'
import Search from './components/Search.vue'
import Table from './components/Table.vue'
import { useStationManage } from './hooks/useStationManage'

const {
  loading,
  tableData,
  providerList,
  getProviderList,
  getData,
  deleteStation,
  updateStatus,
  saveStation,
  enableStatus,
  disableStatus,
} = useStationManage()

const dialogVisible = ref(false)
const dialogTitle = ref('地面站信息')
const currentData = ref<any>(null)
const selection = ref<any[]>([])
const searchQuery = ref({})
const tableRef = ref<any>(null)
onMounted(() => {
  getProviderList()
  getData({})
})

const handleSearch = (query: any) => {
  searchQuery.value = query
  getData(query)
}

const handleAdd = () => {
  dialogTitle.value = '新增地面站'
  currentData.value = null
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  dialogTitle.value = '编辑地面站'
  // Use raw row data or fetch detail?
  // Old code: vm.form = cloneDeep(row)
  // Row is the merged object from listFilter.
  // Caution: row contains merged station details.
  // If we save this, we need to make sure the format matches what API expects.
  // Old code: saveOrUpdateStation(vm.form)
  // The form should match the structure.
  // Row in table is FLATTENED (one detail per row).
  // But Modal expects `stationDetails` array.
  // This is a problem. The table row is one detail item merged with station info.
  // If I edit a row, am I editing the whole station or just that detail?
  // Old code: `vm.form = cloneDeep(row)`.
  // But wait, `listFilter` does: `arr.push(newListItem)`. `newListItem` has `stationDetails` (the original array) AND the properties of ONE detail merged in.
  // So `row` actually contains the FULL `stationDetails` array from the parent station (because `merge(newList, newObj)` merges detail props onto station props, but `newList` (clone of `list[i]`) still has `stationDetails` array).
  // So yes, `row` has the full list.
  console.log(row, ' -- row --')

  currentData.value = {
    ...row,
    stationDetails: row.stationDetails.map((item: any) => ({
      ...item,
      frequencyChannel: item.frequencyChannel.includes(',')
        ? item.frequencyChannel.split(',')
        : [item.frequencyChannel],
    })),
  }
  dialogVisible.value = true
}

const handleStatusChange = async (row: any) => {
  // row.statusId is the detail ID

  console.log(row, 'row-------')
  const success = await updateStatus(row.statusId, !row.status)
  if (success) {
    getData(searchQuery.value)
  }
}

const handleEnable = async () => {
  if (!tableRef.value.getSelection().length) {
    ElMessage.warning('请选择要启用的地面站')
    return
  }

  const success = await enableStatus(
    tableRef.value.getSelection().map((item: any) => item.id)
  )
  if (success) {
    getData(searchQuery.value)
  }
}

const handleDisable = async () => {
  if (!tableRef.value.getSelection().length) {
    ElMessage.warning('请选择要禁用的地面站')
    return
  }

  const success = await disableStatus(
    tableRef.value.getSelection().map((item: any) => item.id)
  )
  if (success) {
    getData(searchQuery.value)
  }
}

const handleDelete = async (row: any) => {
  // row.id is station ID?
  // In `listFilter`: `newObj.statusId = newObj.id; delete newObj.id`.
  // `newList` is clone of `list[i]`. `list[i].id` is station ID.
  // `merge` keeps `id` from `newList` if `newObj` doesn't have it (and we deleted it).
  // So `row.id` is station ID.
  const success = await deleteStation(row.id, row.name)
  if (success) {
    getData(searchQuery.value)
  }
}

const handleDeleteList = async () => {
  if (!tableRef.value.getSelection().length) {
    ElMessage.warning('请选择要删除的地面站')
    return
  }

  const success = await deleteStation(
    tableRef.value.getSelection().map((item: any) => item.id),
    tableRef.value.getSelection().map((item: any) => item.name)
  )
  if (success) {
    getData(searchQuery.value)
  }
}

const handleSave = async (formData: any, fun?: () => void) => {
  const success = await saveStation(formData)
  if (success) {
    dialogVisible.value = false
    getData(searchQuery.value)
  }
  fun?.()
}

const handleSelectionChange = (val: any[]) => {
  selection.value = val
}
</script>

<style scoped lang="scss"></style>
