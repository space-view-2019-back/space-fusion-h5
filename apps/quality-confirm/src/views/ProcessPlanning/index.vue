<template>
  <div class="h-full">
    <div ref="searchRef">
      <Search />
    </div>
    <div :style="{ height: `calc(100% - ${height}px)` }" class="mt-[10px]">
      <!-- <MainProcess /> -->
      <Table />
    </div>
  </div>
</template>

<script setup lang="ts">
import { getUserSelectList } from '@common/api/sat-basic/UserModel'
import { getAllModelListApi } from '@quality/api/wave/mode'
import { useProcessPlanningStore } from '@quality/store/modules/processPlanning'
import { useElementSize } from '@vueuse/core'

import { onMounted, ref } from 'vue'

import Search from './components/Search.vue'
import Table from './components/Table.vue'
import MainProcess from './MainProcess/index.vue'

const ProcessPlanning = useProcessPlanningStore()

const searchRef = ref<HTMLElement>()
// 监听Search高度
const { height } = useElementSize(searchRef)

/**
 * 获取用户下拉列表
 */
const userSelectList = async () => {
  const res = await getUserSelectList()
  if (res.status) {
    ProcessPlanning.setUserSelect(res.info)
  }
}

const getAllModelList = async () => {
  const res = await getAllModelListApi()
  if (res.status) {
    ProcessPlanning.setModelList(
      res.info.map((item: any) => ({
        label: item.modelName,
        value: item.id,
      }))
    )
  }
  // modelList.value
}

onMounted(() => {
  userSelectList()
  getAllModelList()
})
</script>

<style scoped lang="scss"></style>
