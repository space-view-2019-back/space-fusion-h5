<template>
  <div class="model-role-user-management">
    <SearchBar />
    <ModelRoleUserTable :user-store="userStore" />
    <ModelRoleUserDialog
      :model-role-list="modelRoleList"
      :user-store="userStore"
    />
    <BatchImportModelRoleUserDialog />
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'

import { onMounted, ref } from 'vue'

import { inputEmits } from 'element-plus'

import { getModelRolePageApi } from '@/api/wave/modelRole'
import { getModelRoleUserPageApi } from '@/api/wave/modelRoleUser'

import BatchImportModelRoleUserDialog from './components/BatchImportModelRoleUserDialog.vue'
import ModelRoleUserDialog from './components/ModelRoleUserDialog.vue'
import ModelRoleUserTable from './components/ModelRoleUserTable.vue'
import SearchBar from './components/SearchBar.vue'

const modelRoleList = ref<any[]>([])
const loadModelRoleList = async () => {
  const { status, info } = await getModelRolePageApi({
    current: 1,
    size: 9999,
  })
  if (status) {
    modelRoleList.value = (info?.records || []).map((item: any) => ({
      ...item,
      label: `${item.modelName} - ${item.roleName}`,
      value: item.id,
    }))
  }
}

const userStore = useUserStore()

onMounted(() => {
  loadModelRoleList()
  userStore.getUserListAndMap()
})
</script>

<style lang="scss" scoped>
.model-role-user-management {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
