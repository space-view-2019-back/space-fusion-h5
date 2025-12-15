<template>
  <Dialog
    :title="title"
    :visible="visible"
    width="80%"
    :before-close="handleClose"
    @update:visible="(val) => emit('update:visible', val)"
    class="conflict-check-dialog"
  >
    <div v-if="checkResult">
      <!-- 单个检测结果：新数据结构（包含 telemetryPlans、dataTransmissionTasks、imagingTasks） -->
      <div v-if="isNewConflictResult(checkResult)" class="conflict-detail-form">
        <!-- 冲突原因 -->
        <div
          v-if="checkResult.conflictDescription"
          class="conflict-description"
        >
          <div class="form-label">冲突原因</div>
          <span class="description-text">
            {{ checkResult.conflictDescription }}
          </span>
        </div>

        <!-- 冲突测控 -->
        <div
          v-if="
            checkResult.telemetryPlans && checkResult.telemetryPlans.length > 0
          "
          class="conflict-section"
        >
          <div class="form-label">冲突测控</div>
          <vxe-table
            border
            stripe
            size="small"
            :data="checkResult.telemetryPlans"
            max-height="300"
            show-overflow
          >
            <vxe-column type="seq" width="60" title="序号" />
            <vxe-column field="code" title="代号" min-width="180" />
            <vxe-column
              field="scheduledStartTime"
              title="预计开始时间"
              min-width="180"
            />
            <vxe-column
              field="scheduledEndTime"
              title="预计结束时间"
              min-width="180"
            />
          </vxe-table>
        </div>

        <!-- 冲突数传 -->
        <div
          v-if="
            checkResult.dataTransmissionTasks &&
            checkResult.dataTransmissionTasks.length > 0
          "
          class="conflict-section"
        >
          <div class="form-label">冲突数传</div>
          <vxe-table
            border
            stripe
            size="small"
            :data="checkResult.dataTransmissionTasks"
            max-height="300"
            show-overflow
          >
            <vxe-column type="seq" width="60" title="序号" />
            <vxe-column field="code" title="代号" min-width="180" />
            <vxe-column
              field="scheduledStartTime"
              title="预计开始时间"
              min-width="180"
            />
            <vxe-column
              field="scheduledEndTime"
              title="预计结束时间"
              min-width="180"
            />
          </vxe-table>
        </div>

        <!-- 冲突成像 -->
        <div
          v-if="checkResult.imagingTasks && checkResult.imagingTasks.length > 0"
          class="conflict-section"
        >
          <div class="form-label">冲突成像</div>
          <vxe-table
            border
            stripe
            size="small"
            :data="checkResult.imagingTasks"
            max-height="300"
            show-overflow
          >
            <vxe-column type="seq" width="60" title="序号" />
            <vxe-column field="code" title="代号" min-width="180" />
            <vxe-column
              field="scheduledStartTime"
              title="预计开始时间"
              min-width="180"
            />
            <vxe-column
              field="scheduledEndTime"
              title="预计结束时间"
              min-width="180"
            />
          </vxe-table>
        </div>
      </div>
    </div>

    <div
      v-else
      class="flex h-[200px] items-center justify-center text-gray-500"
    >
      暂无检测结果
    </div>

    <template #footer>
      <span class="dialog-footer">
        <Button @click="handleClose" size="small">关 闭</Button>
      </span>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { Button, Dialog } from '@monorepo/ui'

// 测控计划类型
interface TelemetryPlan {
  id: string
  code: string
  receiveStationId: string
  sendStationId: string
  scheduledStartTime: string
  scheduledEndTime: string
  actualStartTime?: string
  actualEndTime?: string
  updateTime?: string
  satelliteId: string
  isAutoAdd?: boolean
  isTest?: boolean
  status?: number
  planType?: number
  uploadFlag?: boolean
  hasError?: boolean
  taskType?: number
}

// 数传任务类型
interface DataTransmissionTask {
  id: string
  code: string
  scheduledStartTime: string
  scheduledEndTime: string
  scheduledDuration?: number
  maxElevation?: number
  minElevation?: number
  instructionConfig?: string
  instructionTemplateId?: string
  description?: string
  instructionSendFlag?: number
  datFileParseFlag?: number
  telemetryPlanId?: string
  stationId: string
  satelliteId: string
  createTime?: string
  updateTime?: string
  codeRate?: number
  periodNum?: number
  isTest?: boolean
  status?: number
  taskType?: number
}

// 成像任务类型
interface ImagingTask {
  id: string
  code: string
  scheduledStartTime: string
  scheduledEndTime: string
  [key: string]: any
}

// 单个冲突结果类型（新数据结构）
interface SingleConflictResult {
  key: string
  isConflicting: boolean
  conflictDescription?: string
  telemetryPlans?: TelemetryPlan[]
  dataTransmissionTasks?: DataTransmissionTask[]
  imagingTasks?: ImagingTask[]
}

// 检测结果类型
interface CheckResult {
  conflictDescription?: string
  telemetryPlans?: TelemetryPlan[]
  dataTransmissionTasks?: DataTransmissionTask[]
  imagingTasks?: ImagingTask[]
}

const props = defineProps<{
  visible: boolean
  title: string
  loading?: boolean
  checkResult?: CheckResult | null
  selection?: any[]
}>()

const emit = defineEmits(['update:visible'])

const handleClose = () => {
  emit('update:visible', false)
}

// 检查是否是新数据结构（包含 telemetryPlans、dataTransmissionTasks、imagingTasks）
const isNewConflictResult = (
  result: CheckResult | null
): result is SingleConflictResult => {
  if (!result) return false
  return !!(
    'telemetryPlans' in result ||
    'dataTransmissionTasks' in result ||
    'imagingTasks' in result
  )
}
</script>

<style scoped lang="scss">
:deep(.el-dialog.conflict-check-dialog) {
  margin-top: 10vh !important;
  .el-dialog__body {
    max-height: calc(80vh - 120px);
    overflow-y: auto;
    padding-top: 10px;
  }
}

.conflict-detail-form {
  .conflict-description {
    margin-bottom: 20px;

    .form-label {
      font-size: 13px;
      font-weight: bold;
      padding-bottom: 8px;
      margin-bottom: 0;
    }

    .description-text {
      color: var(--error-color);
      display: block;
    }
  }

  .conflict-section {
    margin-bottom: 20px;

    .form-label {
      font-size: 13px;
      font-weight: bold;
      padding-bottom: 8px;
      margin-bottom: 0;
    }
  }
}
</style>
