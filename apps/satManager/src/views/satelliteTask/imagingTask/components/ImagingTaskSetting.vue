<!-- 成像任务的设置界面 -->
<template>
  <Dialog
    v-model:visible="isVisible"
    title="成像任务设置"
    :close-on-click-modal="false"
    class="imaging-task-setting-dialog"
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
        <el-input
          v-model="keywords"
          placeholder="点击搜索名称，例如海南星座01星"
          @input="handleSearch"
          clearable
          class="mb-2"
        >
          <template #suffix>
            <SvgIcon icon-class="search" size="20" />
          </template>
        </el-input>

        <vxe-table
          ref="planTable"
          :data="filteredTableData"
          :height="dialogBodyHeight - 40"
          :loading="isLoading"
          :row-config="{ isHover: true, keyField: 'id' }"
          :scroll-y="{ enabled: true, gt: 0 }"
          :row-class-name="markSelectedPlan"
          align="center"
          show-overflow
          border
        >
          <vxe-column type="seq" title="序号" width="50" />
          <vxe-column field="code" title="代号" min-width="90" />
          <vxe-column field="satelliteName" title="所属卫星" min-width="90" />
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
          <vxe-column
            field="betweenMinutes"
            title="计划时长（分钟）"
            min-width="90"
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
              <Button type="primary" size="small" @click="onPlanSelected(row)">
                选择
              </Button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>

      <!-- 右侧：任务模板选择 -->
      <div class="h-full flex-1 overflow-auto">
        <el-row :gutter="10" class="mb-2">
          <el-col :span="4">成像时间</el-col>
          <el-col :span="18">
            <el-date-picker
              readonly
              :model-value="[
                setting.taskRow.startTime,
                setting.taskRow.endTime,
              ]"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%"
            />
          </el-col>
        </el-row>

        <el-row :gutter="10" class="mb-2">
          <el-col :span="4">侧摆角</el-col>
          <el-col :span="4">
            <el-input
              readonly
              placeholder="侧摆角"
              :model-value="setting.taskRow.yawAngle"
            />
          </el-col>
          <el-col :span="3">俯仰角</el-col>
          <el-col :span="4">
            <el-input
              placeholder="俯仰角"
              v-model="setting.taskRow.pitchAngle"
            />
          </el-col>
          <el-col :span="3">偏航角</el-col>
          <el-col :span="4">
            <el-input
              placeholder="偏航角"
              v-model="setting.taskRow.headingAngle"
            />
          </el-col>
        </el-row>

        <el-row :gutter="10" class="mb-2">
          <el-col :span="4">描述</el-col>
          <el-col :span="18">
            <el-input
              placeholder="请输入任务描述"
              v-model="setting.taskRow.description"
            />
          </el-col>
        </el-row>

        <el-row :gutter="10" class="mb-2">
          <el-col :span="4">任务模板</el-col>
          <el-col :span="18">
            <el-select
              v-model="template.id"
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

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Dialog } from '@monorepo/ui'

import { QueryTelemetryPlanVOMissionTypeEnum } from '@/api/generated/sat-basic'
import eventbus from '@/utils/eventbus'
import { instructionTemplateApi, taskPlanApi } from '@/utils/generatedRequest'

import TemplateDisplay from './TemplateDisplay.vue'

const appStore = useAppStore()

const isVisible = ref(false)
const isLoading = ref(false)
const dialogBodyRef = ref()
const planTable = ref()
const templateDisplay = ref()
const keywords = ref('')

const { height: dialogBodyHeight } = useElementSize(dialogBodyRef)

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
})

const setting = reactive<any>({
  taskRow: {},
  telemetryPlanId: null,
  template: null,
  templateUserOptions: {},
})

const satellite = computed(() => appStore.satellite)

/**
 * 过滤后的表格数据
 */
const filteredTableData = computed(() => {
  const searchKeywords = keywords.value.trim().toUpperCase()
  if (!searchKeywords) {
    return table.data
  }

  return table.data.filter((item: any) => {
    const cnName = item?.satellite?.cnName
    const code = item?.code?.toUpperCase()
    const stationName = item?.stationInfo?.name?.toUpperCase()
    const nickname = item?.caretakerUser?.nickname

    return (
      cnName?.includes(searchKeywords) ||
      code?.includes(searchKeywords) ||
      stationName?.includes(searchKeywords) ||
      nickname?.includes(searchKeywords)
    )
  })
})

/**
 * 搜索处理
 */
const handleSearch = () => {
  // filteredTableData 会自动更新
}

/**
 * 显示成像任务设置
 */
const showImagingTaskSetting = async () => {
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
      missionType: QueryTelemetryPlanVOMissionTypeEnum.TELEMETRY_PLAN, // enums.taskType.TELEMETRY_PLAN.value
      startTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      endTime: setting.taskRow.startTime,
      page: {
        current: '1',
        size: '10000',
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
          templateType: '2', // enums.templateType.IMAGING_TEMPLATE.value (注意：成像模板通常是类型2)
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
    ElMessage.error('未选择成像对应测控圈次！')
    return
  }

  // 将用户设置发送到可见性分析结果列表
  eventbus.$emit('onImagingTaskSettingConfirmed', cloneDeep(setting))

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

  ElMessage.success('成像任务设置已恢复！')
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
  setting.taskRow = {}
  setting.telemetryPlanId = null
  setting.template = null
  setting.templateUserOptions = {}
  keywords.value = ''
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
  eventbus.$on('showImagingTaskSetting', async (taskRow: any) => {
    // 重置数据
    resetData()

    isLoading.value = true
    const tempTaskRow = cloneDeep(taskRow)
    setting.taskRow = tempTaskRow

    // 显示成像任务设置
    await showImagingTaskSetting()

    // 已有设置恢复
    if (tempTaskRow.settings) {
      await recoverySetting(tempTaskRow.settings)
    }

    isLoading.value = false
  })
})

onBeforeUnmount(() => {
  eventbus.$off('showImagingTaskSetting')
})
</script>

<style lang="scss">
.imaging-task-setting-dialog {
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
