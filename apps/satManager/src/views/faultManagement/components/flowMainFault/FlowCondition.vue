<template>
  <div class="flow-editor-node condition">
    <div class="flow-editor-node-container">
      <div class="larkflowpath node-condition">
        <div class="larkflow-filter-container" @click="handleCard">
          <i class="el-icon-close filter-close" @click.stop="delBranch"></i>
          <div class="node-condition-con">
            <span style="font-weight: bold">条件设置</span>
            <div class="condition-content">
              <span>{{ getPreFormula }}</span>
            </div>
          </div>
        </div>
        <!-- 删除分支时的蒙版 -->
        <div v-if="isShowMask" :class="{ 'condition-mask': isShowMask }">
          <el-button @click="isShowMask = false" size="small">取消</el-button>
          <el-button @click="confirmDelBranch" size="small">删除</el-button>
        </div>
      </div>
    </div>
    <div class="bottom-v-line"></div>
    <i class="el-icon-circle-plus-outline add-node-btn" @click="addCard"></i>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import eventbus from '@/utils/eventbus'

// Props
const props = defineProps<{
  data: any
}>()

// State
const isShowMask = ref(false)

// Computed
const getPreFormula = computed(() => {
  return props.data.preFormula
})

// Methods
const handleCard = () => {
  eventbus.$emit('showApplicationFault', props.data)
}

const addCard = () => {
  eventbus.$emit('addCard', props.data)
}

/**
 * 删除分支（条件）
 */
const delBranch = () => {
  isShowMask.value = true
}

const confirmDelBranch = () => {
  eventbus.$emit('delBranch', props.data)
  isShowMask.value = false
}
</script>
<style lang="scss" scoped>
.condition-content {
  height: 42px;
  overflow-y: scroll;
}
.condition-mask {
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  height: 102px;
  width: 310px;
  left: 0;
  top: 0;
  border-radius: 8px;
  background-color: rgba(0, 0, 0, 0.8);
  .el-button:nth-child(1) {
    background-color: transparent;
    color: #fff;
  }
}
</style>
