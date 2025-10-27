<template>
  <Tag
    v-bind="$attrs"
    effect="plain"
    size="small"
    :type="type"
    :class="[customType, 'custom-tag']"
    :style="{
      paddingLeft: `${padding}px`,
      paddingRight: `${padding}px`,
    }"
  >
    <slot></slot>
  </Tag>
</template>

<script setup lang="ts">
import { Tag } from '@monorepo/ui'

const props = withDefaults(
  defineProps<{
    type?: 'primary' | 'success' | 'warning' | 'info' | 'danger'
    // 自定义类型
    customType?: 'primary' | 'warning' | 'success' | 'info' | 'danger'
    // 内边距
    padding?: number
  }>(),
  {
    type: 'info',
    customType: 'primary',
    padding: 22,
  }
)
</script>

<style scoped lang="scss">
// .custom-tag {
//   display: flex;
//   align-items: center;
//   justify-content: center;
// }

.primary {
  border: 1px solid var(--color-primary-8);
  color: var(--color-primary);
  background-color: var(--color-primary-9);
}

.warning {
  border: 1px solid var(--color-warning-8);
  color: var(--color-warning);
  background-color: var(--color-warning-9);
}

.success {
  border: 1px solid var(--color-success-8);
  color: var(--color-success);
  background-color: var(--color-success-9);
}

.info {
  border: 1px solid var(--color-info-dark);
  color: var(--text-regular);
  background-color: var(--color-info);
}

.danger {
  border: 1px solid var(--color-error-8);
  color: var(--color-error);
  background-color: var(--color-error-9);
}

.complete-in-advance {
  border: 1px solid var(--complete-in-advance-8);
  color: var(--complete-in-advance);
  background-color: var(--complete-in-advance-9);
}
</style>
