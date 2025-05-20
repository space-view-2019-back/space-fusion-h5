<template>
  <el-dropdown-item :command="command">
    <slot></slot>
  </el-dropdown-item>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    icon?: string
    color?: string
    command?: string
  }>(),
  {
    icon: '',
    color: '',
    command: '',
  }
)
</script>

<style scoped lang="scss"></style>
