<template>
  <div class="model-management">
    <SearchBar />
    <ModelTable />
    <ModelDialog />
  </div>
</template>

<script setup lang="ts">
import { getUserSelectList } from '@common/api/sat-basic/UserModel'
import { useModelStore } from '@quality/store/modules/model'

import { onMounted } from 'vue'

import ModelDialog from './components/ModelDialog.vue'
import ModelTable from './components/ModelTable.vue'
import SearchBar from './components/SearchBar.vue'

const Model = useModelStore()

/**
 * 获取用户下拉列表
 */
const userSelectList = async () => {
  const res = await getUserSelectList()
  if (res.status) {
    Model.setUserSelect(res.info)
  }
}

onMounted(() => {
  userSelectList()
})
</script>

<style lang="scss" scoped>
.model-management {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
