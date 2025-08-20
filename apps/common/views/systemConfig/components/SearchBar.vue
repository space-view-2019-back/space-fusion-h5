<template>
  <div>
    <Button
      type="primary"
      @click="handleAddSystem"
      v-auth="['添加或编辑系统', route]"
    >
      添加系统
    </Button>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'

import { Button } from '../../../../../packages/ui'
import eventbus from '../../../utils/eventbus'

const route = useRoute()

const handleAddSystem = () => {
  eventbus.$emit('addOrEditSystem', null)
}
</script>

<style scoped lang="scss">
.search-bar {
  display: flex;
  align-items: center;
  height: 48px;
}
</style>
