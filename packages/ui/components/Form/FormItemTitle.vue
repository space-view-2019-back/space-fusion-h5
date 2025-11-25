<template>
  <div>
    <div
      class="form-container-header"
      :class="{ 'default-margin-top': defaultMarginTop }"
    >
      <span class="form-container-dot"></span>
      {{ title }}
    </div>

    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { withDefaults } from 'vue'

withDefaults(
  defineProps<{
    title: string
    defaultMarginTop?: boolean
  }>(),
  {
    defaultMarginTop: true,
  }
)
</script>

<style scoped lang="scss">
.form-container-header {
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid var(--border-dark);
  padding-bottom: 22px;
  font-weight: bold;
  color: var(--text-primary);

  &.default-margin-top {
    margin-top: 38px;
  }
}

.form-container-dot {
  margin-right: 8px;
  height: 8px;
  width: 8px;
  border-radius: 50%;
  background-color: var(--primary-color);
}
</style>
