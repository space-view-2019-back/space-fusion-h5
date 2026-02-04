<template>
  <Dialog
    v-model:visible="visible"
    :title="isBatch ? '批量数传任务设置' : '数传任务设置'"
    :close-on-click-modal="false"
    class="data-transmission-setting-dialog"
  >
    <div class="flex h-full gap-4 overflow-hidden" ref="dialogBodyRef">
      <vxe-table
        ref="planTableRef"
        :data="planList"
        :height="dialogBodyHeight"
        :loading="isLoading"
        :row-config="{ isHover: true, keyField: 'id' }"
        :scroll-y="{ enabled: true, gt: 0 }"
        :row-class-name="markSelectedPlan"
        class="w-1/2"
        align="center"
        border
      >
        <vxe-column type="seq" title="序号" width="50" />
        <vxe-column field="code" title="代号" min-width="90" />
        <vxe-column title="遥测接收地面站" min-width="80">
          <template #default="{ row }">
            {{ row.receiveStation?.name || '-' }}
          </template>
        </vxe-column>
        <vxe-column title="指令发送地面站" min-width="80">
          <template #default="{ row }">
            {{ row.sendStation?.name || '-' }}
          </template>
        </vxe-column>
        <vxe-column field="scheduledStartTime" title="计划开始" width="160" />
        <vxe-column field="scheduledEndTime" title="计划结束" width="160" />
        <vxe-column title="选择" width="80">
          <template #default="{ row }">
            <Button type="primary" size="small" @click="onPlanSelected(row)">
              选择
            </Button>
          </template>
        </vxe-column>
      </vxe-table>

      <!-- 任务模板选择 -->
      <div class="h-full flex-1 overflow-auto">
        <!-- 批量设置提示 -->
        <div
          v-if="isBatch"
          class="mb-3 rounded bg-blue-50 px-3 py-2 text-sm text-blue-600"
        >
          <span class="font-medium">批量设置模式：</span>
          正在为 {{ batchTaskRows.length }}
          个任务进行批量设置，将统一应用测控圈次、指令模板和码速率
        </div>

        <el-row :gutter="10" class="mb-2">
          <el-col :span="4">数传时间</el-col>
          <el-col :span="9">
            <el-date-picker
              v-model="setting.taskRow.startTime"
              type="datetime"
              placeholder="开始时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%"
            />
          </el-col>
          <el-col :span="9">
            <el-date-picker
              v-model="setting.taskRow.endTime"
              type="datetime"
              placeholder="结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%"
            />
          </el-col>
        </el-row>

        <el-row :gutter="10" class="mb-2">
          <el-col :span="4">任务模板</el-col>
          <el-col :span="18">
            <el-select
              v-model="template.id!"
              placeholder="请选择任务模板"
              @change="onTemplateChange"
              style="width: 100%"
            >
              <el-option
                v-for="item in template.options"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-col>
        </el-row>

        <el-row :gutter="10" class="mb-2">
          <el-col :span="4">数传码速率(Mbps)</el-col>
          <el-col :span="18">
            <el-select
              v-model="template.codeRate!"
              filterable
              allow-create
              default-first-option
              style="width: 100%"
            >
              <el-option
                v-for="item in codeRates"
                :key="item.id"
                :label="item.label"
                :value="item.id"
              />
            </el-select>
          </el-col>
        </el-row>

        <!-- 模板指令详情设定 -->
        <TemplateDisplay
          v-if="template.detail"
          ref="templateDisplayRef"
          :template-detail="template.detail"
        />
      </div>
    </div>

    <template #footer>
      <Button @click="handleClose">取 消</Button>
      <Button type="primary" @click="onConfirm">确 定</Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { useElementSize } from '@vueuse/core'
import dayjs from 'dayjs'
import { cloneDeep } from 'lodash-es'

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'
import {
  ElCol,
  ElDatePicker,
  ElForm,
  ElFormItem,
  ElOption,
  ElRow,
  ElSelect,
} from 'element-plus'

import { Button, Dialog, Tag, Tooltip } from '@monorepo/ui'

import { QueryTelemetryPlanVOMissionTypeEnum } from '@/api/generated/sat-basic/models/query-telemetry-plan-vo'
import { QueryTemplateDetailDTOTemplateTypeEnum } from '@/api/generated/sat-instruction/models/query-template-detail-dto'
import eventbus from '@/utils/eventbus'
import {
  dataTransmissionTaskApi,
  instructionTemplateApi,
  taskPlanApi,
} from '@/utils/generatedRequest'

import TemplateDisplay from './TemplateDisplay.vue'

const app = useAppStore()
const satelliteId = computed(() => app.satellite?.id || '')
const satellite = computed(() => app.satellite)
const isBatch = ref(false)
// 批量任务列表
const batchTaskRows = ref<any[]>([])

const visible = ref(false)
const isLoading = ref(true)
const dialogBodyRef = ref()
const planTableRef = ref()
const templateDisplayRef = ref()

const { height: dialogBodyHeight } = useElementSize(dialogBodyRef)
const planList = ref<any[]>([])
const selectedPlanId = ref<string | null>(null)

const template = reactive({
  id: null as string | null,
  detail: null as any,
  options: [] as any[],
  codeRate: null as string | null,
})

const codeRates = ref<any[]>([])

const setting = reactive({
  taskRow: {
    startTime: '',
    endTime: '',
  } as any,
  telemetryPlanId: null as string | null,
  template: null as any,
  instructionTemplate: null as any,
  templateUserOptions: {} as any,
})

const tableHeight = computed(() => {
  return document.body.clientHeight * 0.8 - 190
})

// 初始化码速率选项
watch(
  () => satellite.value,
  (newVal) => {
    if (newVal?.codeRateConfig) {
      try {
        codeRates.value = JSON.parse(newVal.codeRateConfig)
        if (codeRates.value && codeRates.value.length > 0) {
          template.codeRate = codeRates.value[0]?.id
        }
      } catch (error) {
        console.error('解析码速率配置失败', error)
      }
    }
  },
  { immediate: true }
)

// 获取测控圈次列表
const initPlanTable = async () => {
  if (!satelliteId.value) return

  isLoading.value = true
  try {
    // 查询条件：从当前时间到数传任务开始时间之间的测控圈次
    const endTime =
      setting.taskRow.startTime ||
      dayjs().add(15, 'day').format('YYYY-MM-DD HH:mm:ss')

    const { data } = await taskPlanApi.taskPlanControllerList({
      satelliteIds: [satelliteId.value],
      missionType: QueryTelemetryPlanVOMissionTypeEnum.TELEMETRY_PLAN,
      startTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      endTime: endTime,
      page: {
        current: '1',
        size: '999999',
      },
    })
    if (data.status) {
      planList.value = (data.info as any[]) || []
    }
  } catch (error) {
    console.error('获取测控圈次列表失败', error)
  } finally {
    isLoading.value = false
  }
}

// 获取指令模板列表
const initInstructionTemplates = async () => {
  if (!satelliteId.value) return

  isLoading.value = true
  try {
    const { data } =
      await instructionTemplateApi.instructionTemplateControllerGetInstructionTemplateDetails(
        {
          satelliteId: satelliteId.value,
          templateType: QueryTemplateDetailDTOTemplateTypeEnum.DATA_TRANS,
        }
      )

    if (data.status) {
      template.options = (data.info as any[]) || []
      // 默认展示第一个模板
      if (template.options.length > 0) {
        template.id = template.options[0].id
        template.detail = template.options[0]
      }
    }
  } catch (error) {
    console.error('获取指令模板列表失败', error)
  } finally {
    isLoading.value = false
  }
}

// 模板变化处理
const onTemplateChange = () => {
  if (!template.id) {
    template.detail = null
    return
  }
  template.detail =
    template.options.find((item) => item.id === template.id) || null
}

// 选择测控圈次
const onPlanSelected = (planRow: any) => {
  planList.value.forEach((item) => {
    item.currentSelected = false
  })
  const plan = planList.value.find((item) => item.id === planRow.id)
  if (plan) {
    plan.currentSelected = true
    selectedPlanId.value = plan.id
    setting.telemetryPlanId = plan.id
  }
  planTableRef.value?.updateData()
}

// 标记选中的圈次
const markSelectedPlan = ({ row }: { row: any }) => {
  if (row.currentSelected) {
    return 'selected-telemetry-plan'
  }
  return ''
}

// 恢复设置
const recoverySetting = async (settings: any) => {
  const tempSettings = cloneDeep(settings)
  Object.assign(setting, tempSettings)

  const {
    telemetryPlanId,
    template: templateData,
    templateUserOptions,
  } = tempSettings

  // 恢复已选测控圈次
  if (telemetryPlanId) {
    const plan = planList.value.find((item) => item.id === telemetryPlanId)
    if (plan) {
      plan.currentSelected = true
      selectedPlanId.value = telemetryPlanId
      setting.telemetryPlanId = telemetryPlanId
    }
  }

  // 恢复指令模板
  if (templateData) {
    Object.assign(template, templateData)
  }

  // 等待模板显示组件加载完成
  while (!templateDisplayRef.value) {
    await new Promise((resolve) => setTimeout(resolve, 100))
  }

  // 恢复用户选项
  if (templateDisplayRef.value && templateUserOptions) {
    templateDisplayRef.value.setUserOptions?.(templateUserOptions)
  }

  ElMessage.success('数传任务设置已恢复！')
}

// 重置数据
const resetData = () => {
  planList.value = []
  selectedPlanId.value = null
  template.id = null
  template.detail = null
  template.options = []
  template.codeRate =
    codeRates.value && codeRates.value.length > 0
      ? codeRates.value[0]?.id
      : null
  setting.taskRow = {
    startTime: '',
    endTime: '',
  }
  setting.telemetryPlanId = null
  setting.template = null
  setting.instructionTemplate = null
  setting.templateUserOptions = {}

  // 清空批量任务列表
  batchTaskRows.value = []
  isBatch.value = false
}

// 显示数传设置对话框
const showDataTransmissionSetting = async (taskRow: any) => {
  if (Array.isArray(taskRow)) {
    // 批量任务设置
    resetData()
    isBatch.value = true
    visible.value = true

    // 保存批量任务列表
    batchTaskRows.value = cloneDeep(taskRow)

    // 使用第一个任务的时间范围来初始化
    const firstTask = taskRow[0]
    setting.taskRow = {
      startTime: firstTask.startTime || '',
      endTime: firstTask.endTime || '',
    }

    // 初始化数据
    await Promise.all([initPlanTable(), initInstructionTemplates()])

    nextTick(() => {
      templateDisplayRef.value?.resetData?.()
    })
  } else {
    // 单个任务设置
    resetData()
    isBatch.value = false
    visible.value = true

    // 设置任务行数据
    const tempTaskRow = cloneDeep(taskRow)
    setting.taskRow = {
      ...tempTaskRow,
      fakeId: tempTaskRow.fakeId,
    }
    // 默认任务开始时间为数传任务的预计开始时间
    if (tempTaskRow.startTime) {
      setting.taskRow.startTime = tempTaskRow.startTime
    }

    await Promise.all([initPlanTable(), initInstructionTemplates()])

    // 已有设置恢复
    if (tempTaskRow.settings) {
      await recoverySetting(tempTaskRow.settings)
    }

    nextTick(() => {
      templateDisplayRef.value?.resetData?.()
    })
  }
}

// 确认设置
const onConfirm = () => {
  const tempTemplate = cloneDeep(template)

  // 校验指令模板
  if (!tempTemplate.id) {
    ElMessage.error('未选择任务指令模板！')
    return
  }

  // 校验用户是否选择圈次
  if (!setting.telemetryPlanId) {
    ElMessage.error('未选择数传对应测控圈次！')
    return
  }

  // 获取用户模板的选项
  const templateUserOptions = cloneDeep(
    templateDisplayRef.value?.getUserOptions?.() || {}
  )

  if (isBatch.value) {
    // 批量设置：为每个任务创建独立的 setting，统一发送
    const batchSettings = batchTaskRows.value.map((taskRow) => ({
      taskRow: {
        ...taskRow,
        // 保持每个任务原有的时间
        startTime: taskRow.startTime,
        endTime: taskRow.endTime,
      },
      telemetryPlanId: setting.telemetryPlanId,
      template: tempTemplate,
      instructionTemplate: tempTemplate.detail,
      templateUserOptions: cloneDeep(templateUserOptions),
    }))

    // 发送批量设置确认事件
    eventbus.$emit('onBatchDataTransmissionSettingConfirmed', batchSettings)

    ElMessage.success(`已为 ${batchTaskRows.value.length} 个任务应用设置`)
  } else {
    // 单个设置（原有逻辑）
    setting.template = tempTemplate
    setting.instructionTemplate = tempTemplate.detail
    setting.templateUserOptions = templateUserOptions

    console.log(setting, 'setting')

    // 将用户设置发送到可见性分析结果列表
    eventbus.$emit('onDataTransmissionSettingConfirmed', cloneDeep(setting))
  }

  // 隐藏窗体
  visible.value = false
}

// 关闭对话框
const handleClose = () => {
  visible.value = false
}

// 监听数传时间变化，重新获取圈次列表
watch(
  () => setting.taskRow.startTime,
  () => {
    if (visible.value && setting.taskRow.startTime) {
      initPlanTable()
    }
  }
)

onMounted(() => {
  eventbus.$on('showDataTransmissionSetting', showDataTransmissionSetting)
})

onBeforeUnmount(() => {
  eventbus.$off('showDataTransmissionSetting')
})
</script>

<style scoped lang="scss">
:deep(.el-dialog.data-transmission-setting-dialog) {
  margin-top: 10vh !important;
  width: 90vw;
  min-width: 1800px;
  .el-dialog__body {
    height: calc(80vh - 140px);
    padding: 20px;
    overflow: hidden;
  }

  .selected-telemetry-plan {
    background: var(--primary-color-8) !important;
  }
}
</style>
