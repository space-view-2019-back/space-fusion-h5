<template>
  <el-steps
    v-bind="$attrs"
    :active="active"
    finish-status="success"
    align-center
  >
    <slot></slot>
  </el-steps>
</template>

<script lang="ts" setup>
import { defineEmits, defineProps, withDefaults } from 'vue'

const props = withDefaults(
  defineProps<{
    active: number | string
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'next', active: number | string): void
}>()

const next = () => {
  emit('next', Number(props.active) + 1)
}
</script>
