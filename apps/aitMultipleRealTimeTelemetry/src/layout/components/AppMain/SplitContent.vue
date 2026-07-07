<template>
  <el-splitter class="split-content" @resize-end="handleResizeEnd">
    <el-splitter-panel
      v-for="path in tabsStore.pinnedPaths"
      :key="path"
      :min="280"
      :class="{ 'split-content-panel': tabsStore.pinnedPaths.length > 1 }"
    >
      <PagePane :path="path" />
    </el-splitter-panel>
  </el-splitter>
</template>

<script setup lang="ts">
import { useTabsStore } from '@/store/modules/tabs'

import PagePane from './PagePane.vue'

const tabsStore = useTabsStore()

const handleResizeEnd = () => {
  window.dispatchEvent(new CustomEvent('layout-pane-resize'))
}
</script>

<style scoped lang="scss">
.split-content {
  height: 100%;
  width: 100%;
  min-height: 0;
  min-width: 0;
  gap: 8px;
  --pane-shell-bg: linear-gradient(
    145deg,
    var(--primary-color-9) 0%,
    var(--fill-light) 46%,
    var(--fill-base) 100%
  );
  --pane-shell-border: var(--border-lighter);
  --pane-shell-shadow:
    0 8px 24px rgb(15 23 42 / 8%),
    inset 0 1px 0 rgb(255 255 255 / 70%);

  :deep(.split-content-panel) {
    position: relative;
    padding: 10px;
    border: 1px solid var(--pane-shell-border);
    border-radius: 12px;
    background: var(--pane-shell-bg);
    box-shadow: var(--pane-shell-shadow);
  }

  :deep(.split-content-panel .page-pane) {
    border-color: var(--border-lighter);
    border-radius: 8px;
    background: var(--fill-base);
  }
}

:global(:root.dark) .split-content {
  --pane-shell-bg: linear-gradient(
    145deg,
    var(--primary-color-9) 0%,
    var(--fill-dark) 48%,
    var(--fill-base) 100%
  );
  --pane-shell-border: var(--border-dark);
  --pane-shell-shadow:
    0 10px 28px rgb(0 0 0 / 24%),
    inset 0 1px 0 rgb(255 255 255 / 5%);
}

::deep(.el-splitter-panel) {
  overflow: hidden;
}

::deep(.el-splitter-bar) {
  width: 8px !important;
  background: var(--bg-page);
}

::deep(.el-splitter-bar__dragger) {
  width: 8px !important;

  &::before {
    background-color: transparent !important;
  }
}
</style>
