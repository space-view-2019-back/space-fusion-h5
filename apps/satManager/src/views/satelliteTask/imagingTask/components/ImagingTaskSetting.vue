<!-- 成像任务的设置界面 -->
<template>
  <el-dialog
    v-model="isVisible"
    :close-on-click-modal="false"
    custom-class="main-dialog"
    append-to-body
    destroy-on-close
  >
    <template #header>
      <div class="title">成像任务设置</div>
    </template>
    <div
      class="dialog-body"
      v-loading="isLoading"
      element-loading-text="数据加载中，请稍后..."
    >
      <div class="plan-select">
        <el-input
          class="search-input el-input-dark"
          size="small"
          v-model="keywords"
          placeholder="点击搜索名称，例如海南星座01星"
          @input="handleSearch"
          clearable
        >
          <template #suffix>
            <SvgIcon icon-class="search" size="20" />
          </template>
        </el-input>

        <div class="vxe-table-container">
          <vxe-table
            ref="planTable"
            :data="filteredTableData"
            align="center"
            height="100%"
            border="none"
            highlight-hover-row
            :row-config="{ isHover: true, useKey: true, keyField: 'id' }"
            :tooltip-config="{}"
          >
            <vxe-column type="seq" title="序号" width="80" />
            <vxe-column field="code" title="代号" width="90" />
            <vxe-column field="satellite.cnName" title="所属卫星" width="90" />
            <vxe-column field="stationInfo.name" title="站点" width="70" />
            <vxe-column
              field="scheduledStartTime"
              title="计划开始时间"
              min-width="100"
            />
            <vxe-column
              field="scheduledEndTime"
              title="计划结束时间"
              min-width="100"
            />
            <vxe-column
              field="scheduledDuration"
              title="计划时长"
              min-width="100"
            />
            <vxe-column width="80" title="值班人">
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
            <vxe-column width="80" title="选择">
              <template #default="{ row }">
                <el-button
                  type="primary"
                  @click="onPlanSelected(row)"
                  class="circle-button"
                  :class="{ 'active-button': row.currentSelected }"
                >
                  选择
                </el-button>
              </template>
            </vxe-column>
          </vxe-table>
        </div>
      </div>

      <!-- 任务模板选择 -->
      <div class="template-select">
        <!-- 模板指令配置设定 -->
        <el-form>
          <el-form-item>
            <el-row>
              <el-col :span="3">成像时间</el-col>
              <el-col :span="18">
                <el-date-picker
                  class="el-date-picker-dark el-date-editor-readonly"
                  size="small"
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
                />
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="3">侧摆角</el-col>
              <el-col :span="4">
                <el-input
                  readonly
                  class="el-input-dark"
                  size="small"
                  placeholder="侧摆角"
                  :model-value="setting.taskRow.yawAngle"
                  clearable
                />
              </el-col>
              <el-col :span="2" :offset="1">俯仰角</el-col>
              <el-col :span="4">
                <el-input
                  class="el-input-dark"
                  size="small"
                  placeholder="俯仰角"
                  v-model="setting.taskRow.pitchAngle"
                  clearable
                />
              </el-col>
              <el-col :span="2" :offset="1">偏航角</el-col>
              <el-col :span="4">
                <el-input
                  class="el-input-dark"
                  size="small"
                  placeholder="偏航角"
                  v-model="setting.taskRow.headingAngle"
                  clearable
                />
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="3">描述</el-col>
              <el-col :span="18">
                <el-input
                  class="el-input-dark"
                  size="small"
                  placeholder="请输入任务描述"
                  v-model="setting.taskRow.description"
                  clearable
                />
              </el-col>
            </el-row>
          </el-form-item>

          <el-form-item>
            <el-row>
              <el-col :span="3">任务模板</el-col>
              <el-col :span="18">
                <el-select
                  class="el-select-dark"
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
          </el-form-item>
        </el-form>

        <!-- 模板指令详情设定 -->
        <TemplateDisplay
          v-if="template.detail"
          ref="templateDisplay"
          :template-detail="template.detail"
        />
      </div>
    </div>

    <template #footer>
      <el-button type="info" @click="isVisible = false">取 消</el-button>
      <el-button type="primary" @click="onConfirm">确 定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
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

import eventbus from '@/utils/eventbus'
import { instructionTemplateApi, taskPlanApi } from '@/utils/generatedRequest'

import TemplateDisplay from './TemplateDisplay.vue'

const appStore = useAppStore()

const isVisible = ref(false)
const isLoading = ref(false)
const planTable = ref()
const templateDisplay = ref()
const keywords = ref('')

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
      satelliteId: satellite.value.id,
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

<style rel="stylesheet/scss" lang="scss" scoped>
:deep(.main-dialog) {
  width: max(90%, 1500px) !important;
  margin-top: 10vh !important;
  height: 80vh !important;
  background: rgba($color: #1c1c1c, $alpha: 0.7);
  backdrop-filter: blur(8px);
  border-radius: 10px;
  padding: 8px;
  .el-dialog__header {
    height: 37px;
    padding: 0;
    .title {
      height: 21px;
      line-height: 21px;
      display: inline-block;
      color: #fff;
      padding: 8px 16px;
      font-size: 14px;
      border-radius: 8px 8px 0px 0px;
      background: rgba($color: #262626, $alpha: 0.7);
    }
  }
  .el-dialog__body {
    padding: 8px;
    background: rgba($color: #262626, $alpha: 0.7);
    .vxe-table {
      color: #fff;
      .vxe-table--render-wrapper {
        background: transparent !important;
      }
      .vxe-table--header-wrapper {
        background: transparent !important;
        .vxe-table--header {
          border-bottom: 1px solid #203737;
        }
        .row--hover {
          background: rgba($color: #fff, $alpha: 0.1) !important;
        }
      }
      .vxe-cell--title,
      .vxe-cell--label {
        font-size: 12px;
        color: rgba($color: #ffffff, $alpha: 0.85);
      }
    }
    .el-row .el-col {
      color: #c7c5c5;
    }
    .el-loading-mask {
      background-color: rgba($color: #fff, $alpha: 0.3) !important;
      .circular .path {
        stroke: #6dffe9;
      }
      .el-loading-text {
        color: #6dffe9;
      }
    }
  }
  .el-dialog__footer {
    padding: 8px;
    background: rgba($color: #262626, $alpha: 0.7);
  }
  .el-button {
    padding: 8px 12px;
    background: transparent !important;
    border: none !important;
  }
  .el-button--info {
    color: #909399;
  }
  .el-button--primary {
    color: #6dffe9;
    border: 1px solid #6dffe9;
  }
  .circle-button {
    color: #fff;
    padding: 2px 4px;
    border: 1px solid #a9dfd8 !important;
    background: rgba($color: #a9dfd8, $alpha: 0.12) !important;
    &.active-button {
      color: #1c1c1c;
      background: #a9dfd8 !important;
    }
  }
  .dialog-body {
    display: flex;
    height: calc(80vh - 37px - 48px - 40px);
  }

  .plan-select {
    width: 50%;
    .search-input {
      background-color: #1d1d1d;
      overflow: hidden;
      border-radius: 12px !important;
      .svg-icon {
        position: relative;
        top: 2px;
        width: 28px !important;
        height: 28px !important;
      }
    }
  }
  .vxe-table-container {
    height: calc(100% - 40px);
  }

  .template-select {
    width: 45%;
    height: 100%;
    margin-left: 5%;
    overflow: scroll;

    .el-form-item {
      margin-bottom: 4px !important;
    }
  }

  .selected-telemetry-plan {
    background: #f4bebe !important;
  }
}
</style>
