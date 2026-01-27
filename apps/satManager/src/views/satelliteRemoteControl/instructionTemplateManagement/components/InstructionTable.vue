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
        v-auth="['开放Api', route, app.satellite?.id]"
        v-model="row.openApi"
        @change="emit('updateStatus', row)"
        active-text="开"
        inactive-text="关"
        inline-prompt
      />
    </template>
    <template #templateActions="{ row }">
      <div class="flex items-center justify-center">
        <slot name="actions" :row="row">
          <Button type="primary" link @click="emit('detail', row)">详情</Button>
          <Button
            type="primary"
            link
            @click="emit('edit', row)"
            v-auth="['编辑模板', route, app.satellite?.id]"
          >
            编辑
          </Button>
          <Button
            type="danger"
            link
            @click="emit('delete', row)"
            v-auth="['删除模板', route, app.satellite?.id]"
          >
            删除
          </Button>
        </slot>
      </div>
    </template>
  </Table>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store/index'

import { useRoute } from 'vue-router'

import { Button } from '@monorepo/ui'

import Table from './Table.vue'

defineProps<{
  tableData: any[]
  loading: boolean
}>()

const emit = defineEmits(['detail', 'edit', 'delete', 'updateStatus'])

const route = useRoute()

const app = useAppStore()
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
  {
    label: '操作',
    slot: 'templateActions',
    width: 200,
  },
]
</script>
