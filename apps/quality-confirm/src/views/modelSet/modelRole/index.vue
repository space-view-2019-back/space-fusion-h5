<template>
  <div class="model-role-management">
    <SearchBar />
    <ModelRoleTable />
    <ModelRoleDialog :model-list="modelList" :role-list="roleList" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { getAllModelListApi } from '@/api/wave/mode'
import { getAllRoleListApi } from '@/api/wave/role'

import ModelRoleDialog from './components/ModelRoleDialog.vue'
import ModelRoleTable from './components/ModelRoleTable.vue'
import SearchBar from './components/SearchBar.vue'

/**
 * 型号列表
 */
const modelList = ref<any[]>([])
const modelLoading = ref(false)
const loadModelList = async () => {
  if (modelList.value.length > 0) return
  modelLoading.value = true
  try {
    const { status, info } = await getAllModelListApi()
    if (status) {
      modelList.value = (info || []).map((item: any) => ({
        label: item.modelName,
        value: item.id,
      }))
    }
  } finally {
    modelLoading.value = false
  }
}

/**
 * 角色列表
 */
const roleList = ref<any[]>([])
const roleLoading = ref(false)
const loadRoleList = async () => {
  if (roleList.value.length > 0) return
  roleLoading.value = true
  try {
    const { status, info } = await getAllRoleListApi()
    if (status) {
      roleList.value = (info || []).map((item: any) => ({
        label: item.roleName,
        value: item.id,
      }))
    }
  } finally {
    roleLoading.value = false
  }
}

onMounted(() => {
  loadModelList()
  loadRoleList()
})
</script>

<style lang="scss" scoped>
.model-role-management {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
