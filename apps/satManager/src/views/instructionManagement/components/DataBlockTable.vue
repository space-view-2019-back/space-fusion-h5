<template>
  <Table
    :table-data="tableData"
    :loading="loading"
    :columns="columns"
    height="100%"
    @detail="emit('detail', $event)"
    @edit="emit('edit', $event)"
    @delete="emit('delete', $event)"
  />
</template>

<script setup lang="ts">
import Table from './Table.vue'

defineProps<{
  tableData: any[]
  loading: boolean
}>()

const emit = defineEmits(['detail', 'edit', 'delete'])

const columns = [
  { prop: 'name', label: '模板名称' },
  { prop: 'description', label: '模板描述' },
  {
    label: '创建人',
    formatter: (row: any) => row.createUser?.nickname || '无'
  },
  { prop: 'createTime', label: '创建时间' },
  {
    label: '修改人',
    formatter: (row: any) => row.updateUser?.nickname || '无'
  },
  { prop: 'updateTime', label: '修改时间' }
]
</script>

