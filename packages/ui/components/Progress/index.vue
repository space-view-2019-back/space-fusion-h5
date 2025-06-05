<template>
  <el-progress
    v-bind="$attrs"
    :percentage="progress"
    :format="format"
    :type="type"
    :indeterminate="indeterminate"
  >
    <slot></slot>
  </el-progress>
</template>

<script setup lang="ts">
import { computed, withDefaults } from 'vue'

const props = withDefaults(
  defineProps<{
    percentage: number
    type?: 'line' | 'circle' | 'dashboard'
    indeterminate?: boolean
  }>(),
  {
    progress: 0,
    type: 'line',
    indeterminate: false,
  }
)

const progress = computed(() => props.percentage)
const format = (percentage: number) =>
  percentage === 100 ? 'Full' : `${percentage}%`
</script>

<style scoped lang="scss">
:deep(.el-progress__text) {
  min-width: 0;
}
</style>
