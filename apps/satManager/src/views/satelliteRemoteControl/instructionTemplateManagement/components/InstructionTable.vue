<template>
  <Table
    :table-data="tableData"
    :loading="loading"
    :columns="columns"
    height="100%"
    @detail="emit('detail', $event)"
    @edit="emit('edit', $event)"
    @delete="emit('delete', $event)"
  >
    <template #instructionChangeStatus="{ row }">
      <el-switch
        v-model="row.openApi"
        @change="emit('updateStatus', row)"
        active-text="开"
        inactive-text="关"
        inline-prompt
      />
    </template>
  </Table>
</template>

<script setup lang="ts">
import Table from './Table.vue'

defineProps<{
  tableData: any[]
  loading: boolean
}>()

const emit = defineEmits(['detail', 'edit', 'delete', 'updateStatus'])

const columns = [
  {
    label: '任务类型',
    width: 120,
    formatter: (row: any) => {
      if (row.type === 1) return '数传'
      if (row.type === 2) return '成像'
      return '其它'
    },
  },
  { prop: 'name', label: '模板名称' },
  { prop: 'description', label: '模板描述' },
  {
    label: '创建人',
    formatter: (row: any) => row.createUser?.nickname || '无',
  },
  { prop: 'createTime', label: '创建时间' },
  {
    label: '修改人',
    formatter: (row: any) => row.updateUser?.nickname || '无',
  },
  { prop: 'updateTime', label: '修改时间' },
  {
    label: '开放Api',
    slot: 'instructionChangeStatus',
    width: 100,
  },
]
</script>
