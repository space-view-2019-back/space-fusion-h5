<template>
  <div>
    <!-- 开始节点 -->
    <div v-if="nodeData.type === 'start'" class="node-wrap">
      <StartNode :node="nodeData" />
    </div>

    <!-- 审批人节点 -->
    <div
      v-else-if="nodeData.type === 'approver' || nodeData.type === 'notifier'"
      class="node-wrap"
    >
      <UserNode :node="nodeData" />
    </div>

    <!-- 抄送人节点 -->
    <!-- <div v-else-if="nodeData.type === 'notifier'" class="node-wrap">
      <NotifierNode :node="nodeData" />
    </div> -->

    <!-- 条件分支节点 -->
    <div v-else-if="nodeData.type === 'route'" class="branch-wrap">
      <BranchWrap :node="nodeData" />
    </div>

    <!-- 递归渲染子节点 -->
    <template v-if="nodeData.childNode && nodeData.type !== 'route'">
      <FlowNode :node-data="nodeData.childNode" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

import BranchWrap from './BranchWrap.vue'
import StartNode from './StartNode.vue'
import UserNode from './UserNode.vue'

const props = defineProps({
  nodeData: {
    type: Object,
    required: true,
    default: () => ({}),
  },
})

onMounted(() => {
  console.log(props.nodeData, '---props.nodeData---')
})
</script>

<style scoped></style>
