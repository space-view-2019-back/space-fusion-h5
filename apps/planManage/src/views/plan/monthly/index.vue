<template>
  <div class="h-full">
    <div ref="searchRef">
      <Search />
    </div>
    <div :style="{ height: `calc(100% - ${height}px)` }">
      <Table />
    </div>
  </div>
</template>

<script setup lang="ts">
import { getAnnualNodeListApi } from '@planManage/api/contract/index'
import { useElementSize } from '@vueuse/core'

import { onMounted, ref } from 'vue'

import Search from './components/Search.vue'
import Table from './components/Table.vue'

// 获取合同节点
const getContractNode = async () => {
  const res = await getAnnualNodeListApi()
  console.log(res, '---res----')
  // Base.setParentNodeList(res.info)
}

const searchRef = ref<HTMLElement>()
const { height, width } = useElementSize(searchRef)

onMounted(() => {
  getContractNode()
})
</script>

<style scoped lang="scss"></style>
