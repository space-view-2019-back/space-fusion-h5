<template>
  <div
    class="data-transmission-task-table h-[calc(100%-30px)]"
    ref="tableContainer"
  >
    <vxe-table
      :data="tableData"
      :loading="loading"
      :height="tableHeight"
      show-overflow
      :row-config="{ isHover: true }"
      align="center"
      :scroll-y="{ enabled: true, gt: 20 }"
      border="none"
    >
      <vxe-column type="seq" title="序号" width="50" />

      <vxe-column field="code" title="任务代号" width="130" />

      <vxe-column title="所属卫星" width="100">
        <template #default="{ row }">
          {{ row.satelliteName || '-' }}
        </template>
      </vxe-column>

      <vxe-column title="任务圈号" width="70">
        <template #default="{ row }">
          <span v-if="!row.periodNum" style="color: grey">-</span>
          <span v-else>{{ row.periodNum }}</span>
        </template>
      </vxe-column>

      <vxe-column title="地面站" width="140">
        <template #default="{ row }">
          <Tag size="small">
            {{ row.station ? row.station.name : '未设置' }}
          </Tag>
        </template>
      </vxe-column>

      <vxe-column
        field="scheduledStartTime"
        title="计划开始时间"
        width="140"
      ></vxe-column>

      <vxe-column
        field="scheduledEndTime"
        title="计划结束时间"
        width="140"
      ></vxe-column>

      <vxe-column field="scheduledDuration" title="计划时长(秒)" width="100" />

      <vxe-column title="计划上注圈次" width="130">
        <template #default="{ row }">
          <el-link v-if="row.telemetryPlan" type="primary">
            {{ row.telemetryPlan.code }}
          </el-link>
          <span v-else>未设定</span>
        </template>
      </vxe-column>

      <vxe-column title="正确率" width="65">
        <template #default="{ row }">
          {{
            row.datFileQualityDetail
              ? getDatFileQualityDetail(row.datFileQualityDetail)
              : '暂无'
          }}
        </template>
      </vxe-column>

      <vxe-column title="接收率" width="65">
        <template #default="{ row }">
          {{ getAcceptanceRate(row) }}
        </template>
      </vxe-column>

      <vxe-column title="上注状态" width="80">
        <template #default="{ row }">
          <el-tag :type="getInstructionSendFlagType(row.instructionSendFlag)">
            {{ getInstructionSendFlagText(row.instructionSendFlag) }}
          </el-tag>
        </template>
      </vxe-column>

      <vxe-column title="解析状态" width="80">
        <template #default="{ row }">
          <span v-if="row.datFileParseFlag === 0" style="color: darkred">
            未处理
          </span>
          <span
            v-else-if="row.datFileParseFlag === 1"
            style="color: dodgerblue"
          >
            分包中
          </span>
          <span v-else-if="row.datFileParseFlag === 2" style="color: green">
            分包成功
          </span>
          <span v-else-if="row.datFileParseFlag === 3" style="color: red">
            分包失败
          </span>
          <span v-else>未知</span>
        </template>
      </vxe-column>

      <vxe-column title="指令模板" min-width="180">
        <template #default="{ row }">
          {{ row.instructionTemplateName || '无' }}
        </template>
      </vxe-column>

      <vxe-column field="description" title="描述" min-width="170" />
      <vxe-column field="dutyLog" title="值班日志" min-width="170" />

      <vxe-column title="操作" width="220" fixed="right" align="center">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Button type="primary" link @click="showDetailDialog(row)">
              任务详情
            </Button>
            <Button
              type="primary"
              link
              @click="emit('edit', row)"
              v-auth="['新建编辑数传任务', route, appStore.satellite?.id]"
            >
              管理
            </Button>
            <Button
              type="primary"
              link
              @click="showLogDialog(row)"
              v-auth="['数传任务日志', route, appStore.satellite?.id]"
            >
              日志
            </Button>
            <Button
              type="danger"
              link
              @click="emit('delete', row)"
              v-auth="['删除数传任务', route, appStore.satellite?.id]"
            >
              删除
            </Button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
  <DataTransmissionTaskDetailDialog ref="detailDialog" />
  <LogDetailDialog
    ref="logDetailDialog"
    @success="handleSuccess"
    type="dataTransmissionTask"
  />
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { useTaskManageStore } from '@satManager/store/modules/taskManage'
import { useElementSize } from '@vueuse/core'

import { computed, ref, watch } from 'vue'

import { Button, Tag } from '@monorepo/ui'
import { useRoute } from 'vue-router'

import DataTransmissionTaskDetailDialog from './DataTransmissionTaskDetailDialog.vue'
import LogDetailDialog from './LogDetailDialog.vue'


const route = useRoute()


defineProps<{
  tableData: any[]
  loading: boolean
}>()

const emit = defineEmits(['detail', 'edit', 'delete', 'refresh'])

const appStore = useAppStore()
const taskManageStore = useTaskManageStore()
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

/**
 * 获取正确率详情
 */
const getDatFileQualityDetail = (datFileQualityDetail: string) => {
  try {
    const { totalCount, rightCount } = JSON.parse(datFileQualityDetail)
    if (totalCount && totalCount > 0) {
      return `${((rightCount / totalCount) * 100).toFixed(2)}%`
    }
    return '暂无'
  } catch (e) {
    return '暂无'
  }
}

/**
 * 计算接收率（实际文件大小/预计文件大小）
 */
const getAcceptanceRate = (task: any) => {
  // 获取校正秒值（从卫星配置中获取）
  let second = 0
  if (appStore.satellite?.id) {
    // 这里需要从 API 获取 FIX_TRANS_DATA_TIME_LIST，暂时使用 0
    // 如果需要完整实现，可以从 store 或 props 传入 satelliteIdSecondMaps
    second = 0
  }

  if (task.datFileSize && task.scheduledDuration && task.codeRate) {
    const scheduledFileSize =
      (task.scheduledDuration - second) * task.codeRate * 0.125
    if (scheduledFileSize > 0) {
      const fileRate = task.datFileSize / 1024 / 1024 / scheduledFileSize
      const fileRateCorrect = fileRate > 1 ? 1 : fileRate
      return `${(fileRateCorrect * 100).toFixed(2)}%`
    }
  }
  return '暂无'
}

const tableContainer = ref<HTMLElement | null>(null)
const { height } = useElementSize(tableContainer)

watch(height, (newVal) => {
  if (!newVal) return
  console.log('newVal', newVal)
  taskManageStore.setTableHeight(newVal)
})

const tableHeight = computed(() => {
  return taskManageStore.tableHeight
})

const logDetailDialog = ref<any>(null)
const showLogDialog = (row: any) => {
  logDetailDialog.value.showDialog(row)
}

const handleSuccess = () => {
  emit('refresh')
}

const detailDialog = ref<any>(null)
const showDetailDialog = (row: any) => {
  if (!detailDialog.value) return
  detailDialog.value.showDialog(row)
}
</script>

<style scoped lang="scss">
.data-transmission-task-table {
  :deep(.vxe-cell) {
    font-size: var(--text-12);
  }
}
</style>
