<template>
  <el-tree-select
    ref="treeSelectRef"
    :model-value="modelValue"
    v-bind="$attrs"
    :data="data"
    :props="props"
    :render-after-expand="renderAfterExpand"
    :load="load"
    :render-content="renderContent"
    :highlight-current="highlightCurrent"
    :default-expanded-keys="defaultExpandedKeys"
    :show-checkbox="showCheckbox"
    :check-strictly="checkStrictly"
    :default-checked-keys="defaultCheckedKeys"
    :current-node-key="currentNodeKey"
    :filter-node-method="
      isPinyinMatch ? pinyinFilterNodeMethod : filterNodeMethod
    "
    :accordion="accordion"
    :indent="indent"
    :icon="icon"
    :lazy="lazy"
    :draggable="draggable"
    :allow-drag="allowDrag"
    :allow-drop="allowDrop"
    :multiple="multiple"
    :check-on-click-node="checkOnClickNode"
    :default-expand-all="defaultExpandAll"
    :expand-on-click-node="expandOnClickNode"
    :check-descendants="checkDescendants"
    :placeholder="placeholder"
    :size="size"
    :disabled="disabled"
    :filterable="filterable"
    :clearable="clearable"
    :collapse-tags="collapseTags"
    :collapse-tags-tooltip="collapseTagsTooltip"
    :cache-data="cacheData"
    @update:model-value="
      (val: string | number | Array<string | number>) =>
        emit('update:modelValue', val)
    "
    @node-click="handleNodeClick"
    @node-expand="handleNodeExpand"
    @node-collapse="handleNodeCollapse"
    @check="handleCheck"
    @check-change="handleCheckChange"
    @current-change="handleCurrentChange"
    @node-drag-start="handleNodeDragStart"
    @node-drag-enter="handleNodeDragEnter"
    @node-drag-leave="handleNodeDragLeave"
    @node-drag-over="handleNodeDragOver"
    @node-drag-end="handleNodeDragEnd"
    @node-drop="handleNodeDrop"
    @visible-change="handleVisibleChange"
    @remove-tag="handleRemoveTag"
    @clear="handleClear"
  >
    <!-- 自定义节点内容插槽 -->
    <template v-if="$slots.default" #default="scope">
      <slot v-bind="scope"></slot>
    </template>

    <!-- 空内容插槽 -->
    <template v-if="$slots.empty" #empty>
      <slot name="empty"></slot>
    </template>

    <!-- 前缀插槽 -->
    <template v-if="$slots.prefix" #prefix>
      <slot name="prefix"></slot>
    </template>
  </el-tree-select>
</template>

<script lang="ts" setup>
import { TreeProps } from 'element-plus/es/components/table/src/table/defaults'
import PinyinMatch from 'pinyin-match'

import { Component, ref } from 'vue'
import { nextTick } from 'vue'

import type { TreeNode } from 'element-plus'
import { ElTreeSelect } from 'element-plus'

// 定义Props类型
interface Props {
  modelValue?: string | number | Array<string | number>
  data?: Array<{ [key: string]: any }>
  props?: Partial<TreeProps>
  renderAfterExpand?: boolean
  load?: (
    node: TreeNode,
    resolve: (data: Array<{ [key: string]: any }>) => void
  ) => void
  renderContent?: (
    h: any,
    {
      node,
      data,
      store,
    }: { node: TreeNode; data: { [key: string]: any }; store: any }
  ) => any
  highlightCurrent?: boolean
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
  icon?: string | Component
  lazy?: boolean
  draggable?: boolean
  allowDrag?: (node: TreeNode) => boolean
  allowDrop?: (
    draggingNode: TreeNode,
    dropNode: TreeNode,
    type: 'prev' | 'inner' | 'next'
  ) => boolean
  multiple?: boolean
  checkOnClickNode?: boolean
  defaultExpandAll?: boolean
  expandOnClickNode?: boolean
  checkDescendants?: boolean
  placeholder?: string
  size?: 'large' | 'default' | 'small'
  disabled?: boolean
  filterable?: boolean
  clearable?: boolean
  collapseTags?: boolean
  collapseTagsTooltip?: boolean
  cacheData?: Array<{ [key: string]: any }>
  isPinyinMatch?: boolean
}

// 定义Emits类型
type Emits = {
  (
    e: 'update:modelValue',
    value: string | number | Array<string | number>
  ): void
  (e: 'node-click', data: { [key: string]: any }, node: TreeNode): void
  (e: 'node-expand', data: { [key: string]: any }, node: TreeNode): void
  (e: 'node-collapse', data: { [key: string]: any }, node: TreeNode): void
  (
    e: 'check',
    data: { [key: string]: any },
    checkedInfo: {
      checkedKeys: Array<string | number>
      checkedNodes: Array<{ [key: string]: any }>
      halfCheckedKeys: Array<string | number>
      halfCheckedNodes: Array<{ [key: string]: any }>
    }
  ): void
  (
    e: 'check-change',
    data: { [key: string]: any },
    checked: boolean,
    indeterminate: boolean
  ): void
  (e: 'current-change', data: { [key: string]: any }, node: TreeNode): void
  (e: 'node-drag-start', node: TreeNode, event: DragEvent): void
  (
    e: 'node-drag-enter',
    draggingNode: TreeNode,
    dropNode: TreeNode,
    event: DragEvent
  ): void
  (
    e: 'node-drag-leave',
    draggingNode: TreeNode,
    dropNode: TreeNode,
    event: DragEvent
  ): void
  (
    e: 'node-drag-over',
    draggingNode: TreeNode,
    dropNode: TreeNode,
    event: DragEvent
  ): void
  (
    e: 'node-drag-end',
    draggingNode: TreeNode,
    dropNode: TreeNode,
    dropType: 'prev' | 'inner' | 'next',
    event: DragEvent
  ): void
  (
    e: 'node-drop',
    draggingNode: TreeNode,
    dropNode: TreeNode,
    dropType: 'prev' | 'inner' | 'next',
    event: DragEvent
  ): void
  (e: 'visible-change', visible: boolean): void
  (e: 'remove-tag', tagValue: string | number): void
  (e: 'clear'): void
}

const treeSelectRef = ref<InstanceType<typeof ElTreeSelect>>()

// 定义Props默认值
const props = withDefaults(defineProps<Props>(), {
  renderAfterExpand: true,
  highlightCurrent: false,
  showCheckbox: false,
  checkStrictly: false,
  accordion: false,
  indent: 16,
  lazy: false,
  draggable: false,
  multiple: false,
  checkOnClickNode: false,
  defaultExpandAll: false,
  expandOnClickNode: true,
  checkDescendants: false,
  disabled: false,
  filterable: false,
  clearable: false,
  collapseTags: false,
  collapseTagsTooltip: false,
  isPinyinMatch: true,
})

// 定义emits
const emit = defineEmits<Emits>()

// 事件处理函数
const handleNodeClick = (
  data: { [key: string]: any },
  node: TreeNode,
  e: MouseEvent
) => {
  // @ts-ignore
  emit('node-click', data, node, e)
}

const pinyinFilterNodeMethod = (keyword: string, data: any) => {
  if (!keyword) return true
  const match = PinyinMatch.match(data.label, keyword)
  return !!match // 将可能的 [number, number] 结果转换为布尔值
}

const handleNodeExpand = (data: { [key: string]: any }, node: TreeNode) => {
  emit('node-expand', data, node)
}

const handleNodeCollapse = (data: { [key: string]: any }, node: TreeNode) => {
  emit('node-collapse', data, node)
}

const handleCheck = (data: { [key: string]: any }, checkedInfo: any) => {
  emit('check', data, checkedInfo)
  /* 不注释掉会导致选一个项目后，选择面板会自动关闭 */
  // nextTick(() => {
  //   treeSelectRef.value?.blur()
  //   nextTick(() => {
  //     treeSelectRef.value?.focus()
  //     // treeSelectRef.value?.visibleChange(true)
  //   })
  // })

  const elements = document.querySelectorAll('.el-select__input')
  for (let i = 0; i < elements.length; i++) {
    const element = elements[i]
    // @ts-ignore
    if (element.value) {
      setTimeout(() => {
        nextTick(() => {
          // @ts-ignore
          element.value = ''
          // @ts-ignore
          element.focus()
        })
      }, 0)
      break // 找到后立即终止循环
    }
  }
}

const handleCheckChange = (
  data: { [key: string]: any },
  checked: boolean,
  indeterminate: boolean
) => {
  emit('check-change', data, checked, indeterminate)
}

const handleCurrentChange = (data: { [key: string]: any }, node: TreeNode) => {
  emit('current-change', data, node)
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
  dropType: 'prev' | 'inner' | 'next',
  event: DragEvent
) => {
  emit('node-drag-end', draggingNode, dropNode, dropType, event)
}

const handleNodeDrop = (
  draggingNode: TreeNode,
  dropNode: TreeNode,
  dropType: 'prev' | 'inner' | 'next',
  event: DragEvent
) => {
  emit('node-drop', draggingNode, dropNode, dropType, event)
}

const handleVisibleChange = (visible: boolean) => {
  emit('visible-change', visible)
}

const handleRemoveTag = (tagValue: string | number) => {
  emit('remove-tag', tagValue)
}

const handleClear = () => {
  emit('clear')
}

// 组件属性定义
defineOptions({
  inheritAttrs: false,
})
</script>
