<template>
  <div class="index-container">
    <Sidebar />
    <UserTable />

    <UserDialog />
    <UserPermissionDialog />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

import { getRoleListApi, getSourceListApi } from '../../api/sat-basic/UserModel'
import { useUserStore } from '../../store'
import Sidebar from './components/Sidebar.vue'
import UserDialog from './components/userDialog.vue'
import UserPermissionDialog from './components/UserPermissionDialog.vue'
import UserTable from './components/UserTable.vue'

const User = useUserStore()

onMounted(() => {
  getRoleList()
  getSourceList()
})

const getRoleList = async () => {
  const res = await getRoleListApi()
  User.setRoleList(res.info)
}

/**
 * 获取来源列表
 */
const getSourceList = async () => {
  const res = await getSourceListApi()
  if (res.status) {
    User.setSourceList(res.info)
  }
}
</script>

<style scoped lang="scss">
.index-container {
  display: flex;
  gap: 8px;
}
</style>
