<template>
  <Tree
    :selectionKeys="selectedKey"
    :value="treeNodes"
    selectionMode="checkbox"
    :class="classes"
    @update:selection-keys="handleSelectionKeys"
    pt:root:class="custom-tree-root"
  >
    <template #nodetoggleicon="{ expanded }">
      <i
        class="pi pi-sort-up-fill transition-all duration-300"
        :class="[expanded ? 'rotate-180' : 'rotate-0']"
      ></i>
    </template>
    <template #default="{ node }">
      <div class="flex items-center">
        <!-- 判断父组件是否使用了插槽 -->
        <slot v-if="hasDefaultSlot" name="default" :node="node"></slot>
        <!-- 默认内容 -->
        <span v-else>{{ node[labelName] }}</span>
      </div>
    </template>
  </Tree>
</template>
<script setup lang="ts">  
import { PropType, useSlots } from 'vue'
import { TreeSelectionKeys } from 'primevue/tree'
import { TreeNode } from 'primevue/treenode'

const slots = useSlots() // 获取插槽对象
const hasDefaultSlot = !!slots.default // 检查是否有 default 插槽
defineProps({
  treeNodes: {
    type: Array as PropType<TreeNode[]>,
    default: () => [],
  },
  selectedKey: {
    type: Array,
    default: () => [],
  },
  classes: {
    type: String,
    default: 'w-full md:w-[30rem]',
  },
  labelName: {
    type: String,
    default: 'label',
  },
})

const emit = defineEmits(['update:selectionKeys'])

const handleSelectionKeys = (selectionKeys: TreeSelectionKeys) => {
  emit('update:selectionKeys', selectionKeys)
}
</script>
<style lang="scss">
.custom-tree-root {
  background-color: transparent !important;

  .p-tree-root-children {
    gap: 8px;

    .p-tree-node {
      padding: 4px 0;
    }
  }

  .p-tree-node-content {
    position: relative;

    .p-tree-node-toggle-button {
      position: absolute;
      right: 0;
    }
  }

  .p-tree-node-children {
    position: relative;
    padding-top: 12px;
    padding-left: 44px;

    &::before {
      position: absolute;
      top: 12px;
      left: 28px;
      width: 1px;
      height: calc(100% - 28px);
      content: '';
      background-color: #565656;
    }

    .p-tree-node:not(:last-child) {
      position: relative;

      &::before {
        position: absolute;
        top: 17px;
        left: -15px;
        width: 8px;
        height: 1px;
        content: '';
        background-color: #565656;
      }
    }

    .p-tree-node:last-child[aria-expanded='true'] {
      & > .p-tree-node-content {
        position: relative;

        &::before {
          position: absolute;
          top: 14px;
          left: -15px;
          width: 8px;
          height: 1px;
          content: '';
          background-color: #565656;
        }
      }
    }
  }
}
</style>
