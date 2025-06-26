<template>
  <el-step
    v-bind="$attrs"
    :title="title"
    :description="description"
    :icon="icon"
    :status="status"
  >
    <template #title>
      <slot name="title"></slot>
    </template>

    <template #description>
      <slot name="description"></slot>
    </template>
  </el-step>
</template>

<script lang="ts" setup>
import { defineProps, withDefaults } from 'vue'

const props = withDefaults(
  defineProps<{
    title: string
    description?: string
    icon?: string
    status?: '' | 'wait' | 'process' | 'finish' | 'error' | 'success'
  }>(),
  {}
)
</script>
