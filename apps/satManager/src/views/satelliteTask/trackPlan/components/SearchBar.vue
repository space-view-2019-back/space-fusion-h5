<template>
  <div class="search-bar">
    <div class="flex flex-1 items-center">
      <Input
        v-model="searchName"
        placeholder="请输入名称筛选"
        clearable
        style="width: 200px"
        @input="handleSearch"
      />
    </div>
    <Button @click="handleAscendingNode" type="primary">升交点赤经配置</Button>
    <Button @click="handleRelativePhase" type="primary">相对相位配置</Button>
    <Button @click="handleDeploymentParams" type="primary">部署参数配置</Button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { Button, Input } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

const searchName = ref('')

// 名称筛选（前端筛选）
const handleSearch = () => {
  eventbus.$emit('filterTrackPlan', searchName.value)
}

// 打开升交点赤经配置对话框
const handleAscendingNode = () => {
  eventbus.$emit('openAscendingNodeDialog')
}

// 打开相对相位配置对话框
const handleRelativePhase = () => {
  eventbus.$emit('openRelativePhaseDialog')
}

// 打开部署参数配置对话框
const handleDeploymentParams = () => {
  eventbus.$emit('openDeploymentParamsDialog')
}
</script>

<style lang="scss" scoped>
.search-bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  height: 50px;
  padding: 0 16px;
  border-radius: 8px;
  background-color: var(--fill-dark);
}
</style>
