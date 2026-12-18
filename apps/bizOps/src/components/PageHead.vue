<template>
  <div class="page-head">
    <div class="page-head__main">
      <span class="accent"></span>
      <div class="page-head__text">
        <h2 class="title">{{ title }}</h2>
        <p v-if="desc" class="desc">{{ desc }}</p>
      </div>
    </div>
    <div v-if="$slots.actions" class="actions">
      <slot name="actions"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  /** 页面标题 */
  title: string
  /** 标题下方的说明文字 */
  desc?: string
}>()
</script>

<style lang="scss" scoped>
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.page-head__main {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.accent {
  width: 3px;
  height: 28px;
  border-radius: 2px;
  background: var(--primary-color);
  flex-shrink: 0;
}

.title {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
  letter-spacing: 0.04em;
  color: var(--text-primary);
  line-height: 1.3;
}

.desc {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--text-regular);
  line-height: 1.3;
}

.actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
</style>
