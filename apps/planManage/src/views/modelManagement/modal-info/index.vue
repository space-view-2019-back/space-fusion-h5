<template>
  <div class="h-full">
    <Search />
    <Table class="h-[calc(100%-70px)]" />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

import { deptListApi } from '@/api/sat-basic/dept'
import { getUserListAllApi, getUserSelectList } from '@/api/sat-basic/UserModel'
import { useBaseStore } from '@/store/modules/baseManage'

import Search from './components/Search.vue'
import Table from './components/Table.vue'

const Base = useBaseStore()
</script>

<style scoped lang="scss"></style>
