<template>
  <div class="flow-editor-node route">
    <div class="top-h-line"></div>
    <el-button
      class="add-branch"
      type="primary"
      plain
      round
      size="mini"
      @click="addBranch"
    >
      添加分支
    </el-button>
    <div class="branches">
      <FlowBranch
        :data="item"
        v-for="item in data.children"
        :key="item.fakeId"
      />
    </div>
    <div class="bottom-h-line"></div>
    <div class="bottom-v-line"></div>
    <i class="el-icon-circle-plus-outline add-node-btn bottom-btn">
      <div class="expand-bottom-btn"></div>
      <div class="add-node-btn-con">
        <div @click="addBranchOrCard('card')">
          <svg class="flow-icon">
            <use :xlink:href="'#iconleidian'" />
          </svg>
          <span>操作</span>
        </div>
        <div @click="addBranchOrCard('branch')">
          <svg class="flow-icon">
            <use :xlink:href="'#iconfenzhi'" />
          </svg>
          <span>分支</span>
        </div>
      </div>
    </i>
  </div>
</template>

<script setup lang="ts">
import eventbus from '@/utils/eventbus'

import FlowBranch from './FlowBranch.vue'

// Props
const props = defineProps<{
  data: any
}>()

// Methods
const addBranch = () => {
  eventbus.$emit('addSiblingBranch', props.data)
}

/**
 * 添加分支或操作
 * @param { 'branch' | 'card' } type
 */
const addBranchOrCard = (type: 'branch' | 'card') => {
  if (type === 'branch') {
    eventbus.$emit('addBranch', props.data)
  } else {
    eventbus.$emit('addCard', props.data)
  }
}
</script>
<style lang="scss" scoped>
.add-node-btn-con {
  background-color: #fff;
  display: none;
  position: absolute;
  padding: 10px;
  left: 34px;
  top: -12px;
  width: 180px;
  border-radius: 4px;
  z-index: 9;
  box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.075);
  div {
    display: flex;
    align-items: center;
    flex-direction: column;
    width: 76px;
    padding: 4px;
    border-radius: 4px;
    span {
      padding: 4px;
      font-size: 14px;
    }
    .flow-icon {
      width: 1em;
      height: 1em;
      vertical-align: -0.15em;
      fill: #1677ff;
      overflow: hidden;
    }
  }
  & > div:hover {
    background-color: #4d82ff33;
  }
  &:after {
    content: '';
    position: absolute;
    background-color: #fff;
    width: 10px;
    height: 10px;
    border-top: solid 4px #fff;
    border-right: solid 4px #fff;
    transform: rotate(-135deg);
    left: -3px;
    top: 18px;
    z-index: -1;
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
</style>
