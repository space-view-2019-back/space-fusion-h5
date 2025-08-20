<template>
  <Tag v-bind="$attrs" effect="plain" :type="type" :class="customType">
    <span>
      <svg-icon icon-class="edit" size="22" color="var(--icon-primary)" />
    </span>
  </Tag>
</template>

<script setup lang="ts">
import { Tag } from '@monorepo/ui'

const props = withDefaults(
  defineProps<{
    type: 'primary' | 'success' | 'warning' | 'info' | 'danger'
    // 自定义类型
    customType: 'user-name'
  }>(),
  {
    type: 'info',
  }
)
</script>

<style scoped lang="scss">
.user-name {
  border: 1px solid var(--success-8);
  color: var(--success);
  background-color: var(--success-9);
}
</style>
