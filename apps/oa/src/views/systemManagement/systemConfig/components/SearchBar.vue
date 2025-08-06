<template>
  <div class="flex h-[48px] items-center">
    <Button type="primary" @click="handleAddSystem">添加系统</Button>
  </div>
</template>

<script setup lang="ts">
import { Button } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

const handleAddSystem = () => {
  eventbus.$emit('addOrEditSystem', null)
}
</script>

<style scoped lang="scss"></style>
