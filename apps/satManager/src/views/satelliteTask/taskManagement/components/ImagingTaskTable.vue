<template>
  <div class="h-[calc(100%-30px)]" ref="tableContainer">
    <vxe-table
      :data="tableData"
      :loading="loading"
      :height="height"
      show-overflow
      :row-config="{ isHover: true }"
      align="center"
      :scroll-y="{ enabled: true, gt: 0 }"
      border="none"
    >
      <vxe-column
        v-for="col in columns"
        :key="col.prop || col.label"
        :field="col.prop"
        :title="col.label"
        :width="col.width"
        :formatter="col.formatter ? formatAdapter(col.formatter) : undefined"
      >
        <template #default="{ row }" v-if="col.slot">
          <template v-if="col.slot === 'status'">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
          <template v-else-if="col.slot === 'instructionSendFlag'">
            <el-tag :type="getInstructionSendFlagType(row.instructionSendFlag)">
              {{ getInstructionSendFlagText(row.instructionSendFlag) }}
            </el-tag>
          </template>
        </template>
      </vxe-column>

      <vxe-column title="操作" width="250" fixed="right" align="center">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <el-button type="primary" link @click="emit('detail', row)">
              详情
            </el-button>
            <el-button type="primary" link @click="emit('edit', row)">
              编辑
            </el-button>
            <el-button type="danger" link @click="emit('delete', row)">
              删除
            </el-button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import { ref } from 'vue'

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

const formatAdapter = (formatter: any) => {
  return ({ row, column, cellValue }: any) => {
    return formatter(row, column, cellValue)
  }
}

const tableContainer = ref<HTMLElement | null>(null)

const { height } = useElementSize(tableContainer)
</script>
