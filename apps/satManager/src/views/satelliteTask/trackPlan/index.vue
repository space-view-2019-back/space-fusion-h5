<template>
  <div class="track-plan-page">
    <SearchBar />
    <TableList />
    <!-- 升交点赤经配置对话框 -->
    <AscendingNodeDialog />

    <!-- 相对相位配置对话框 -->
    <RelativePhaseDialog />

    <!-- 部署参数配置对话框 -->
    <DeploymentParamsDialog />
  </div>
</template>

<script setup lang="ts">
import AscendingNodeDialog from './components/AscendingNodeDialog.vue'
import DeploymentParamsDialog from './components/DeploymentParamsDialog.vue'
import RelativePhaseDialog from './components/RelativePhaseDialog.vue'
import SearchBar from './components/SearchBar.vue'
import TableList from './components/TableList.vue'
</script>

<style lang="scss" scoped>
.track-plan-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: 8px;
}
</style>
