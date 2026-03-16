<template>
  <div class="table-container" ref="tableContainer">
    <vxe-table
      stripe
      border="inner"
      ref="xTable"
      :height="height"
      :data="tableData"
      :row-config="{ isHover: true, useKey: true, keyField: 'id' }"
      :scroll-y="{ enabled: true, gt: 20 }"
      :loading="tableLoading"
      align="center"
    >
      <vxe-column type="seq" title="序号" width="70" />
      <vxe-column field="name" title="名称" min-width="120" />
      <vxe-column field="satelliteId" title="卫星ID" min-width="100" />
      <vxe-column field="status" title="状态" min-width="100">
        <template #default="{ row }">
          <Tag :type="row.status === '正常' ? 'success' : 'warning'">
            {{ row.status }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="createTime" title="创建时间" min-width="160" />
      <vxe-column field="updateTime" title="更新时间" min-width="160" />
      <vxe-column field="remark" title="备注" min-width="200" />
      <vxe-column title="操作" width="150" fixed="right">
        <template #default="{ row }">
          <Button type="primary" link size="small" @click="handleEdit(row)">
            编辑
          </Button>
          <Button type="danger" link size="small" @click="handleDelete(row)">
            删除
          </Button>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script lang="ts" setup>
import { useElementSize } from '@vueuse/core'

import { computed, onMounted, onUnmounted, ref } from 'vue'

import { Button, Tag } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

interface TableRow {
  id: string
  name: string
  satelliteId: string
  status: string
  createTime: string
  updateTime: string
  remark: string
}

const tableContainer = ref<HTMLElement>()
const { height } = useElementSize(tableContainer)

const tableLoading = ref(false)
const filterName = ref('')

// 静态模拟数据
const rawData = ref<TableRow[]>([
  {
    id: '1',
    name: '轨道计划A',
    satelliteId: 'SAT001',
    status: '正常',
    createTime: '2024-01-15 10:30:00',
    updateTime: '2024-01-20 14:20:00',
    remark: '测试轨道计划',
  },
  {
    id: '2',
    name: '轨道计划B',
    satelliteId: 'SAT002',
    status: '正常',
    createTime: '2024-01-16 09:15:00',
    updateTime: '2024-01-21 11:45:00',
    remark: '验证计划配置',
  },
  {
    id: '3',
    name: '轨道计划C',
    satelliteId: 'SAT003',
    status: '待审核',
    createTime: '2024-01-17 16:00:00',
    updateTime: '2024-01-22 09:30:00',
    remark: '新建设计方案',
  },
  {
    id: '4',
    name: '轨道计划D',
    satelliteId: 'SAT004',
    status: '正常',
    createTime: '2024-01-18 11:20:00',
    updateTime: '2024-01-23 15:10:00',
    remark: '部署验证',
  },
  {
    id: '5',
    name: '轨道计划E',
    satelliteId: 'SAT005',
    status: '正常',
    createTime: '2024-01-19 14:45:00',
    updateTime: '2024-01-24 10:00:00',
    remark: '长期观测计划',
  },
])

// 前端筛选
const tableData = computed(() => {
  if (!filterName.value) return rawData.value
  return rawData.value.filter((item) => item.name.includes(filterName.value))
})

// 监听筛选事件
const handleFilter = (name: string) => {
  filterName.value = name
}

// 编辑操作
const handleEdit = (row: TableRow) => {
  console.log('编辑:', row)
}

// 删除操作
const handleDelete = (row: TableRow) => {
  console.log('删除:', row)
}

onMounted(() => {
  eventbus.$on('filterTrackPlan', handleFilter)
})

onUnmounted(() => {
  eventbus.$off('filterTrackPlan')
})
</script>

<style lang="scss" scoped>
.table-container {
  flex: 1;
  overflow: hidden;
  border-radius: 8px;
}
</style>
