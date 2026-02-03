<template>
  <div class="model-tree-container">
    <!-- 顶部搜索 -->
    <div class="search-header">
      <div class="search-input-wrapper">
        <input
          type="text"
          v-model="searchText"
          placeholder="搜索"
          class="search-input"
        />
        <div class="search-icon">
          <el-icon><Search /></el-icon>
        </div>
      </div>
    </div>

    <!-- 树形结构 -->
    <div class="tree-wrapper custom-scrollbar" ref="treeWrapperRef">
      <vxe-table
        ref="treeTableRef"
        :data="displayData"
        border="none"
        :show-header="false"
        :row-config="{
          keyField: 'id',
          isHover: true,
          isCurrent: true,
          height: 40,
        }"
        :tree-config="{
          transform: false,
          rowField: 'id',
          parentField: 'parentId',
          children: 'children',
          expandAll: true,
          // showLine: true,
        }"
        show-overflow
        :scroll-y="{ enabled: true, gt: 0 }"
        class="custom-vxe-tree"
        :height="treeWrapperHeight"
        @cell-click="handleCellClick"
      >
        <vxe-column field="label" tree-node>
          <template #default="{ row }">
            <div class="tree-node-content">
              <!-- 自定义图标 -->
              <el-icon v-if="row.label === '型号'" class="node-icon">
                <Files />
              </el-icon>
              <span class="node-label" :title="row.label">{{ row.label }}</span>
            </div>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Files, Search } from '@element-plus/icons-vue'
import Bus from '@quality/utils/eventbus'
import { useElementSize } from '@vueuse/core'

import { computed, nextTick, ref, watch } from 'vue'

interface Props {
  data: any[]
}

const props = defineProps<Props>()

const searchText = ref('')
const treeTableRef = ref()
const treeWrapperRef = ref()
const { height: treeWrapperHeight } = useElementSize(treeWrapperRef)
// 简单的递归过滤函数
const filterTreeData = (nodes: any[], query: string): any[] => {
  return nodes.reduce((acc, node) => {
    const matches =
      node.label && node.label.toLowerCase().includes(query.toLowerCase())
    const filteredChildren = node.children
      ? filterTreeData(node.children, query)
      : []

    // 如果当前节点匹配，或者子节点有匹配项，则保留该节点
    if (matches || filteredChildren.length > 0) {
      acc.push({
        ...node,
        children:
          filteredChildren.length > 0 ? filteredChildren : node.children,
        // 这里的逻辑：如果子节点有匹配的，就只显示匹配的子节点；
        // 如果子节点没有匹配的，但父节点匹配了，是否显示所有子节点？
        // 通常树搜索逻辑是：父节点匹配，子节点不一定展开/显示。
        // 但为了简单，这里如果父节点匹配，保留因子节点为空时的原始children（即显示所有子节点，如果需要的话，或者可以改为空）
        // 这里采用策略：如果子节点有匹配，就替换为过滤后的子节点。如果子节点无匹配但自己匹配，保留因子节点（即展示全部）
      })
    }
    return acc
  }, [] as any[])
}

const displayData = computed(() => {
  if (!searchText.value)
    return [
      {
        id: '',
        modelId: '',
        label: '全部',
        children: [],
      },
    ].concat(props.data)
  return filterTreeData(props.data, searchText.value)
})

const STORAGE_KEY = 'QUALITY_CONFIRM_MODEL_TREE_SELECTED_ID'

// 递归查找节点
const findNodeById = (nodes: any[], id: any): any => {
  for (const node of nodes) {
    if (String(node.id) === String(id)) {
      return node
    }
    if (node.children && node.children.length > 0) {
      const found = findNodeById(node.children, id)
      if (found) return found
    }
  }
  return null
}

const restoreSelection = () => {
  const $table = treeTableRef.value
  if (!$table || !props.data || props.data.length === 0) return

  const lastId = localStorage.getItem(STORAGE_KEY)
  let targetRow = null

  if (lastId) {
    targetRow = findNodeById(props.data, lastId)
  }

  // 如果没找到（无记录或记录ID不存在），默认第一行
  if (!targetRow) {
    targetRow = displayData.value[0]
    // 更新记录为默认行
    if (targetRow) {
      localStorage.setItem(STORAGE_KEY, targetRow.id)
    }
  }

  if (targetRow) {
    $table.setCurrentRow(targetRow)
    // 触发选中事件，保持逻辑一致
    handleCellClick({ row: targetRow })
  }
}

watch(
  () => displayData.value,
  (val) => {
    if (val && val.length > 0) {
      nextTick(() => {
        restoreSelection()
      })
    }
  },
  { deep: true, immediate: true }
)

const handleCellClick = ({ row }: any) => {
  if (row.label == '全部') {
    Bus.$emit('node-click', {
      ...row,
      id: '',
    })
    localStorage.setItem(STORAGE_KEY, '')
    return
  }
  localStorage.setItem(STORAGE_KEY, row.id)
  Bus.$emit('node-click', row)
}
</script>

<style scoped lang="scss">
.model-tree-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: var(--fill-base);
  color: var(--text-primary);
  border-radius: 4px;
  border: 1px solid var(--border-lighter);
}

.search-header {
  height: 48px;
  padding: 0 12px;
  display: flex;
  gap: 8px;
  align-items: center;
  border-bottom: 1px solid var(--border-lighter);
  flex-shrink: 0;
  background-color: var(--fill-base);
}

.search-input-wrapper {
  flex: 1;
  position: relative;
  height: 32px;
}

.search-input {
  width: 100%;
  height: 100%;
  background-color: var(--custom-input-bg);
  border: 1px solid var(--custom-input-border);
  border-radius: 4px;
  padding-left: 12px;
  padding-right: 32px;
  font-size: 14px;
  color: var(--text-primary);
  outline: none;
  transition: all 0.3s;

  &::placeholder {
    color: var(--text-placeholder);
  }

  &:focus {
    border-color: var(--el-color-primary);
  }
}

.search-icon {
  position: absolute;
  right: 8px;
  top: 0;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  color: var(--text-placeholder);
}

.tree-wrapper {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 8px;
  /* 确保 vxe-table 容器有高度 */
  display: flex;
  flex-direction: column;
  background-color: var(--fill-base);

  :deep(.vxe-table--body-wrapper) {
    background-color: var(--fill-base) !important;

    .row--current {
      color: var(--el-color-primary) !important;
    }
  }
}

/* 适配 vxe-table 样式 */
.custom-vxe-tree {
  border: none;
  flex: 1; /* 撑满父容器 */
}

.tree-node-content {
  display: flex;
  align-items: center;
  width: 100%;
  overflow: hidden;

  .node-icon {
    margin-right: 6px;
    font-size: 16px;
  }

  .node-label {
    font-size: 14px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

/* 自定义滚动条 */
.custom-scrollbar {
  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: var(--border-dark);
    border-radius: 3px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: var(--text-placeholder);
  }
}
</style>
