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
    <template #status="{ row }">
      <el-tag :type="getStatusType(row.status)">
        {{ getStatusText(row.status) }}
      </el-tag>
    </template>
    <template #instructionSendFlag="{ row }">
      <el-tag :type="getInstructionSendFlagType(row.instructionSendFlag)">
        {{ getInstructionSendFlagText(row.instructionSendFlag) }}
      </el-tag>
    </template>
  </Table>
</template>

<script setup lang="ts">
import Table from './Table.vue'

defineProps<{
  tableData: any[]
  loading: boolean
}>()

const emit = defineEmits(['detail', 'edit', 'delete'])

const columns = [
  { prop: 'taskName', label: '任务名称' },
  { prop: 'satelliteName', label: '卫星名称' },
  { prop: 'startTime', label: '开始时间' },
  { prop: 'endTime', label: '结束时间' },
  { prop: 'imagingArea', label: '成像区域' },
  { prop: 'resolution', label: '分辨率' },
  {
    label: '状态',
    slot: 'status',
    width: 100,
  },
  {
    label: '指令上注状态',
    slot: 'instructionSendFlag',
    width: 120,
  },
  {
    label: '创建人',
    formatter: (row: any) => row.createUser?.nickname || '无',
  },
  { prop: 'createTime', label: '创建时间' },
]

const getStatusType = (status: number) => {
  switch (status) {
    case 0:
      return 'info'
    case 1:
      return 'warning'
    case 2:
      return 'success'
    case 3:
      return 'danger'
    default:
      return 'info'
  }
}

const getStatusText = (status: number) => {
  switch (status) {
    case 0:
      return '未开始'
    case 1:
      return '执行中'
    case 2:
      return '已完成'
    case 3:
      return '已取消'
    default:
      return '未知'
  }
}

const getInstructionSendFlagType = (flag: number) => {
  switch (flag) {
    case 0:
      return 'info'
    case 1:
      return 'success'
    case 2:
      return 'danger'
    default:
      return 'info'
  }
}

const getInstructionSendFlagText = (flag: number) => {
  switch (flag) {
    case 0:
      return '未上注'
    case 1:
      return '上注成功'
    case 2:
      return '上注失败'
    default:
      return '未知'
  }
}
</script>
