<template>
  <el-dropdown
    :placement="placement"
    :trigger="trigger"
    @command="handleCommand"
  >
    <slot></slot>
    <template #dropdown>
      <el-dropdown-menu>
        <slot name="dropdown"></slot>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>
<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    placement?:
      | 'top'
      | 'top-start'
      | 'top-end'
      | 'bottom'
      | 'bottom-start'
      | 'bottom-end'
    trigger?: 'click' | 'hover'
  }>(),
  {
    placement: 'top-start',
    trigger: 'hover',
  }
)

const emit = defineEmits<{
  (e: 'command', command: string): void
}>()

const handleCommand = (command: string) => {
  emit('command', command)
}
</script>

<style scoped lang="scss"></style>
