<template>
  <div
    class="flow-editor-node list-group-item route"
    v-if="data?.children?.length"
    :id="data.id"
  >
    <!-- 顶部箭头 -->
    <div class="top-arrow">
      <el-icon color="#c4c4c4"><ArrowDownBold /></el-icon>
    </div>
    <div class="top-h-line"></div>
    <el-button
      v-debounce
      class="add-branch add-branch-btn"
      v-if="
        workFlowStore.currentFlow !== 'FlowNodeData' &&
        hasAuth('节点添加', route)
      "
      plain
      round
      @click="addBranch"
      type="primary"
    >
      添加分支
    </el-button>
    <el-button class="add-branch" type="primary" v-else plain round disabled>
      分支
    </el-button>
    <div class="branches">
      <flow-branch
        :data="item"
        v-for="item in data?.children"
        :key="item.fakeId"
      />
    </div>
    <div class="bottom-h-line"></div>
    <div class="bottom-v-line"></div>
    <!-- <el-icon
      class="add-node-btn bottom-btn"
      v-if="workFlowStore.currentFlow !== 'FlowNodeData'"
    >
      <Plus />
      <div class="expand-bottom-btn"></div>
      <div class="add-node-btn-con">
        <div @click="addBranchOrCard(NodeOperateTypeEnum.TECHNOLOGY)">
          <svg-icon icon-class="setting" size="14" />
          <span>技术节点</span>
        </div>
        <div @click="addBranchOrCard(NodeOperateTypeEnum.QUALITY)">
          <svg-icon icon-class="security2" size="14" />
          <span>质量节点</span>
        </div>
        <div @click="addBranchOrCard(NodeOperateTypeEnum.MILEPOST)">
          <svg-icon icon-class="milestone" size="14" />
          <span>里程碑</span>
        </div>
        <div @click="addBranchOrCard(NodeOperateTypeEnum.BRANCH)">
          <svg-icon icon-class="branch" size="14" />
          <span>分支</span>
        </div>
      </div>
    </el-icon> -->
    <AddNode :user="user" :add-branch-or-card="addBranchOrCard" />
  </div>
</template>
<script setup lang="ts">
import { hasAuth } from '@common/directive/vAuth'
import { ArrowDownBold, Plus } from '@element-plus/icons-vue'

import { useRoute } from 'vue-router'

import { useUserStore, useWorkFlowStore } from '@/store'
import EvenBus from '@/utils/eventbus'

import { NodeOperateTypeEnum } from '../types'
import AddNode from './AddNode.vue'
import FlowBranch from './FlowBranch.vue'

const workFlowStore = useWorkFlowStore()
const route = useRoute()
const props = defineProps({
  data: { type: Object },
})

const user = useUserStore()
function addBranch() {
  EvenBus.$emit('addSiblingBranch', props.data)
}
function addBranchOrCard(type: NodeOperateTypeEnum) {
  if (type === NodeOperateTypeEnum.BRANCH) {
    EvenBus.$emit('addBranch', props.data)
  } else {
    EvenBus.$emit('addCard', { propsData: props.data, nodeType: type })
  }
}
</script>
<style lang="scss" scoped>
.add-node-btn {
  z-index: 9;
}

.add-node-btn-con {
  position: absolute;
  top: -12px;
  left: 34px;
  z-index: 9;
  display: none;
  padding: 10px;
  background-color: var(--bg-page);
  border-radius: 4px;
  box-shadow: 0 4px 16px 0 rgb(0 0 0 / 7.5%);

  div {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 76px;
    padding: 4px;
    border-radius: 4px;

    span {
      display: block;
      height: 22px;
      padding: 0 4px;
      font-size: 14px;
      font-style: normal;
      color: #5a5b6a;
    }

    .flow-icon {
      width: 1em;
      height: 1em;
      overflow: hidden;
      vertical-align: -0.15em;
      fill: #1677ff;
    }
  }

  & > div:hover {
    background-color: #4d82ff33;
  }
}

.bottom-btn {
  position: relative;

  &:hover .add-node-btn-con {
    display: flex !important;
    justify-content: space-between;
  }
}

.expand-bottom-btn {
  position: absolute;
  top: 0;
  left: 0;
  width: 35px;
  height: 35px;

  &:hover + .bottom-btn .add-node-btn-con {
    display: flex !important;
    justify-content: space-between;
  }
}

.add-branch {
  width: 80px;
  height: 28px;
  padding: 7px 15px;
}

:deep(.bottom-btn-hover) {
  position: absolute;
  top: -12px;
  left: 34px;
  z-index: 9;
  display: none;
  padding: 10px;
  background-color: var(--fill-dark);
  border-radius: 8px;
  box-shadow: 0 4px 16px 0 rgb(0 0 0 / 7.5%);

  .el-button {
    width: 74px;
    height: 56px;
    padding: 0;
    margin: 0;
    border: none;

    .btn-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;

      .svg-icon {
        font-size: 16px;
      }
    }
  }
}

:deep(.bottom-btn) {
  position: relative;

  &:hover .bottom-btn-hover {
    display: flex !important;
    justify-content: space-between;
  }
}

:deep(.expand-bottom-btn) {
  position: absolute;
  top: 0;
  left: 0;
  width: 35px;
  height: 35px;

  &:hover + .bottom-btn .bottom-btn-hover {
    display: flex !important;
    justify-content: space-between;
  }
}
</style>
