<template>
  <ElEmpty :description="description" />
</template>

<script setup lang="ts">
import { ElEmpty } from 'element-plus'

const props = withDefaults(defineProps<{
  description?: string
}>(), {
  description: '暂无数据'
})
</script>

<style scoped lang="scss"></style>
