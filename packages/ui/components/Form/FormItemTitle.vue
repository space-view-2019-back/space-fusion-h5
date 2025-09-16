<template>
  <div>
    <div class="form-container-header">
      <span class="form-container-dot"></span>
      {{ title }}
    </div>

    <slot></slot>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string
}>()
</script>

<style scoped lang="scss">
.form-container-header {
  margin-top: 38px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid var(--border-dark);
  padding-bottom: 22px;
  font-weight: bold;
  color: var(--text-primary);
}

.form-container-dot {
  margin-right: 8px;
  height: 8px;
  width: 8px;
  border-radius: 50%;
  background-color: var(--primary-color);
}
</style>
