<template>
  <div
    class="node-wrap-box start-node"
    :class="[
      `node_${node.nodeId}`,
      processStore.currentNode?.nodeId === node.nodeId ? 'node-active' : '',
    ]"
    :id="node.nodeId"
    @click="openDrawer"
  >
    <div>
      <div class="title start" style="background: rgb(87, 106, 149)">
        <span>{{ node.name }}</span>
      </div>
      <div class="content">
        <div class="text">{{ getStartNodeText(node) }}</div>
        <span role="img" aria-label="right" class="anticon anticon-right arrow">
          <el-icon :size="16"><ArrowRight /></el-icon>
        </span>
      </div>
    </div>
  </div>
  <AddNodeBtn :node="node" />
</template>

<script setup lang="ts">
import { ArrowRight } from '@element-plus/icons-vue'

import { useProcessStore, useUserStore } from '../../../store'
import eventbus from '../../../utils/eventbus'
import AddNodeBtn from './AddNodeBtn.vue'

interface Props {
  node: any
}

const props = defineProps<Props>()

const processStore = useProcessStore()
const userStore = useUserStore()

const openDrawer = () => {
  processStore.setCurrentNode(props.node)
  eventbus.$emit('showDrawer')
}

const getStartNodeText = (node: any) => {
  return node.properties?.userList?.length > 0
    ? node.properties.userList
        .map((item: any) => userStore.idNicknameMap[item])
        .join('，')
    : '公司所有人'
}
</script>

<style scoped lang="scss"></style>
