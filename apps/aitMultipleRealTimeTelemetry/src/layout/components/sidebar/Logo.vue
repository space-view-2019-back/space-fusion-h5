<template>
  <div class="logo-container">
    <div class="logo-content">
      <div class="current-system-logo">
        <svg-icon icon-class="stytem-logo" size="58" />
      </div>

      <div
        class="system-name"
        :class="{
          'hidden-name': !isExpand && !appStore.isMobile,
          'visible-name': isExpand || appStore.isMobile,
        }"
      >
        AIT多星实时遥测
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useAppStore } from '@common/store'

import { computed } from 'vue'

defineProps({
  isExpand: {
    type: Boolean,
    default: false,
  },
})
const appStore = useAppStore()
</script>
<style lang="scss" scoped>
.logo-container {
  margin-bottom: 24px;
  padding: 12px 0;
}

.logo-content {
  position: relative;
  margin-left: 6px;
  display: flex;
  height: 36px;
  cursor: pointer;
  flex-wrap: nowrap;
  align-items: center;
}

:deep(.current-system-logo) {
  svg {
    width: 32px !important;
    height: 32px !important;
  }
}

.system-name {
  font-size: 16px;
  font-weight: bold;
  white-space: nowrap;
  color: var(--text-primary);
  transition: all 0.3s;

  &.hidden-name {
    width: 0;
    overflow: hidden;
    opacity: 0;
  }

  &.visible-name {
    margin-left: 16px;
    width: 96px;
  }
}
</style>
