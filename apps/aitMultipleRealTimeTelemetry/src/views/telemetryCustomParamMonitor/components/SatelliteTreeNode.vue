<template>
  <div
    class="sat-tree-node"
    :class="{
      'is-leaf': node.isLeaf,
      'is-expanded': isExpanded,
    }"
    :style="{ '--depth': node.depth }"
    @click.stop="handleRowClick"
  >
    <span class="sat-indent" :style="{ width: node.depth * 20 + 'px' }"></span>

    <span class="sat-expand" @click.stop="handleExpandClick">
      <svg
        v-if="!node.isLeaf"
        class="sat-expand-icon"
        :class="{ expanded: isExpanded }"
        viewBox="0 0 16 16"
        width="14"
        height="14"
      >
        <path
          d="M6 4l4 4-4 4"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </span>

    <label class="sat-check" @click.stop>
      <input
        type="checkbox"
        :checked="isChecked"
        :indeterminate.prop="isIndeterminate"
        @change="handleCheckChange"
      />
      <span class="sat-check-visual">
        <svg
          v-if="isChecked"
          viewBox="0 0 16 16"
          width="12"
          height="12"
          class="sat-check-icon"
        >
          <path
            d="M3.5 8l3 3 6-6"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <svg
          v-else-if="isIndeterminate"
          viewBox="0 0 16 16"
          width="12"
          height="12"
          class="sat-check-icon indeterminate"
        >
          <line
            x1="4"
            y1="8"
            x2="12"
            y2="8"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
      </span>
    </label>

    <span
      class="sat-label"
      :title="node.label"
      @click.stop="handleLabelClick"
    >
      {{ node.label }}
    </span>

    <span v-if="!node.isLeaf && node.children.length" class="sat-count">
      {{ checkedChildCount }}/{{ node.children.length }}
    </span>
  </div>

  <template v-if="isExpanded && node.children.length">
    <SatelliteTreeNode
      v-for="child in node.children"
      :key="child.id"
      :node="child"
      :checked-map="checkedMap"
      :expanded-ids="expandedIds"
      @toggle-check="(id: string) => emit('toggleCheck', id)"
      @toggle-expand="(id: string) => emit('toggleExpand', id)"
    />
  </template>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import type { TreeNode } from './SatelliteTree.vue'

const props = defineProps<{
  node: TreeNode
  checkedMap: Record<string, 'checked' | 'indeterminate' | 'unchecked'>
  expandedIds: Set<string>
}>()

const emit = defineEmits<{
  (e: 'toggleCheck', id: string): void
  (e: 'toggleExpand', id: string): void
}>()

const isExpanded = computed(() => props.expandedIds.has(props.node.id))
const checkState = computed(
  () => props.checkedMap[props.node.id] || 'unchecked'
)
const isChecked = computed(() => checkState.value === 'checked')
const isIndeterminate = computed(() => checkState.value === 'indeterminate')

const checkedChildCount = computed(() => {
  return props.node.children.filter((c) => props.checkedMap[c.id] === 'checked')
    .length
})

function handleCheckChange(event: Event) {
  const checked = (event.target as HTMLInputElement).checked
  if (checked) {
    emit('toggleCheck', props.node.id)
  } else {
    emit('toggleCheck', props.node.id)
  }
}

function handleExpandClick() {
  if (!props.node.isLeaf) {
    emit('toggleExpand', props.node.id)
  }
}

function handleLabelClick() {
  if (!props.node.isLeaf) {
    emit('toggleExpand', props.node.id)
  } else {
    emit('toggleCheck', props.node.id)
  }
}

function handleRowClick() {
  if (props.node.isLeaf) {
    emit('toggleCheck', props.node.id)
  }
}
</script>

<style scoped lang="scss">
.sat-tree-node {
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 32px;
  padding: 0 8px 0 4px;
  border-radius: 6px;
  margin: 1px 4px;
  cursor: pointer;
  user-select: none;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;

  &:hover {
    background: var(--selector-hover-bg, var(--el-color-primary-light-9));
  }

  &.is-leaf {
    .sat-label {
      font-weight: 400;
    }
  }
}

.sat-indent {
  flex: none;
  display: inline-block;
}

.sat-expand {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 4px;
  color: var(--text-regular);
  transition: background-color 0.15s ease;

  &:hover {
    background: var(--selector-soft-bg, var(--fill-light));
  }
}

.sat-expand-icon {
  transition: transform 0.2s ease;

  &.expanded {
    transform: rotate(90deg);
  }
}

.sat-leaf-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--el-color-primary);
  opacity: 0.5;
}

.sat-check {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
  width: 18px;
  height: 18px;
  cursor: pointer;

  input {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
  }
}

.sat-check-visual {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border: 1.5px solid var(--border-dark, #dcdfe6);
  border-radius: 4px;
  background: transparent;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;

  .sat-check-icon {
    color: #fff;
  }

  .sat-check-icon.indeterminate {
    color: #fff;
  }
}

.sat-check input:checked ~ .sat-check-visual,
.sat-check input[indeterminate] ~ .sat-check-visual {
  border-color: var(--el-color-primary);
  background: var(--el-color-primary);
}

.sat-check:hover .sat-check-visual {
  border-color: var(--el-color-primary);
}

.sat-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: var(--text-primary);
  font-size: var(--text-13, 13px);
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sat-count {
  flex: none;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--selector-soft-bg, var(--fill-light));
  color: var(--text-regular);
  font-size: 11px;
  line-height: 18px;
  white-space: nowrap;
}
</style>
