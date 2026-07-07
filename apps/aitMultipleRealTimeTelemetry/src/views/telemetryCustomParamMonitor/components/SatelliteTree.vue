<template>
  <div class="satellite-tree" :style="{ maxHeight: height + 'px' }">
    <template v-if="treeRoots.length">
      <SatelliteTreeNode
        v-for="node in treeRoots"
        :key="node.id"
        :node="node"
        :checked-map="checkedMap"
        :expanded-ids="expandedIds"
        @toggle-check="onToggleCheck"
        @toggle-expand="onToggleExpand"
      />
    </template>
    <div v-else class="sat-tree-empty">
      <span>暂无卫星数据</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import SatelliteTreeNode from './SatelliteTreeNode.vue'

export interface TreeNode {
  id: string
  parentId: string
  label: string
  isLeaf: boolean
  depth: number
  children: TreeNode[]
}

const props = withDefaults(
  defineProps<{
    rows: { id: string; parentId: string; label: string; isLeaf: boolean }[]
    modelValue: string[]
    height?: number
    defaultExpandAll?: boolean
    /** 搜索关键词；有值时自动展开所有层级 */
    searchKeyword?: string
  }>(),
  { defaultExpandAll: false, searchKeyword: '' },
)

const emit = defineEmits<{
  (e: 'update:modelValue', ids: string[]): void
}>()

const expandedIds = ref<Set<string>>(new Set())

const treeRoots = computed<TreeNode[]>(() => {
  const map = new Map<string, TreeNode>()
  const roots: TreeNode[] = []

  props.rows.forEach((row) => {
    map.set(row.id, { ...row, depth: 0, children: [] })
  })

  props.rows.forEach((row) => {
    const node = map.get(row.id)!
    if (row.parentId && map.has(row.parentId)) {
      const parent = map.get(row.parentId)!
      parent.children.push(node)
      node.depth = parent.depth + 1
    } else {
      roots.push(node)
    }
  })

  const assignDepth = (nodes: TreeNode[], depth: number) => {
    nodes.forEach((n) => {
      n.depth = depth
      if (n.children.length) assignDepth(n.children, depth + 1)
    })
  }
  assignDepth(roots, 0)

  return roots
})

watch(
  treeRoots,
  (roots) => {
    const allParentIds = new Set<string>()
    const collect = (nodes: TreeNode[]) => {
      nodes.forEach((n) => {
        if (n.children.length) {
          allParentIds.add(n.id)
          collect(n.children)
        }
      })
    }
    collect(roots)
    // 搜索时自动展开所有层级，便于用户直接看到匹配结果
    if (props.searchKeyword?.trim()) {
      expandedIds.value = allParentIds
    } else {
      expandedIds.value = props.defaultExpandAll ? allParentIds : new Set()
    }
  },
  { immediate: true },
)

const checkedMap = computed<Record<string, 'checked' | 'indeterminate' | 'unchecked'>>(() => {
  const result: Record<string, 'checked' | 'indeterminate' | 'unchecked'> = {}
  const selectedSet = new Set(props.modelValue)

  const compute = (node: TreeNode): 'checked' | 'indeterminate' | 'unchecked' => {
    if (node.isLeaf || !node.children.length) {
      const state = selectedSet.has(node.id) ? 'checked' : 'unchecked'
      result[node.id] = state
      return state
    }

    const childStates = node.children.map(compute)
    const allChecked = childStates.every((s) => s === 'checked')
    const allUnchecked = childStates.every((s) => s === 'unchecked')

    let state: 'checked' | 'indeterminate' | 'unchecked'
    if (allChecked) state = 'checked'
    else if (allUnchecked) state = 'unchecked'
    else state = 'indeterminate'

    result[node.id] = state
    return state
  }

  treeRoots.value.forEach(compute)
  return result
})

function collectAllIds(node: TreeNode): string[] {
  const ids = [node.id]
  node.children.forEach((child) => {
    ids.push(...collectAllIds(child))
  })
  return ids
}

function onToggleCheck(id: string) {
  const findNode = (nodes: TreeNode[]): TreeNode | undefined => {
    for (const node of nodes) {
      if (node.id === id) return node
      if (node.children.length) {
        const found = findNode(node.children)
        if (found) return found
      }
    }
    return undefined
  }

  const node = findNode(treeRoots.value)
  if (!node) return

  const currentState = checkedMap.value[id]
  const shouldCheck = currentState !== 'checked'

  const affectedIds = collectAllIds(node)
  const currentSelected = new Set(props.modelValue)

  if (shouldCheck) {
    affectedIds.forEach((aid) => currentSelected.add(aid))
  } else {
    affectedIds.forEach((aid) => currentSelected.delete(aid))
  }

  emit('update:modelValue', Array.from(currentSelected))
}

function onToggleExpand(id: string) {
  const next = new Set(expandedIds.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  expandedIds.value = next
}
</script>

<style scoped lang="scss">
.satellite-tree {
  overflow-y: auto;
  overflow-x: hidden;
  padding: 2px 0;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 4px;
    background: var(--selector-border, var(--border-dark));
  }
}

.sat-tree-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 80px;
  color: var(--text-placeholder);
  font-size: var(--text-12);
}
</style>
