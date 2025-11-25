<template>
  <div class="budget-reporting-list">
    <SearchBar />
    <ListPage :projectList="projectList" />
    <CreateBudgetReportingDialog :projectList="projectList" />
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'

import { onMounted, shallowRef } from 'vue'

import { VueSelectVO } from '@/api/model'
import { getPlanSelectApi } from '@/api/project'

import CreateBudgetReportingDialog from './components/CreateBudgetReportingDialog.vue'
import ListPage from './components/ListPage.vue'
import SearchBar from './components/SearchBar.vue'

const userStore = useUserStore()

onMounted(() => {
  userStore.getUserListAndMap()
  getProjectList()
})

/**
 * 获取项目列表
 */
const projectList = shallowRef<VueSelectVO[]>([])
const getProjectList = async () => {
  const { status, info } = await getPlanSelectApi()
  if (status) {
    projectList.value = info
  }
}
</script>

<style lang="scss" scoped>
.budget-reporting-list {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
