<template>
  <div>
    <Button type="primary" @click="handleAddSystem">添加系统</Button>
  </div>
</template>

<script setup lang="ts">
import { Button } from '../../../../../packages/ui'
import eventbus from '../../../utils/eventbus'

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
