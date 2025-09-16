<template>
  <div class="flow-chart-container">
    <FlowNode :node-data="flowData?.processJson" />
    <!-- 结束节点 -->
    <EndNode />
  </div>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { computed, onMounted, onUnmounted } from 'vue'

import { useProcessStore } from '../../../store'
import eventbus from '../../../utils/eventbus'
import EndNode from './EndNode.vue'
import FlowNode from './FlowNode.vue'

const processStore = useProcessStore()

const flowData = computed(() => processStore.processInfo)

const deleteChildNode = (nodeId: string) => {
  // 递归查找并删除指定节点的 childNode
  const findAndDeleteChildNode = (node: any): boolean => {
    if (!node) return false

    // 如果当前节点的 nodeId 匹配，删除其 childNode
    if (node.nodeId === nodeId) {
      if (node.childNode) {
        delete node.childNode
        return true
      }
      return false
    }

    // 如果有 childNode，递归查找
    if (node.childNode) {
      if (findAndDeleteChildNode(node.childNode)) {
        return true
      }
    }

    // 如果是路由节点，需要在条件节点中查找
    if (
      node.type === 'route' &&
      node.conditionNodes &&
      Array.isArray(node.conditionNodes)
    ) {
      for (const conditionNode of node.conditionNodes) {
        if (findAndDeleteChildNode(conditionNode)) {
          return true
        }
      }
    }

    return false
  }

  // 从根节点开始查找并删除
  findAndDeleteChildNode(flowData.value?.processJson)
}

const deleteSelf = (nodeId: string) => {
  // 递归查找并删除指定节点的 childNode
  const findAndDeleteChildNode = (node: any): boolean => {
    if (!node) return false

    // 如果当前节点的 nodeId 匹配，删除其 childNode
    if (node.nodeId === nodeId) {
      if (node.childNode) {
        const newChildNode = cloneDeep(node.childNode?.childNode)
        node.childNode = newChildNode || void 0
        newChildNode && (newChildNode.prevId = node.nodeId)
        return true
      }
      return false
    }

    // 如果有 childNode，递归查找
    if (node.childNode) {
      if (findAndDeleteChildNode(node.childNode)) {
        return true
      }
    }

    // 如果是路由节点，需要在条件节点中查找
    if (
      node.type === 'route' &&
      node.conditionNodes &&
      Array.isArray(node.conditionNodes)
    ) {
      for (const conditionNode of node.conditionNodes) {
        if (findAndDeleteChildNode(conditionNode)) {
          return true
        }
      }
    }

    return false
  }

  // 从根节点开始查找并删除
  findAndDeleteChildNode(flowData.value?.processJson)
  console.log(flowData.value?.processJson)
}

onMounted(() => {
  eventbus.$on('deleteChildNode', deleteChildNode)
  eventbus.$on('deleteSelf', deleteSelf)
})

onUnmounted(() => {
  eventbus.$off('deleteChildNode')
  eventbus.$off('deleteSelf')
})
</script>

<style lang="scss">
@import '../style/index.scss';
</style>
