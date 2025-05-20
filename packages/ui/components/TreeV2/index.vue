<template>
  <el-tree-v2
    v-bind="$attrs"
    @node-click="handleNodeClick"
    @node-contextmenu="handleNodeContextMenu"
    @check-change="handleCheckChange"
    @check="handleCheck"
    @current-change="handleCurrentChange"
    @node-expand="handleNodeExpand"
    @node-collapse="handleNodeCollapse"
  >
    <template v-for="(_, name) in $slots" #[name]="slotData">
      <slot :name="name" v-bind="slotData"></slot>
    </template>
  </el-tree-v2>
</template>

<script lang="ts" setup>
import { ElTreeV2 } from 'element-plus'

interface Props {}

const props = withDefaults(defineProps<Props>(), {})

const emit = defineEmits<{
  (e: 'node-click', data: any, node: any): void
  (e: 'node-contextmenu', data: any, node: any): void
  (e: 'check-change', data: any, checked: boolean): void
  (
    e: 'check',
    data: any,
    { checkedKeys, checkedNodes, halfCheckedKeys, halfCheckedNodes }: any
  ): void
  (e: 'current-change', data: any, node: any): void
  (e: 'node-expand', data: any, node: any): void
  (e: 'node-collapse', data: any, node: any): void
}>()

const handleNodeClick = (data: any, node: any) => {
  emit('node-click', data, node)
}

const handleNodeContextMenu = (data: any, node: any) => {
  emit('node-contextmenu', data, node)
}

const handleCheckChange = (data: any, checked: boolean) => {
  emit('check-change', data, checked)
}

const handleCheck = (data: any, checkedInfo: any) => {
  emit('check', data, checkedInfo)
}

const handleCurrentChange = (data: any, node: any) => {
  emit('current-change', data, node)
}

const handleNodeExpand = (data: any, node: any) => {
  emit('node-expand', data, node)
}

const handleNodeCollapse = (data: any, node: any) => {
  emit('node-collapse', data, node)
}
</script>

<style scoped>
.el-tree {
  background: transparent;
}
</style>
