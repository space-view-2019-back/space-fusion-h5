<template>
  <!-- 团队列表 -->
  <div class="flex h-full flex-col">
    <SystemSelect @change="handleChangeSystem" />
    <DetailsInfo />
  </div>
</template>

<script lang="ts" setup>
import { onMounted } from 'vue'

import { deptListApi } from '@/api/sat-basic/dept'
import { useAppStore, useUserStore } from '@/store'

import DetailsInfo from './components/DetailsInfo.vue'
import SystemSelect from './components/SystemSelect.vue'

const app = useAppStore()
const userStore = useUserStore()

userStore.getUserListAndMap()

/**
 * 获取部门列表
 */
onMounted(() => {
  getDeptList()
})
const getDeptList = async () => {
  const res = await deptListApi()
  if (res.status) {
    useUserStore().setDeptList(res.info)
  }
}

/**
 * 当前用户选择的系统，可能不是当前登录系统
 */
const handleChangeSystem = async (value: string) => {
  app.setSelectSystemId(value)
}
</script>
