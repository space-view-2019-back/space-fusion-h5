<template>
  <el-icon class="add-node-btn bottom-btn" v-if="showAddNode">
    <Plus />
    <div class="expand-bottom-btn"></div>
    <div class="bottom-btn-hover">
      <el-button
        @click="() => addBranchOrCard(NodeOperateTypeEnum.TECHNOLOGY)"
        v-debounce
      >
        <div class="btn-content">
          <svg-icon icon-class="setting" />
          <span>技术节点</span>
        </div>
      </el-button>
      <el-button
        @click="() => addBranchOrCard(NodeOperateTypeEnum.QUALITY)"
        v-debounce
      >
        <div class="btn-content">
          <svg-icon icon-class="security2" />
          <span>质量节点</span>
        </div>
      </el-button>
      <el-button
        @click="() => addBranchOrCard(NodeOperateTypeEnum.MILEPOST)"
        v-debounce
      >
        <div class="btn-content">
          <svg-icon icon-class="milestone" />
          <span>里程碑</span>
        </div>
      </el-button>
      <el-button
        v-if="showBranchButton"
        @click="() => addBranchOrCard(NodeOperateTypeEnum.BRANCH)"
        v-debounce
      >
        <div class="btn-content">
          <svg-icon icon-class="branch" />
          <span>并行分支</span>
        </div>
      </el-button>
    </div>
  </el-icon>
</template>

<script lang="ts" setup>
import { Plus } from '@element-plus/icons-vue'

import { computed } from 'vue'

import { useWorkFlowStore } from '@/store'

import { NodeOperateTypeEnum } from '../types'

const workFlowStore = useWorkFlowStore()

const props = withDefaults(
  defineProps<{
    user: {}
    addBranchOrCard: (type: NodeOperateTypeEnum) => void
    showBranchButton?: boolean
  }>(),
  {
    showBranchButton: true, // 设置 showBranchButton 的默认值为 true
  }
)

const showAddNode = computed(() => {
  return (
    workFlowStore.currentFlow !== 'FlowNodeData' &&
    !workFlowStore.gotoFlowInfo?.processId
  )
})
</script>

<style scoped></style>
