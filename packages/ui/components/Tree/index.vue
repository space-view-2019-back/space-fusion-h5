<template>
  <el-tree
    ref="treeRef"
    :data="props.data"
    :empty-text="props.emptyText"
    :node-key="props.nodeKey"
    :props="props.props"
    :render-after-expand="props.renderAfterExpand"
    :load="props.load"
    :render-content="props.renderContent"
    :highlight-current="props.highlightCurrent"
    :default-expand-all="props.defaultExpandAll"
    :expand-on-click-node="props.expandOnClickNode"
    :check-on-click-node="props.checkOnClickNode"
    :auto-expand-parent="props.autoExpandParent"
    :default-expanded-keys="props.defaultExpandedKeys"
    :show-checkbox="props.showCheckbox"
    :check-strictly="props.checkStrictly"
    :default-checked-keys="props.defaultCheckedKeys"
    :current-node-key="props.currentNodeKey"
    :filter-node-method="props.filterNodeMethod"
    :accordion="props.accordion"
    :indent="props.indent"
    :icon="props.icon"
    :lazy="props.lazy"
    :draggable="props.draggable"
    :allow-drag="props.allowDrag"
    :allow-drop="props.allowDrop"
    :label="props.label"
    @node-click="handleNodeClick"
    @node-contextmenu="handleNodeContextmenu"
    @check-change="handleCheckChange"
    @check="handleCheck"
    @current-change="handleCurrentChange"
    @node-expand="handleNodeExpand"
    @node-collapse="handleNodeCollapse"
    @node-drag-start="handleNodeDragStart"
    @node-drag-enter="handleNodeDragEnter"
    @node-drag-leave="handleNodeDragLeave"
    @node-drag-over="handleNodeDragOver"
    @node-drag-end="handleNodeDragEnd"
    @node-drop="handleNodeDrop"
  >
    <template v-if="$slots.default" #default="nodeSlotProps">
      <slot :node="nodeSlotProps.node" :data="nodeSlotProps.data"></slot>
    </template>
  </el-tree>
</template>

<script lang="ts" setup>
import { TreeNodeData } from 'element-plus/es/components/tree/src/tree.type'

import { ref } from 'vue'

import type { TreeInstance, TreeNode } from 'element-plus'
import { ElTree } from 'element-plus'

interface CustomTreeProps {
  // Include all Element Plus Tree props with their original types
  data?: Array<{ [key: string]: any }>
  emptyText?: string
  nodeKey?: string
  props?: object
  renderAfterExpand?: boolean
  load?: (
    node: TreeNode,
    resolve: (data: Array<{ [key: string]: any }>) => void,
    reject: (error: Error) => void
  ) => void
  renderContent?: (
    h: any,
    {
      node,
      data,
      store,
    }: { node: TreeNode; data: { [key: string]: any }; store: any }
  ) => void
  highlightCurrent?: boolean
  defaultExpandAll?: boolean
  expandOnClickNode?: boolean
  checkOnClickNode?: boolean
  autoExpandParent?: boolean
  defaultExpandedKeys?: Array<string | number>
  showCheckbox?: boolean
  checkStrictly?: boolean
  defaultCheckedKeys?: Array<string | number>
  currentNodeKey?: string | number
  filterNodeMethod?: (
    value: string,
    data: { [key: string]: any },
    node: TreeNode
  ) => boolean
  accordion?: boolean
  indent?: number
  icon?: string
  lazy?: boolean
  draggable?: boolean
  allowDrag?: (node: TreeNode) => boolean
  allowDrop?: (
    draggingNode: TreeNode,
    dropNode: TreeNode,
    type: string
  ) => boolean
  label?: string | ((data: { [key: string]: any }, node: TreeNode) => string)
}

const props = withDefaults(defineProps<CustomTreeProps>(), {
  renderAfterExpand: true,
  expandOnClickNode: true,
  checkOnClickNode: false,
  autoExpandParent: true,
  highlightCurrent: false,
  defaultExpandAll: false,
  showCheckbox: false,
  checkStrictly: false,
  accordion: false,
  indent: 18,
  lazy: false,
  draggable: false,
})

// Forward all events
const emit = defineEmits([
  'node-click',
  'node-contextmenu',
  'check-change',
  'check',
  'current-change',
  'node-expand',
  'node-collapse',
  'node-drag-start',
  'node-drag-enter',
  'node-drag-leave',
  'node-drag-over',
  'node-drag-end',
  'node-drop',
])

// Get a reference to the internal Tree instance
const treeRef = ref<TreeInstance>()

// Event handlers - simply pass events through
const handleNodeClick = (
  data: { [key: string]: any },
  node: TreeNode,
  e: MouseEvent
) => {
  emit('node-click', data, node, e)
}

const handleNodeContextmenu = (
  e: Event,
  data: { [key: string]: any },
  node: TreeNode
) => {
  emit('node-contextmenu', e, data, node)
}

const handleCheckChange = (
  data: { [key: string]: any },
  checked: boolean,
  indeterminate: boolean
) => {
  emit('check-change', data, checked, indeterminate)
}

const handleCheck = (
  data: { [key: string]: any },
  checkedInfo: {
    checkedKeys: Array<string | number>
    checkedNodes: Array<{ [key: string]: any }>
    halfCheckedKeys: Array<string | number>
    halfCheckedNodes: Array<{ [key: string]: any }>
  }
) => {
  emit('check', data, checkedInfo)
}

const handleCurrentChange = (data: { [key: string]: any }, node: TreeNode) => {
  emit('current-change', data, node)
}

const handleNodeExpand = (data: { [key: string]: any }, node: TreeNode) => {
  emit('node-expand', data, node)
}

const handleNodeCollapse = (data: { [key: string]: any }, node: TreeNode) => {
  emit('node-collapse', data, node)
}

const handleNodeDragStart = (node: TreeNode, event: DragEvent) => {
  emit('node-drag-start', node, event)
}

const handleNodeDragEnter = (
  draggingNode: TreeNode,
  dropNode: TreeNode,
  event: DragEvent
) => {
  emit('node-drag-enter', draggingNode, dropNode, event)
}

const handleNodeDragLeave = (
  draggingNode: TreeNode,
  dropNode: TreeNode,
  event: DragEvent
) => {
  emit('node-drag-leave', draggingNode, dropNode, event)
}

const handleNodeDragOver = (
  draggingNode: TreeNode,
  dropNode: TreeNode,
  event: DragEvent
) => {
  emit('node-drag-over', draggingNode, dropNode, event)
}

const handleNodeDragEnd = (
  draggingNode: TreeNode,
  dropNode: TreeNode,
  dropType: 'before' | 'after' | 'inner' | undefined,
  event: DragEvent
) => {
  emit('node-drag-end', draggingNode, dropNode, dropType, event)
}

const handleNodeDrop = (
  draggingNode: TreeNode,
  dropNode: TreeNode,
  dropType: 'before' | 'after' | 'inner' | undefined,
  event: DragEvent
) => {
  emit('node-drop', draggingNode, dropNode, dropType, event)
}

// Expose all original methods of ElTree
defineExpose({
  // Forward all methods from the underlying El-Tree component
  filter: (value: string) => treeRef.value?.filter(value),
  updateKeyChildren: (
    key: string | number,
    data: Array<{ [key: string]: any }>
  ) => treeRef.value?.updateKeyChildren(key, data),
  getCheckedNodes: (leafOnly?: boolean, includeHalfChecked?: boolean) =>
    treeRef.value?.getCheckedNodes(leafOnly, includeHalfChecked),
  setCheckedNodes: (nodes: any, leafOnly?: boolean) =>
    treeRef.value?.setCheckedNodes(nodes, leafOnly),
  getCheckedKeys: (leafOnly?: boolean) =>
    treeRef.value?.getCheckedKeys(leafOnly),
  setCheckedKeys: (keys: Array<string | number>, leafOnly?: boolean) =>
    treeRef.value?.setCheckedKeys(keys, leafOnly),
  setChecked: (key: string | number, checked: boolean, deep: boolean) =>
    treeRef.value?.setChecked(key, checked, deep),
  getHalfCheckedNodes: () => treeRef.value?.getHalfCheckedNodes(),
  getHalfCheckedKeys: () => treeRef.value?.getHalfCheckedKeys(),
  getCurrentKey: () => treeRef.value?.getCurrentKey(),
  getCurrentNode: () => treeRef.value?.getCurrentNode(),
  setCurrentKey: (key: string | number, shouldAutoExpandParent?: boolean) =>
    treeRef.value?.setCurrentKey(key, shouldAutoExpandParent),
  setCurrentNode: (node: any, shouldAutoExpandParent?: boolean) =>
    treeRef.value?.setCurrentNode(node, shouldAutoExpandParent),
  getNode: (key: string | number) => treeRef.value?.getNode(key),
  remove: (key: TreeNodeData) => treeRef.value?.remove(key),
  append: (
    data: { [key: string]: any },
    parentNode: { [key: string]: any } | string | number
  ) => treeRef.value?.append(data, parentNode),
  insertBefore: (
    data: { [key: string]: any },
    refNode: { [key: string]: any } | string | number
  ) => treeRef.value?.insertBefore(data, refNode),
  insertAfter: (
    data: { [key: string]: any },
    refNode: { [key: string]: any } | string | number
  ) => treeRef.value?.insertAfter(data, refNode),
  // Allow direct access to the tree instance if needed
  treeRef,
})
</script>

<style scoped>
/* You can add custom styles here */
</style>
