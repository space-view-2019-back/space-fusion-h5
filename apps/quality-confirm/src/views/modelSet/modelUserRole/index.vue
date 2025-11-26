<template>
  <div class="model-user-role-management">
    <SearchBar />
    <UserRoleTable
      :model-list="modelList"
      :role-list="roleList"
      :user-store="userStore"
    />
    <UserRoleDialog
      :model-list="modelList"
      :user-store="userStore"
      :role-list="roleList"
    />
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'

import { onMounted, ref } from 'vue'

import { getAllModelListApi } from '@/api/wave/mode'
import { getAllRoleListApi } from '@/api/wave/role'

import SearchBar from './components/SearchBar.vue'
import UserRoleDialog from './components/UserRoleDialog.vue'
import UserRoleTable from './components/UserRoleTable.vue'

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

const userStore = useUserStore()

onMounted(() => {
  loadModelList()
  loadRoleList()
  userStore.getUserListAndMap()
})
</script>

<style lang="scss" scoped>
.model-user-role-management {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
