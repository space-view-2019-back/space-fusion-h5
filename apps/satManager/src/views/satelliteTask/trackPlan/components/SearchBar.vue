<template>
  <div class="search-bar">
    <Button
      @click="handleAlternativeReferenceSat"
      type="primary"
      size="default"
    >
      部署卫星配置
    </Button>
    <Button @click="handleAscendingNode" type="primary">升交点赤经配置</Button>
    <Button @click="handleRelativePhase" type="primary">相对纬度幅角</Button>
    <Button @click="handleDeploymentParams" type="primary">部署参数配置</Button>
  </div>
</template>

<script setup lang="ts">
import { Button } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

// 打开升交点赤经配置对话框
const handleAscendingNode = () => {
  eventbus.$emit('openAscendingNodeDialog')
}

// 打开相对纬度幅角对话框
const handleRelativePhase = () => {
  eventbus.$emit('openRelativePhaseDialog')
}

// 打开部署参数配置对话框
const handleDeploymentParams = () => {
  eventbus.$emit('openDeploymentParamsDialog')
}

// 打开备选基准星对话框
const handleAlternativeReferenceSat = () => {
  eventbus.$emit('openAlternativeReferenceSatDialog')
}
</script>

<style lang="scss" scoped>
.search-bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 50px;
  padding: 0 16px;
  margin-bottom: 8px;
  border-radius: 8px;
  background-color: var(--fill-dark);
}
</style>
