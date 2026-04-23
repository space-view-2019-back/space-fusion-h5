<template>
  <div class="search-bar">
    <Button
      @click="handleAlternativeReferenceSat"
      type="primary"
      size="default"
      v-auth="['部署卫星配置', route]"
    >
      部署卫星配置
    </Button>
    <Button
      @click="handleAscendingNode"
      type="primary"
      v-auth="['升交点赤经配置', route]"
    >
      升交点赤经配置
    </Button>
    <Button
      @click="handleRelativePhase"
      type="primary"
      v-auth="['相对纬度幅角', route]"
    >
      相对纬度幅角
    </Button>
    <Button
      @click="handleDeploymentParams"
      type="primary"
      v-auth="['部署参数配置', route]"
    >
      部署参数配置
    </Button>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'

import { Button } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

const route = useRoute()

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
