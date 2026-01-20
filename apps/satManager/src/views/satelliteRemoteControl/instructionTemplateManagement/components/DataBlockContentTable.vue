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
    <template #dataBlockContentActions="{ row }">
      <div class="flex items-center justify-center">
        <Button type="primary" link @click="emit('detail', row)">详情</Button>
        <Button
          type="primary"
          v-auth="['编辑数据块数据域', route, app.satellite?.id]"
          link
          @click="emit('edit', row)"
        >
          编辑
        </Button>
        <Button
          type="danger"
          link
          v-auth="['删除数据块数据域', route, app.satellite?.id]"
          @click="emit('delete', row)"
        >
          删除
        </Button>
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

const emit = defineEmits(['detail', 'edit', 'delete'])

const route = useRoute()

const app = useAppStore()
const columns = [
  { prop: 'name', label: '模板名称' },
  { prop: 'description', label: '模板描述' },
  {
    label: '操作',
    slot: 'dataBlockContentActions',
    width: 200,
  },
]
</script>
