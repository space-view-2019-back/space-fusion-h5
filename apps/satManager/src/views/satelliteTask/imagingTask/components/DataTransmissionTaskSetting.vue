<!-- 数传任务的设置界面 -->
<template>
  <Dialog
    v-model:visible="isVisible"
    title="数传任务设置"
    :close-on-click-modal="false"
    class="data-transmission-task-setting-dialog"
    destroy-on-close
    append-to-body
  >
    <div
      class="flex h-full gap-4 overflow-hidden"
      ref="dialogBodyRef"
      v-loading="isLoading"
      element-loading-text="数据加载中，请稍后..."
    >
      <!-- 左侧：圈次选择表格 -->
      <div class="flex w-1/2 flex-col">
        <vxe-table
          ref="planTable"
          :data="table.data"
          :height="dialogBodyHeight - 40"
          align="center"
          show-overflow
          border
          :row-class-name="markSelectedPlan"
        >
          <vxe-column type="seq" title="序号" width="50" />
          <vxe-column field="code" title="代号" min-width="90" />
          <vxe-column
            field="satellite.cnName"
            title="所属卫星"
            min-width="90"
          />
          <vxe-column field="receiveStation.name" title="站点" min-width="90" />
          <vxe-column
            field="scheduledStartTime"
            title="计划开始"
            min-width="110"
          />
          <vxe-column
            field="scheduledEndTime"
            title="计划结束"
            min-width="110"
          />
          <vxe-column title="值班人" min-width="80">
            <template #default="{ row }">
              <el-tooltip
                v-if="row.caretakerUser"
                :content="'手机号:' + row.caretakerUser.mobile"
                placement="bottom"
              >
                <span>{{ row.caretakerUser.nickname }}</span>
              </el-tooltip>
              <span v-else style="color: gray">暂未设定</span>
            </template>
          </vxe-column>
          <vxe-column title="选择" width="80">
            <template #default="{ row }">
              <Button
                type="primary"
                size="small"
                @click="onPlanSelected(row)"
                :class="{ 'active-button': row.currentSelected }"
              >
                选择
              </Button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>

      <!-- 右侧：任务模板选择 -->
      <div class="h-full flex-1 overflow-auto">
        <el-row :gutter="10" class="mb-2">
          <el-col :span="4">数传时间</el-col>
          <el-col :span="9">
            <el-date-picker
              v-model="setting.taskRow.startTime"
              size="small"
              type="datetime"
              placeholder="开始时间"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-col>
          <el-col :span="9" :offset="2">
            <el-date-picker
              v-model="setting.taskRow.endTime"
              size="small"
              type="datetime"
              placeholder="结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-col>
        </el-row>
        <el-row :gutter="10" class="mb-2">
          <el-col :span="4">任务模板</el-col>
          <el-col :span="17">
            <el-select
              style="width: 100%"
              size="small"
              v-model="template.id"
              placeholder="请选择任务模板"
              @change="onTemplateChange"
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
          <el-col :span="17">
            <el-select
              style="width: 100%"
              size="small"
              filterable
              allow-create
              default-first-option
              v-model="template.codeRate"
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
          ref="templateDisplay"
          :template-detail="template.detail"
        />
      </div>
    </div>

    <template #footer>
      <Button @click="isVisible = false">取 消</Button>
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

import { Button, Dialog } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'
import { instructionTemplateApi, taskPlanApi } from '@/utils/generatedRequest'

import TemplateDisplay from './TemplateDisplay.vue'

const appStore = useAppStore()

const isVisible = ref(false)
const isLoading = ref(false)
const dialogBodyRef = ref()
const planTable = ref()
const templateDisplay = ref()

const table = reactive({
  data: [] as any[],
})

const template = reactive({
  id: null as string | null,
  detail: {} as any,
  options: [] as any[],
  timeType: 1,
  startTime: null as string | null,
  endTime: null as string | null,
  codeRate: null as any,
})

const codeRates = ref<any[]>([])

const setting = reactive<any>({
  taskRow: {},
  telemetryPlanId: null,
  template: null,
  templateUserOptions: {},
})

const satellite = computed(() => appStore.satellite)

const { height: dialogBodyHeight } = useElementSize(dialogBodyRef)

/**
 * 显示数传任务设置
 */
const showDataTransmissionSetting = async (taskRow: any) => {
  isVisible.value = true
  await initPlanTable()
  await initInstructionTemplates()
  nextTick(() => {
    templateDisplay.value?.resetData()
  })
}

/**
 * 初始化圈次表格
 */
const initPlanTable = async () => {
  if (!satellite.value?.id) return

  try {
    const promise = await taskPlanApi.taskPlanControllerList({
      satelliteIds: [satellite.value.id],
      missionType: '2', // enums.taskType.TELEMETRY_PLAN.value
      startTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      endTime: setting.taskRow.startTime,
      page: {
        current: '1',
        size: '1000',
      },
    })
    table.data = (promise.data.info as any) || []
  } catch (error) {
    ElMessage.error('获取圈次数据失败')
  }
}

/**
 * 初始化指令模板
 */
const initInstructionTemplates = async () => {
  if (!satellite.value?.id) return

  try {
    const promise =
      await instructionTemplateApi.instructionTemplateControllerGetInstructionTemplateDetails(
        {
          satelliteId: satellite.value.id,
          templateType: '2', // enums.templateType.DATA_TRANSMISSION_TEMPLATE.value
        }
      )
    template.options = promise.data.info || []

    // 默认展示第一个模板
    if (template.options.length > 0) {
      const defaultOption = template.options[0]
      template.id = defaultOption.id
      template.detail = defaultOption
    }
  } catch (error) {
    ElMessage.error('获取指令模板失败')
  }
}

/**
 * 模板改变事件
 */
const onTemplateChange = () => {
  if (!template.id) return

  const foundTemplate = template.options.find(
    (item: any) => item.id === template.id
  )
  if (foundTemplate) {
    template.detail = foundTemplate
  }
}

/**
 * 确认按钮
 */
const onConfirm = () => {
  const tempTemplate = cloneDeep(template)

  // 校验指令模板
  if (!tempTemplate.id) {
    ElMessage.error('未选择任务指令模板！')
    return
  }

  // 获取用户模板的选项
  setting.template = tempTemplate
  setting.instructionTemplate = tempTemplate.detail
  setting.templateUserOptions = cloneDeep(
    templateDisplay.value?.getUserOptions() || {}
  )

  // 校验用户是否选择圈次
  if (!setting.telemetryPlanId) {
    ElMessage.error('未选择数传对应测控圈次！')
    return
  }

  // 将用户设置发送到可见性分析结果列表
  eventbus.$emit('onDataTransmissionSettingConfirmed', cloneDeep(setting))

  // 隐藏窗体
  isVisible.value = false
}

/**
 * 圈次选择事件
 */
const onPlanSelected = (planRow: any) => {
  table.data.forEach((item: any) => {
    if (item.id === planRow.id) {
      item.currentSelected = true
    } else {
      item.currentSelected = false
    }
  })
  setting.telemetryPlanId = planRow.id
}

/**
 * 标记选中的圈次
 */
const markSelectedPlan = (data: any) => {
  const row = data.row
  if (row.currentSelected) {
    return 'selected-telemetry-plan'
  }
  return ''
}

/**
 * 恢复设置
 */
const recoverySetting = async (settings: any) => {
  const tempSettings = cloneDeep(settings)
  Object.assign(setting, tempSettings)

  const {
    telemetryPlanId,
    template: settingTemplate,
    templateUserOptions,
  } = tempSettings

  // 恢复已选测控圈次
  const plan = table.data.find((item: any) => item.id === telemetryPlanId)
  if (plan) {
    plan.currentSelected = true
  }

  // 恢复指令模板
  Object.assign(template, settingTemplate)

  // 等待模板显示组件加载
  while (!templateDisplay.value) {
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  templateDisplay.value.setUserOptions(templateUserOptions)

  ElMessage.success('数传任务设置已恢复！')
}

/**
 * 重置数据
 */
const resetData = () => {
  table.data = []
  template.id = null
  template.detail = {}
  template.options = []
  template.timeType = 1
  template.startTime = null
  template.endTime = null
  template.codeRate = null
  setting.taskRow = {}
  setting.telemetryPlanId = null
  setting.template = null
  setting.templateUserOptions = {}
}

// 监听任务开始时间变化
watch(
  () => setting.taskRow.startTime,
  (newVal, oldVal) => {
    if (newVal !== oldVal) {
      initPlanTable()
    }
  }
)

// 生命周期钩子
onMounted(() => {
  eventbus.$on('showDataTransmissionSetting', async (taskRow: any) => {
    isVisible.value = true

    // 重置数据
    resetData()

    // 设置码速率
    if (satellite.value?.codeRateConfig) {
      try {
        codeRates.value = JSON.parse(satellite.value.codeRateConfig)
        if (codeRates.value.length > 0) {
          template.codeRate = codeRates.value[0]?.id
        }
      } catch (error) {
        console.error('解析码速率配置失败', error)
      }
    }

    isLoading.value = true
    const tempTaskRow = cloneDeep(taskRow)
    setting.taskRow = tempTaskRow

    // 显示数传任务设置
    await showDataTransmissionSetting(tempTaskRow)

    // 已有设置恢复
    if (tempTaskRow.settings) {
      await recoverySetting(tempTaskRow.settings)
    }

    isLoading.value = false
  })
})

onBeforeUnmount(() => {
  eventbus.$off('showDataTransmissionSetting')
})
</script>

<style lang="scss">
.data-transmission-task-setting-dialog {
  margin-top: 10vh !important;
  width: 90vw;
  min-width: 1800px;
  .el-dialog__body {
    height: calc(80vh - 140px);
    padding: 20px;
    overflow: hidden;
  }
  .el-dialog__footer {
    padding: 8px;
    background: rgba($color: #262626, $alpha: 0.7);
  }

  .selected-telemetry-plan {
    background: #f4bebe !important;
  }
}
</style>
