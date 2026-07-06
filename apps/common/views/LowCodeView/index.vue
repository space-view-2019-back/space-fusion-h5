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
import { useElementSize } from '@vueuse/core'

import { onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'

import Search from './components/Search.vue'
import Table from './components/Table.vue'
import { useFormInit } from './hooks/useFormInit'

const searchRef = ref<HTMLElement>()
// 监听Search高度
const { height } = useElementSize(searchRef)

// 获取路由实例
const route = useRoute()

// 表单初始化
const { initForm } = useFormInit()

// 页面初始化完成后获取动态路由参数
onMounted(() => {
  initForm(route.fullPath)
})
</script>

<style scoped lang="scss"></style>
