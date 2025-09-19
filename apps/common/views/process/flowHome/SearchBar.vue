<template>
  <div class="search-bar">
    <Button
      style="margin-left: auto"
      type="primary"
      :icon="Plus"
      @click="createProcess"
    >
      创建流程
    </Button>
  </div>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'

import { Button } from '../../../../../packages/ui'
import eventbus from '../../../utils/eventbus'

const emit = defineEmits(['update:search'])

const createProcess = () => {
  eventbus.$emit('openCreateFlowDialog', { mode: 'create' })
}
</script>

<style lang="scss" scoped>
.search-bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 8px 16px;
  gap: 8px;
  border-radius: 8px;
  background-color: var(--fill-dark);
}
</style>
