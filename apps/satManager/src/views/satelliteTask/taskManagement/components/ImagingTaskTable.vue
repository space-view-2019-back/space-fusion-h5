<template>
  <div class="h-[calc(100%-30px)] overflow-hidden" ref="tableContainer">
    <vxe-table
      :data="tableData"
      :loading="loading"
      :height="tableHeight"
      show-overflow
      :row-config="{ isHover: true }"
      align="center"
      :scroll-y="{ enabled: true, gt: 0 }"
      :scroll-x="{ enabled: true, gt: 0 }"
      border="none"
    >
      <vxe-column type="seq" title="序号" width="55" />

      <vxe-column field="code" title="任务代号" min-width="110" />

      <vxe-column title="所属卫星" min-width="105">
        <template #default="{ row }">
          {{ row.satellite?.cnName || row.satelliteName || '-' }}
        </template>
      </vxe-column>

      <vxe-column title="任务圈号" min-width="60">
        <template #default="{ row }">
          <span v-if="!row.periodNum" style="color: grey">-</span>
          <span v-else>{{ row.periodNum }}</span>
        </template>
      </vxe-column>

      <vxe-column title="侧摆角" min-width="65">
        <template #default="{ row }">
          <span>{{ row.rollAngle ? `${row.rollAngle}°` : '-' }}</span>
        </template>
      </vxe-column>

      <vxe-column title="俯仰角" min-width="65">
        <template #default="{ row }">
          <span>{{ row.pitchAngle ? `${row.pitchAngle}°` : '-' }}</span>
        </template>
      </vxe-column>

      <vxe-column title="偏航角" min-width="65">
        <template #default="{ row }">
          <span>{{ row.headingAngle ? `${row.headingAngle}°` : '-' }}</span>
        </template>
      </vxe-column>

      <vxe-column
        field="scheduledStartTime"
        title="计划开始时间"
        min-width="120"
      />

      <vxe-column
        field="scheduledEndTime"
        title="计划结束时间"
        min-width="120"
      />

      <vxe-column title="计划时长" min-width="80">
        <template #default="{ row }">
          <span>{{ getScheduledDuration(row) }}</span>
        </template>
      </vxe-column>

      <vxe-column field="templateName" title="指令模板" min-width="130" />

      <vxe-column field="updateTime" title="更新时间" min-width="120" />

      <vxe-column field="description" title="成像任务描述" min-width="260" />

      <vxe-column title="操作" width="150" fixed="right" align="center">
        <template #default="{ row }">
          <Button type="primary" link @click="showDetailDialog(row)">
            详情
          </Button>
          <Button
            type="primary"
            link
            @click="emit('edit', row)"
            v-auth="['新建编辑成像任务', route, app.satellite?.id]"
          >
            管理
          </Button>
          <Button
            type="danger"
            link
            @click="emit('delete', row)"
            v-auth="['删除成像任务', route, app.satellite?.id]"
          >
            删除
          </Button>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
  <ImagingTaskDetailDialog ref="detailDialog" />
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { useTaskManageStore } from '@satManager/store/modules/taskManage'
import { useElementSize } from '@vueuse/core'
import dayjs from 'dayjs'

import { computed, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { Button } from '@monorepo/ui'

import ImagingTaskDetailDialog from './ImagingTaskDetailDialog.vue'

const taskManageStore = useTaskManageStore()

const route = useRoute()

const app = useAppStore()

defineProps<{
  tableData: any[]
  loading: boolean
}>()

const emit = defineEmits(['detail', 'edit', 'delete'])

const tableContainer = ref<HTMLElement | null>(null)
const detailDialog = ref<any>(null)

const { height } = useElementSize(tableContainer)

watch(height, (newVal) => {
  if (!newVal) return
  console.log('newVal', newVal)
  taskManageStore.setTableHeight(newVal)
})

const tableHeight = computed(() => {
  return taskManageStore.tableHeight
})

const getScheduledDuration = (row: any) => {
  if (!row.scheduledStartTime || !row.scheduledEndTime) {
    return '-'
  }
  const duration = dayjs(row.scheduledEndTime).diff(
    dayjs(row.scheduledStartTime),
    'second'
  )
  return `${duration}秒`
}

const showDetailDialog = (row: any) => {
  if (detailDialog.value) {
    detailDialog.value.showDialog(row)
  }
}
</script>

<style scoped lang="scss">
:deep(.vxe-cell) {
  font-size: var(--text-12);
}
</style>
