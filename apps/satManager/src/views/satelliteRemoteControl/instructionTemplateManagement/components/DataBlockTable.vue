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
]
</script>
