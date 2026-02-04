<template>
  <div class="flex-1 overflow-hidden" ref="tableContainer">
    <div class="flex h-[48px] items-center gap-2 px-4">
      <span>仿真分析结果：</span>
      <div class="flex items-center gap-2">
        <div class="h-[10px] w-[10px] bg-(--tag-bg-success-8)"></div>
        <span>已勾选任务</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="h-[10px] w-[10px] bg-(--primary-color-8)"></div>
        <span>已设置指令的任务</span>
      </div>
      <div class="mr-auto flex items-center gap-2">
        <div class="h-[10px] w-[10px] bg-(--warning-color-8)"></div>
        <span>有冲突的任务</span>
      </div>
      <Button
        type="primary"
        size="small"
        plain
        @click.stop="batchEditDataTransmissionSetting"
        v-auth="['数传设置', route, satelliteId]"
      >
        批量数传设置
      </Button>
      <Button
        type="primary"
        plain
        size="small"
        @click="handleAddTask"
        v-auth="['添加任务', route, satelliteId]"
      >
        添加任务
      </Button>
    </div>
    <vxe-table
      ref="xTable"
      border
      align="center"
      :height="tableHeight - 48"
      :auto-resize="false"
      :data="tableData"
      show-overflow
      show-header-overflow
      show-footer-overflow
      :loading="loading"
      :row-config="{ useKey: true, keyField: 'fakeId' }"
      :virtual-y-config="{ enabled: true, gt: 0 }"
      :checkbox-config="{ trigger: 'cell' }"
      :row-class-name="rowClassName"
      @checkbox-change="handleSelectionChange"
      @checkbox-all="handleSelectionChange"
    >
      <vxe-column type="checkbox" width="80" fixed="left" />

      <vxe-column type="seq" width="70" title="序号" />

      <vxe-column
        field="targetName"
        title="地面站名称"
        width="180"
        show-overflow
      />

      <vxe-column
        field="targetProvider"
        title="运营商"
        width="120"
        show-overflow
      >
        <template #default="{ row }">
          {{
            typeof row.targetProvider === 'string'
              ? row.targetProvider
              : row.targetProvider?.name || row.targetProvider?.enName || '-'
          }}
        </template>
      </vxe-column>

      <vxe-column
        field="startTime"
        title="开始时间"
        width="180"
        show-overflow
      />

      <vxe-column field="endTime" title="结束时间" width="180" show-overflow />

      <vxe-column field="duration" title="持续时间(分钟)" width="130">
        <template #default="{ row }">
          {{ row.duration !== undefined ? row.duration.toFixed(2) : '-' }}
        </template>
      </vxe-column>

      <vxe-column field="maxElevation" title="最大仰角(°)" width="120">
        <template #default="{ row }">
          {{
            row.maxElevation !== undefined ? row.maxElevation.toFixed(2) : '-'
          }}
        </template>
      </vxe-column>

      <vxe-column field="minElevation" title="最小仰角(°)" width="120">
        <template #default="{ row }">
          {{
            row.minElevation !== undefined ? row.minElevation.toFixed(2) : '-'
          }}
        </template>
      </vxe-column>

      <vxe-column field="taskType" title="任务类型" width="100" show-overflow>
        <template #default="{ row }">
          <Tag :type="row.taskType === '测控' ? 'primary' : 'success'">
            {{ row.taskType }}
          </Tag>
        </template>
      </vxe-column>

      <vxe-column
        field="periodNum"
        title="周期编号"
        min-width="120"
        show-overflow
      />

      <vxe-column field="tle" title="使用两行" min-width="150">
        <template #default="{ row }">
          <Button type="primary" link @click.stop="showTleDialog(row)">
            {{ row.tle?.tleTime || row.tle?.name }}
          </Button>
        </template>
      </vxe-column>

      <vxe-column title="操作" min-width="150" field="action" fixed="right">
        <template #default="{ row }">
          <Button
            type="warning"
            size="small"
            v-if="row.conflictResult?.isConflicting"
            link
            @click.stop="showConflictDetail(row.conflictResult)"
          >
            冲突详情
          </Button>
          <Button
            type="primary"
            size="small"
            v-if="row.taskType === '测控'"
            link
            v-auth="['编辑指令', route, satelliteId]"
            @click.stop="showInstructionSelectDialog(row)"
          >
            编辑指令
          </Button>
          <Button
            type="warning"
            size="small"
            v-if="row.taskType === '数传'"
            link
            @click.stop="editDataTransmissionSetting(row)"
            v-auth="['数传设置', route, satelliteId]"
          >
            数传设置
          </Button>
        </template>
      </vxe-column>
    </vxe-table>

    <!-- 冲突详情对话框 -->
    <ConflictCheckDialog
      v-model:visible="conflictDialogVisible"
      :title="'冲突详情'"
      :check-result="conflictCheckResult"
    />
    <!-- 指令选择 -->
    <InstructionSelectDialog />
    <!-- 数传设置 -->
    <DataTransmissionTaskSettingDialog />

    <!-- TLE详情对话框 -->
    <Dialog v-model:visible="tleDialogVisible" title="两行数详情" width="540px">
      <div class="flex flex-col gap-[4px]">
        <div>两行数详情：</div>
        <div>两行时间：{{ currentTleData?.tleTime }}</div>
        <div>爬取时间：{{ currentTleData?.insertTime }}</div>
        <div>line1：{{ currentTleData?.tleLine1 }}</div>
        <div>line2：{{ currentTleData?.tleLine2 }}</div>
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { useElementSize } from '@vueuse/core'
import { cloneDeep, debounce } from 'lodash-es'
import { VxeTableInstance } from 'vxe-pc-ui/types/components/table'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button, Dialog, Tag } from '@monorepo/ui'
import { getRandomId } from '@monorepo/utils'

import type {
  BatchCheckConflictPlanBO,
  CheckConflictPlanBO,
} from '@/api/generated/sat-basic'
import { CheckConflictPlanBOTypeEnum } from '@/api/generated/sat-basic/models/check-conflict-plan-bo'
import {
  StationVisibilityAnalysisDTO,
  StationVisibilityResult,
} from '@/api/generated/sat-space-dynamics'
import eventbus from '@/utils/eventbus'
import {
  dataTransmissionTaskApi,
  orekitApi,
  taskPlanApi,
  telemetryPlanApi,
} from '@/utils/generatedRequest'

import ConflictCheckDialog from './ConflictCheckDialog.vue'
import DataTransmissionTaskSettingDialog from './DataTransmissionTaskSettingDialog.vue'
import InstructionSelectDialog from './InstructionSelectDialog.vue'

const xTable = ref<VxeTableInstance>()
const loading = ref(false)
const tableContainer = ref<HTMLElement>()
const app = useAppStore()
const satelliteId = computed(() => app.satellite?.id)
const route = useRoute()
const { height: tableHeight } = useElementSize(tableContainer)

const tableData = ref<(StationVisibilityResult & { conflictResult?: any })[]>(
  []
)

// 记录已勾选的行的 fakeId
const checkedRowIds = ref<Set<string>>(new Set())

const cacheQuery = ref<StationVisibilityAnalysisDTO | null>(null)

// 获取任务规划列表（分页）
const getVisibilityResult = async (query: StationVisibilityAnalysisDTO) => {
  loading.value = true
  try {
    const response =
      await orekitApi.orekitControllerAnalyseStationVisibility(query)
    if (response.data.status) {
      const data = response.data.info || []
      // 获取可见性结果后，进行冲突检测
      await setConflictResult(data, query.satelliteId)
      tableData.value = data
      cacheQuery.value = query
      // 清空勾选状态
      checkedRowIds.value.clear()
    }
  } catch (error) {
    console.error('获取任务规划列表失败', error)
  } finally {
    loading.value = false
  }
}

// 设置冲突结果
const setConflictResult = async (
  data: StationVisibilityResult[],
  satelliteId: string
) => {
  if (!data || data.length === 0 || !satelliteId) return

  // 构建批量冲突检测请求
  const checkConflictPlans: CheckConflictPlanBO[] = []
  data.forEach((item) => {
    // @ts-ignore
    item.fakeId = getRandomId()
    // 根据任务类型设置 type
    const type =
      item.taskType === '测控'
        ? CheckConflictPlanBOTypeEnum.TELEMETRY_PLAN
        : item.taskType === '数传'
          ? CheckConflictPlanBOTypeEnum.DATA_TRANSMISSION_TASK
          : CheckConflictPlanBOTypeEnum.ANY

    if (item.targetId && item.startTime && item.endTime) {
      checkConflictPlans.push({
        // @ts-ignore
        key: item.fakeId, // 生成唯一key
        type: type,
        satelliteId: satelliteId,
        stationId: item.targetId,
        startTime: item.startTime,
        endTime: item.endTime,
      })
    }
  })

  if (checkConflictPlans.length === 0) return

  // 批量检测冲突
  const conflictResultMap = await checkConflictBatch({
    satelliteId: satelliteId,
    conflictPlanBOList: checkConflictPlans,
  })
  // 将冲突结果设置到每个数据项
  if (conflictResultMap) {
    data.forEach((item) => {
      // @ts-ignore
      const conflictResult = conflictResultMap[item.fakeId]
      if (conflictResult) {
        // @ts-ignore
        item.conflictResult = conflictResult
      } else {
        // @ts-ignore
        item.conflictResult = {
          isConflicting: false,
          conflictDetails: [],
        }
      }
    })
  }
}

const checkConflictBatch = async (
  data: BatchCheckConflictPlanBO
): Promise<Record<string, any> | null> => {
  try {
    const response =
      await taskPlanApi.taskPlanControllerCheckConflictBatch(data)
    if (response.data.status) {
      // 返回的 info 应该是一个对象，key 为任务的 key，value 为冲突结果
      return response.data.info || null
    }
  } catch (error) {
    console.error('批量检查冲突失败', error)
  }
  return null
}

const handleAddTask = async () => {
  const checkedRecords = xTable.value?.getCheckboxRecords() || []
  if (checkedRecords.length === 0) {
    ElMessage.warning('请先选择任务')
    return
  }
  /* 任务分组 */
  const telemetryPlans: any[] = []
  const dataTransmissionTasks: any[] = []
  checkedRecords.forEach((item) => {
    switch (item.taskType) {
      case '测控':
        telemetryPlans.push(item)
        break
      case '数传':
        dataTransmissionTasks.push(item)
        break
    }
  })
  if (telemetryPlans.length > 0) {
    await saveTelemetryPlan(telemetryPlans)
  }
  if (dataTransmissionTasks.length > 0) {
    await saveDataTransmissionTasks(dataTransmissionTasks)
  }
}

const saveTelemetryPlan = async (telemetryPlans: any[]) => {
  const telemetryPlansToSave: any[] = []
  telemetryPlans.forEach((telemetryPlan) => {
    const temp: any = {
      satelliteId: satelliteId.value,
      receiveStationId: telemetryPlan.targetId,
      sendStationId: telemetryPlan.targetId,
      maxElevation: telemetryPlan.maxElevation,
      minElevation: telemetryPlan.minElevation,
      scheduledStartTime: telemetryPlan.startTime,
      scheduledEndTime: telemetryPlan.endTime,
      scheduledDuration: telemetryPlan.duration,
      taskType: 1,
      detailList: [],
    }
    if (telemetryPlan.instructionList) {
      telemetryPlan.instructionList.forEach((instruction: any) => {
        temp.detailList.push({
          insType: instruction.type,
          instructionSendType: instruction.instructionSendType ? 1 : 4, // 1-需要前后判 4-不需要前后判
          insId: instruction.id,
          dataBlock: {
            content: instruction.content,
            description: instruction.name,
          },
        })
      })
    }
    telemetryPlansToSave.push(temp)
  })
  try {
    const response = await telemetryPlanApi.telemetryPlanControllerSaveBatch({
      satelliteId: satelliteId.value!,
      telemetryPlanDtoList: telemetryPlansToSave,
    })
    if (response.data.status) {
      ElMessage.success('测控任务保存成功')
      getVisibilityResult(cacheQuery.value!)
    }
  } catch (error) {
    console.error('保存任务失败', error)
  }
}

const saveDataTransmissionTasks = async (tasks: any[]) => {
  const params: any[] = []
  tasks.forEach((task) => {
    const taskTemp: any = cloneDeep(task)
    taskTemp.satelliteId = satelliteId.value
    taskTemp.description = '任务规划创建的数传任务'
    taskTemp.taskType = 2
    taskTemp.stationId = task.targetId
    taskTemp.scheduledStartTime = task.startTime
    taskTemp.scheduledEndTime = task.endTime
    taskTemp.telemetryPlanId = task.settings?.telemetryPlanId
    delete taskTemp.id
    if (task.settings) {
      params.push({
        satelliteId: satelliteId.value,
        isNeedInstruction: true,
        instructionTemplate: taskTemp.instructionTemplate,
        templateOptions: taskTemp.settings.templateUserOptions,
        dataTransmissionTask: taskTemp,
      })
    }
  })
  if (params.length === 0) {
    ElMessage.error('不存在需要保存的数传任务')
    return
  }
  try {
    const response =
      await dataTransmissionTaskApi.dataTransmissionTaskControllerSaveBatch({
        satelliteId: satelliteId.value!,
        dataTransmissionTasks: params,
      })
    if (response.data.status) {
      ElMessage.success('数传任务保存成功')
      getVisibilityResult(cacheQuery.value!)
    }
  } catch (error) {
    console.error('保存任务失败', error)
  }
}

const handleSelectionChange = () => {
  const records = xTable.value?.getCheckboxRecords() || []
  // 更新已勾选的行ID集合
  checkedRowIds.value = new Set(
    records.map((record: any) => record.fakeId).filter(Boolean)
  )
}

const rowClassName = ({ row }: { row: any }) => {
  const cssList = []
  // 勾选状态 - 优先级最高
  if (row.fakeId && checkedRowIds.value.has(row.fakeId)) {
    cssList.push('checked-row')
  }
  if (row.conflictResult?.isConflicting) {
    cssList.push('conflicting-task')
  }
  if (row.instructionList && row.instructionList.length > 0) {
    cssList.push('configured-telemetry-plan')
  }
  if (row.settings) {
    cssList.push('configured-data-transmission-task')
  }
  return cssList.join(' ')
}

// 冲突详情对话框
const conflictDialogVisible = ref(false)
const conflictCheckResult = ref<any>(null)

// TLE详情对话框
const tleDialogVisible = ref(false)
const currentTleData = ref<any>(null)

// 显示冲突详情
const showConflictDetail = (conflictResult: any) => {
  if (!conflictResult) return

  conflictCheckResult.value = {
    conflictDescription: conflictResult.conflictDescription || '',
    telemetryPlans: conflictResult.telemetryPlans || [],
    dataTransmissionTasks: conflictResult.dataTransmissionTasks || [],
    imagingTasks: conflictResult.imagingTasks || [],
  }
  conflictDialogVisible.value = true
}

const showInstructionSelectDialog = (row: any) => {
  eventbus.$emit('showInstructionSelectDialog', row)
}

const batchEditDataTransmissionSetting = () => {
  const checkedRecords = xTable.value?.getCheckboxRecords() || []
  if (checkedRecords.length === 0) {
    ElMessage.warning('请先选择任务')
    return
  }
  const taskType = checkedRecords[0].taskType
  if (taskType !== '数传') {
    ElMessage.warning('请选择数传任务')
    return
  }
  const taskRowsList: any[] = []
  checkedRecords.forEach((row) => {
    if (!row.fakeId) {
      // 如果没有标识符，生成一个临时的fakeId
      row.fakeId = getRandomId()
    }
    // 传递完整的任务行数据，包括所有必要的字段
    const taskRow = {
      ...row,
      // 确保时间字段存在
      startTime: row.startTime || '',
      endTime: row.endTime || '',
      // 确保设置对象存在
      settings: row.settings || {},
      // 确保指令模板存在
      instructionTemplate: row.instructionTemplate || null,
      // 确保码速率存在
      codeRate: row.codeRate || null,
    }
    taskRowsList.push(taskRow)
  })
  eventbus.$emit('showDataTransmissionSetting', taskRowsList)
}

const editDataTransmissionSetting = (row: any) => {
  // 确保传递完整的任务行数据，包括必要的标识符
  if (!row.fakeId) {
    // 如果没有标识符，生成一个临时的fakeId
    row.fakeId = getRandomId()
  }

  // 传递完整的任务行数据，包括所有必要的字段
  const taskRow = {
    ...row,
    // 确保时间字段存在
    startTime: row.startTime || '',
    endTime: row.endTime || '',
    // 确保设置对象存在
    settings: row.settings || {},
    // 确保指令模板存在
    instructionTemplate: row.instructionTemplate || null,
    // 确保码速率存在
    codeRate: row.codeRate || null,
  }

  eventbus.$emit('showDataTransmissionSetting', taskRow)
}

// 测控指令设置确认后的处理
const onTelemetryPlanSettingConfirmed = (fakeId: string, insList: any) => {
  const plan: any = tableData.value.find((item: any) => item.fakeId === fakeId)
  if (plan) {
    plan.instructionList = insList
  }
}

// 数传设置确认后的处理
const onDataTransmissionSettingConfirmed = (settings: any) => {
  if (!settings || !settings.taskRow) {
    ElMessage.error('数传设置数据无效')
    return
  }

  // 根据 taskRow 的 fakeId 找到对应的任务
  const task: any = tableData.value.find(
    (item: any) => item.fakeId && item.fakeId === settings.taskRow.fakeId
  )

  if (!task) {
    ElMessage.error('未找到对应的任务')
    return
  }

  try {
    // 更新任务数据
    if (settings.taskRow.startTime) {
      task.startTime = settings.taskRow.startTime
    }
    if (settings.taskRow.endTime) {
      task.endTime = settings.taskRow.endTime
    }

    // 保存完整的设置对象
    task.settings = settings

    // 保存指令模板
    if (settings.instructionTemplate) {
      task.instructionTemplate = settings.instructionTemplate
    }

    // 保存码速率
    if (settings.template && settings.template.codeRate) {
      task.codeRate = settings.template.codeRate
    }

    // 保存测控圈次ID
    if (settings.telemetryPlanId) {
      task.telemetryPlanId = settings.telemetryPlanId
    }

    ElMessage.success('数传任务设置已更新')
  } catch (error) {
    console.error('更新数传任务设置失败', error)
  }
}

// 批量数传设置确认后的处理
const onBatchDataTransmissionSettingConfirmed = (batchSettings: any[]) => {
  if (!batchSettings || batchSettings.length === 0) {
    ElMessage.error('批量设置数据无效')
    return
  }

  let successCount = 0
  let failCount = 0

  batchSettings.forEach((settings) => {
    if (!settings || !settings.taskRow) {
      failCount++
      return
    }

    // 根据 taskRow 的 fakeId 找到对应的任务
    const task: any = tableData.value.find(
      (item: any) => item.fakeId && item.fakeId === settings.taskRow.fakeId
    )

    if (!task) {
      failCount++
      return
    }

    try {
      // 更新任务数据
      if (settings.taskRow.startTime) {
        task.startTime = settings.taskRow.startTime
      }
      if (settings.taskRow.endTime) {
        task.endTime = settings.taskRow.endTime
      }

      // 保存完整的设置对象
      task.settings = settings

      // 保存指令模板
      if (settings.instructionTemplate) {
        task.instructionTemplate = settings.instructionTemplate
      }

      // 保存码速率
      if (settings.template && settings.template.codeRate) {
        task.codeRate = settings.template.codeRate
      }

      // 保存测控圈次ID
      if (settings.telemetryPlanId) {
        task.telemetryPlanId = settings.telemetryPlanId
      }

      successCount++
    } catch (error) {
      console.error('更新数传任务设置失败', error)
      failCount++
    }
  })

  if (failCount > 0) {
    ElMessage.warning(
      `批量更新完成：成功 ${successCount} 个，失败 ${failCount} 个`
    )
  } else {
    ElMessage.success(`批量更新成功：已更新 ${successCount} 个任务`)
  }
}

// 显示TLE详情对话框
const showTleDialog = (row: any) => {
  if (row.tle) {
    currentTleData.value = row.tle
    tleDialogVisible.value = true
  }
}

onMounted(() => {
  eventbus.$on('getVisibilityResult', getVisibilityResult)
  eventbus.$on(
    'onTelemetryPlanSettingConfirmed',
    onTelemetryPlanSettingConfirmed
  )
  eventbus.$on(
    'onDataTransmissionSettingConfirmed',
    onDataTransmissionSettingConfirmed
  )
  eventbus.$on(
    'onBatchDataTransmissionSettingConfirmed',
    onBatchDataTransmissionSettingConfirmed
  )
})

onBeforeUnmount(() => {
  eventbus.$off('getVisibilityResult')
  eventbus.$off('onTelemetryPlanSettingConfirmed')
  eventbus.$off('onDataTransmissionSettingConfirmed')
  eventbus.$off('onBatchDataTransmissionSettingConfirmed')
})

const appStore = useAppStore()
watch(
  [() => appStore.containerSize.width],
  debounce(() => {
    xTable.value?.recalculate(true)
  }, 100)
)
</script>

<style scoped lang="scss">
:deep(.vxe-table--body-wrapper) {
  .checked-row {
    background-color: var(--tag-bg-success-8);
  }
  .conflicting-task {
    background-color: var(--warning-color-8);
  }
  .configured-telemetry-plan {
    background-color: var(--primary-color-8) !important;
  }
  .configured-data-transmission-task {
    background-color: var(--primary-color-8) !important;
  }
}
</style>
