<template>
  <div
    class="flex h-full w-[240px] flex-col rounded-[12px] bg-(--fill-light)"
    ref="dataBaseTreeRef"
  >
    <div class="h-[48px] p-[12px] text-base font-bold">知识库列表</div>
    <TreeV2
      style="max-width: 600px"
      :data="DataBaseStore.dataBaseList"
      :props="props"
      show-checkbox
      :item-size="40"
      :height="height - 48"
      :default-checked-keys="defaultCheckedKeys"
      @check="handleCheck"
    />
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { defineEmits, onMounted, ref } from 'vue'

import { TreeV2 } from '@monorepo/ui'

import { useDataBaseStore } from '@/store/modules/DataBase'

interface Tree {
  id: string
  label: string
  children?: Tree[]
}

const DataBaseStore = useDataBaseStore()

const dataBaseTreeRef = ref<HTMLElement>()

const { width, height } = useElementSize(dataBaseTreeRef)

const emit = defineEmits(['checkNodes'])

const props = {
  value: 'id',
  label: 'name',
  children: 'children',
}

const handleCheck = (node: Tree, info: any) => {
  emit('checkNodes', info.checkedNodes)
  localStorage.setItem(
    'DataBaseTreeCheckedNodes',
    JSON.stringify(info.checkedNodes)
  )
}

const defaultCheckedKeys = ref<string[]>([])
onMounted(() => {
  const data = localStorage.getItem('DataBaseTreeCheckedNodes')
  if (data) {
    defaultCheckedKeys.value = JSON.parse(data).map((item: any) => item.id)
    emit('checkNodes', JSON.parse(data))
  }
})
</script>

<style scoped lang="scss">
:deep(.el-tree-node__content) {
  border-radius: 4px;
  &:hover {
    background-color: var(--form-border);
  }
}
:deep(.el-text) {
  color: var(--text-primary);
}
</style>
