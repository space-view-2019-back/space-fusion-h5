<template>
  <Dialog
    title="部署参数配置"
    v-model:visible="dialogVisible"
    width="90%"
    :before-close="handleClose"
    destroy-on-close
    class="deployment-params-dialog"
  >
    <div class="deployment-params-config">
      <!-- 标题栏 -->
      <div class="title-bar">
        <Input
          v-model="searchKeyword"
          class="w-[240px]!"
          placeholder="请输入卫星名称"
          clearable
        />
        <Button
          type="primary"
          @click="handleAddData"
          v-auth="['新增或修改卫星相对参数', route]"
        >
          新 增
        </Button>
      </div>

      <!-- 表格容器 -->
      <div class="table-wrapper" ref="tableContainer">
        <vxe-table
          ref="tableRef"
          :data="tableData"
          :row-config="{ isHover: true, useKey: true, keyField: 'id' }"
          :scroll-y="{ enabled: true, gt: 20 }"
          align="center"
          border="inner"
          :loading="tableLoading"
          :height="height"
        >
          <vxe-column type="seq" title="序号" fixed="left" width="70" />
          <vxe-column
            field="satelliteName"
            fixed="left"
            title="卫星名称"
            min-width="120"
          />
          <vxe-column
            field="sateCode"
            fixed="left"
            title="用户卫星标识"
            min-width="120"
          />
          <vxe-column
            field="insAddr"
            fixed="left"
            title="用户指令地址"
            min-width="120"
          />
          <vxe-column
            field="firstControlMinOrbit"
            title="轨控自主规划首控最小圈号"
            min-width="200"
          />
          <vxe-column
            field="autoOrbitControlDuration"
            title="自主轨控规划时长(天)"
            min-width="160"
          />
          <vxe-column
            field="emergencyReportCycle"
            title="应急报送星历延时（天）"
            min-width="160"
          />
          <vxe-column
            field="forecastDataDay"
            title="应急材料报送周期（天）"
            min-width="160"
          />
          <vxe-column
            field="semiMajorAxisOffset"
            title="升轨目标轨道半长轴偏置量(m)"
            min-width="200"
          />
          <vxe-column
            field="controlCycle"
            title="单批次升轨控制周期(s)"
            min-width="180"
          />
          <vxe-column
            field="planedOrbitRise"
            title="单批次升轨控制周期内计划升轨量(m)"
            min-width="240"
          />
          <vxe-column
            field="phaseOffset"
            title="升轨目标相位偏置量(°)"
            min-width="160"
          />
          <vxe-column
            field="phaseThresholdUpper"
            title="升轨目标相位精控阈值上限(°)"
            min-width="200"
          />
          <vxe-column
            field="phaseThresholdLower"
            title="升轨目标相位精控阈值下限(°)"
            min-width="200"
          />
          <vxe-column
            field="raanDeviation"
            title="相对升交点经度允许偏差(°)"
            min-width="190"
          />
          <vxe-column
            field="useRaanRule"
            title="相对升交点赤经约束是否启用"
            min-width="150"
          >
            <template #default="{ row }">
              <Tag :type="row.useRaanRule ? 'success' : 'info'">
                {{ row.useRaanRule ? '是' : '否' }}
              </Tag>
            </template>
          </vxe-column>
          <vxe-column field="deployStage" title="部署阶段" min-width="100">
            <template #default="{ row }">
              <Tag :type="getDeployStageTagType(row.deployStage)">
                {{
                  row.deployStage === DeployStageEnum.ASCENT
                    ? '升轨'
                    : '相位精控'
                }}
              </Tag>
            </template>
          </vxe-column>
          <vxe-column title="操作" width="150" fixed="right">
            <template #default="{ row }">
              <Button
                type="primary"
                v-auth="['新增或修改卫星相对参数', route]"
                link
                size="small"
                @click="handleEdit(row)"
              >
                编辑
              </Button>
              <Button
                type="danger"
                link
                v-auth="['删除卫星相对参数', route]"
                size="small"
                @click="handleDelete(row)"
              >
                删除
              </Button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <span class="dialog-footer">
        <Button @click="handleClose">关 闭</Button>
      </span>
    </template>
  </Dialog>

  <!-- 新增/编辑数据对话框 -->
  <el-dialog
    v-model="addDialogVisible"
    :title="isEdit ? '编辑部署参数' : '新增部署参数'"
    width="680px"
    :before-close="handleAddDialogClose"
    destroy-on-close
  >
    <el-form
      ref="formRef"
      :model="addForm"
      :rules="formRules"
      label-width="260px"
      label-position="right"
      size="default"
      class="px-[32px]"
    >
      <el-form-item label="卫星选择" prop="satelliteId">
        <SelectV2
          v-model="addForm.satelliteId"
          :options="satelliteOptions"
          clearable
          filterable
          placeholder="请选择卫星"
          class="w-full"
        />
      </el-form-item>
      <el-form-item label=" 用户卫星标识" prop="sateCode">
        <Input
          v-model="addForm.sateCode"
          placeholder="请输入用户卫星标识"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="用户指令地址" prop="insAddr">
        <Input
          v-model="addForm.insAddr"
          placeholder="请输入用户指令地址"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item
        label="轨控自主规划首控最小圈号"
        prop="firstControlMinOrbit"
      >
        <InputNumber
          v-model="addForm.firstControlMinOrbit"
          :min="0"
          placeholder="请输入最小圈号"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item
        label="自主轨控规划时长(天)"
        prop="autoOrbitControlDuration"
      >
        <InputNumber
          v-model="addForm.autoOrbitControlDuration"
          :min="0"
          placeholder="请输入规划时长"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="应急报送星历延时（天）" prop="emergencyReportCycle">
        <InputNumber
          v-model="addForm.emergencyReportCycle"
          :min="0"
          placeholder="请输入应急报送星历延时（天）"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="应急材料报送周期（天）" prop="forecastDataDay">
        <InputNumber
          v-model="addForm.forecastDataDay"
          :min="0"
          placeholder="请输入应急材料报送周期（天）"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item
        label="升轨目标轨道半长轴偏置量(m)"
        prop="semiMajorAxisOffset"
      >
        <InputNumber
          v-model="addForm.semiMajorAxisOffset"
          :precision="1"
          placeholder="请输入"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="单批次升轨控制周期(s)" prop="controlCycle">
        <InputNumber
          v-model="addForm.controlCycle"
          :precision="2"
          :min="0"
          placeholder="请输入"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item
        label="单批次升轨控制周期内计划升轨量(m)"
        prop="planedOrbitRise"
      >
        <InputNumber
          v-model="addForm.planedOrbitRise"
          :precision="1"
          :min="0"
          placeholder="请输入"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="升轨目标相位偏置量(°)" prop="phaseOffset">
        <InputNumber
          v-model="addForm.phaseOffset"
          :precision="1"
          placeholder="请输入"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item
        label="升轨目标相位精控阈值上限(°)"
        prop="phaseThresholdUpper"
      >
        <InputNumber
          v-model="addForm.phaseThresholdUpper"
          :precision="1"
          placeholder="请输入"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item
        label="升轨目标相位精控阈值下限(°)"
        prop="phaseThresholdLower"
      >
        <InputNumber
          v-model="addForm.phaseThresholdLower"
          :precision="1"
          placeholder="请输入"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="相对升交点经度允许偏差(°)" prop="raanDeviation">
        <InputNumber
          v-model="addForm.raanDeviation"
          :precision="1"
          :min="0"
          placeholder="请输入"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="相对升交点赤经约束是否启用" prop="useRaanRule">
        <Switch
          v-model="addForm.useRaanRule"
          active-text="是"
          inactive-text="否"
        />
      </el-form-item>
      <el-form-item label="部署阶段" prop="deployStage">
        <el-select v-model="addForm.deployStage" placeholder="请选择部署阶段">
          <el-option label="升轨" :value="DeployStageEnum.ASCENT" />
          <el-option
            label="相位精控"
            :value="DeployStageEnum.PHASE_PRECISION"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <Button @click="handleAddDialogClose">取 消</Button>
        <Button
          type="primary"
          :loading="submitLoading"
          @click="handleAddConfirm"
        >
          确 定
        </Button>
      </span>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { useAppStore } from '@common/store'
import { useElementSize } from '@vueuse/core'

import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

import {
  Button,
  Dialog,
  Input,
  InputNumber,
  SelectV2,
  Switch,
  Tag,
} from '@monorepo/ui'

import type { SaveSatelliteFormationParamDTO } from '@/api/generated/sat-space-dynamics'
import { SaveSatelliteFormationParamDTOTypeEnum } from '@/api/generated/sat-space-dynamics'
import eventbus from '@/utils/eventbus'
import { satelliteFormationParamApi } from '@/utils/generatedRequest'

// 获取 orbitControlStore
const app = useAppStore()
const route = useRoute()

// 卫星选项列表
interface SatelliteOption {
  label: string
  value: string
}
const satelliteOptions = ref<SatelliteOption[]>([])

const tableContainer = ref<HTMLElement>()
const { height } = useElementSize(tableContainer)

// 获取卫星列表
const fetchSatelliteList = async () => {
  try {
    const response: any =
      await satelliteFormationParamApi.satelliteFormationParamControllerSatelliteList(
        {}
      )
    if (response.data.status && response.data.info) {
      satelliteOptions.value = response.data.info.map((e: any) => ({
        label: e.cnName!,
        value: e.id!,
      }))
    }
  } catch (error) {
    console.error('获取卫星列表失败:', error)
  }
}

// 表格数据类型
interface DeploymentParams {
  id: string
  satelliteId: string // 卫星ID
  satelliteName: string // 卫星名称
  insAddr?: string
  sateCode?: string
  firstControlMinOrbit?: number // 轨控自主规划首控最小圈号
  autoOrbitControlDuration?: number // 自主轨控规划时长(天)
  emergencyReportCycle?: number // 应急报送星历延时（天）
  forecastDataDay?: number
  semiMajorAxisOffset?: number // 升轨目标轨道半长轴偏置量(m)
  controlCycle?: number // 单批次升轨控制周期(s)
  planedOrbitRise?: number // 单批次升轨控制周期内计划升轨量(m)
  phaseOffset?: number // 升轨目标相位偏置量(°)
  phaseThresholdUpper?: number // 升轨目标相位精控阈值上限(°)
  phaseThresholdLower?: number // 升轨目标相位精控阈值下限(°)
  raanDeviation?: number // 相对升交点经度允许偏差(°)
  useRaanRule?: boolean // 是否启用
  deployStage?: DeployStageEnum // 部署阶段
  valueJson?: string // 原始 JSON 数据
}

enum DeployStageEnum {
  ASCENT,
  PHASE_PRECISION,
}

const dialogVisible = ref(false)
const tableLoading = ref(false)
const searchKeyword = ref('')

// 原始数据
const sourceData = ref<DeploymentParams[]>([])

// 部署阶段标签类型
const getDeployStageTagType = (stage: DeployStageEnum): any => {
  return stage === DeployStageEnum.ASCENT ? 'primary' : 'success'
}

// 过滤后的表格数据
const tableData = computed(() => {
  if (!searchKeyword.value.trim()) {
    return sourceData.value
  }
  return sourceData.value.filter((item) =>
    item.satelliteName
      .toLowerCase()
      .includes(searchKeyword.value.trim().toLowerCase())
  )
})

// 打开对话框
const openDialog = async () => {
  dialogVisible.value = true
  fetchSatelliteList()
  fetchTableData()
}

// 关闭对话框
const handleClose = () => {
  dialogVisible.value = false
}

// 获取表格数据
const fetchTableData = async () => {
  tableLoading.value = true
  try {
    const res =
      await satelliteFormationParamApi.satelliteFormationParamControllerList({
        type: SaveSatelliteFormationParamDTOTypeEnum.FORMATION_BASIC_PARAM,
      })
    if (res.data?.status && res.data.info) {
      sourceData.value = res.data.info.map((item: any) => {
        // 使用 jsonData 对象（后端已解析）
        const jsonData = item.jsonData || {}
        return {
          id: item.id,
          satelliteId: item.satelliteId,
          satelliteName:
            app.satelliteIdNameMap[item.satelliteId]?.cnName ||
            item.satelliteId,
          insAddr: jsonData.insAddr,
          sateCode: jsonData.sateCode,
          firstControlMinOrbit: jsonData.minRevFirstAuto,
          autoOrbitControlDuration: jsonData.autoPlanDur,
          emergencyReportCycle: jsonData.emgRptCyc,
          forecastDataDay: jsonData.forecastDataDay,
          semiMajorAxisOffset: jsonData.tgtSmaBiasM,
          controlCycle: jsonData.batRaiseCycD,
          planedOrbitRise: jsonData.batPlanRaiseM,
          phaseOffset: jsonData.raiseTgtPhBiasDeg,
          phaseThresholdUpper: jsonData.raiseTgtPhFineHiDeg,
          phaseThresholdLower: jsonData.raiseTgtPhFineLoDeg,
          raanDeviation: jsonData.relRaanTolDeg,
          useRaanRule: Boolean(jsonData.useRaanRule),
          deployStage: jsonData.depStage,
          valueJson: item.valueJson,
        }
      })
    }
  } catch (error) {
    console.error('获取数据失败:', error)
    ElMessage.error('获取数据失败')
  } finally {
    tableLoading.value = false
  }
}

// 保存操作
const handleSave = () => {
  console.log('保存部署参数配置:', sourceData.value)
  handleClose()
}

// ========== 新增/编辑功能 ==========
const addDialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const editingId = ref('')
const submitLoading = ref(false)

// 表单数据
const addForm = reactive({
  satelliteId: '' as string | undefined,
  insAddr: undefined as string | undefined,
  sateCode: undefined as string | undefined,
  firstControlMinOrbit: undefined as number | undefined,
  autoOrbitControlDuration: undefined as number | undefined,
  emergencyReportCycle: undefined as number | undefined,
  forecastDataDay: undefined as number | undefined,
  semiMajorAxisOffset: undefined as number | undefined,
  controlCycle: undefined as number | undefined,
  planedOrbitRise: undefined as number | undefined,
  phaseOffset: undefined as number | undefined,
  phaseThresholdUpper: undefined as number | undefined,
  phaseThresholdLower: undefined as number | undefined,
  raanDeviation: undefined as number | undefined,
  useRaanRule: false,
  deployStage: DeployStageEnum,
})

// 表单验证规则
const formRules: FormRules = {
  satelliteId: [
    { required: true, message: '请选择卫星', trigger: ['blur', 'change'] },
  ],
  insAddr: [
    {
      required: true,
      message: '请输入用户卫星标识',
      trigger: ['blur', 'change'],
    },
  ],
  sateCode: [
    {
      required: true,
      message: '请输入用户卫星标识',
      trigger: ['blur', 'change'],
    },
  ],
  firstControlMinOrbit: [
    {
      required: true,
      message: '请输入首控最小圈号',
      trigger: ['blur', 'change'],
    },
  ],
  autoOrbitControlDuration: [
    { required: true, message: '请输入规划时长', trigger: ['blur', 'change'] },
  ],
  emergencyReportCycle: [
    { required: true, message: '请输入报送周期', trigger: ['blur', 'change'] },
  ],
  forecastDataDay: [
    { required: true, message: '请输入报送周期', trigger: ['blur', 'change'] },
  ],
  semiMajorAxisOffset: [
    {
      required: true,
      message: '请输入升轨目标轨道半长轴偏置量',
      trigger: ['blur', 'change'],
    },
  ],
  controlCycle: [
    {
      required: true,
      message: '请输入单批次升轨控制周期',
      trigger: ['blur', 'change'],
    },
  ],
  planedOrbitRise: [
    {
      required: true,
      message: '请输入计划升轨量',
      trigger: ['blur', 'change'],
    },
  ],
  phaseOffset: [
    {
      required: true,
      message: '请输入升轨目标相位偏置量',
      trigger: ['blur', 'change'],
    },
  ],
  phaseThresholdUpper: [
    {
      required: true,
      message: '请输入相位精控阈值上限',
      trigger: ['blur', 'change'],
    },
  ],
  phaseThresholdLower: [
    {
      required: true,
      message: '请输入相位精控阈值下限',
      trigger: ['blur', 'change'],
    },
  ],
  raanDeviation: [
    {
      required: true,
      message: '请输入相对升交点经度允许偏差',
      trigger: ['blur', 'change'],
    },
  ],
  useRaanRule: [
    {
      required: true,
      message: '请选择是否启用',
      trigger: ['blur', 'change'],
    },
  ],
  deployStage: [
    { required: true, message: '请选择部署阶段', trigger: 'change' },
  ],
}

// 构建 valueJson 字符串
const buildValueJson = (form: typeof addForm): string => {
  const valueJson = {
    insAddr: form.insAddr,
    sateCode: form.sateCode,
    minRevFirstAuto: form.firstControlMinOrbit,
    autoPlanDur: form.autoOrbitControlDuration,
    emgRptCyc: form.emergencyReportCycle,
    forecastDataDay: form.forecastDataDay,
    tgtSmaBiasM: form.semiMajorAxisOffset,
    batRaiseCycD: form.controlCycle,
    batPlanRaiseM: form.planedOrbitRise,
    raiseTgtPhBiasDeg: form.phaseOffset,
    raiseTgtPhFineHiDeg: form.phaseThresholdUpper,
    raiseTgtPhFineLoDeg: form.phaseThresholdLower,
    relRaanTolDeg: form.raanDeviation,
    useRaanRule: form.useRaanRule,
    depStage: form.deployStage,
  }
  return JSON.stringify(valueJson)
}

// 重置表单
const resetForm = () => {
  Object.assign(addForm, {
    satelliteId: '',
    insAddr: undefined,
    sateCode: undefined,
    firstControlMinOrbit: undefined,
    autoOrbitControlDuration: undefined,
    emergencyReportCycle: undefined,
    forecastDataDay: undefined,
    semiMajorAxisOffset: undefined,
    controlCycle: undefined,
    planedOrbitRise: undefined,
    phaseOffset: undefined,
    phaseThresholdUpper: undefined,
    phaseThresholdLower: undefined,
    raanDeviation: undefined,
    useRaanRule: false,
    deployStage: undefined,
  })
  editingId.value = ''
  isEdit.value = false
}

// 打开新增对话框
const handleAddData = () => {
  resetForm()
  addDialogVisible.value = true
}

// 打开编辑对话框
const handleEdit = (row: DeploymentParams) => {
  isEdit.value = true
  editingId.value = row.id
  Object.assign(addForm, {
    satelliteId: row.satelliteId,
    insAddr: row.insAddr,
    sateCode: row.sateCode,
    firstControlMinOrbit: row.firstControlMinOrbit,
    autoOrbitControlDuration: row.autoOrbitControlDuration,
    emergencyReportCycle: row.emergencyReportCycle,
    forecastDataDay: row.forecastDataDay,
    semiMajorAxisOffset: row.semiMajorAxisOffset,
    controlCycle: row.controlCycle,
    planedOrbitRise: row.planedOrbitRise,
    phaseOffset: row.phaseOffset,
    phaseThresholdUpper: row.phaseThresholdUpper,
    phaseThresholdLower: row.phaseThresholdLower,
    raanDeviation: row.raanDeviation,
    useRaanRule: row.useRaanRule ?? false,
    deployStage: row.deployStage,
  })
  addDialogVisible.value = true
}

// 关闭新增/编辑对话框
const handleAddDialogClose = () => {
  addDialogVisible.value = false
  formRef.value?.resetFields()
  resetForm()
}

// 确认新增/编辑
const handleAddConfirm = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    const params: Omit<SaveSatelliteFormationParamDTO, 'refSatelliteId'> | any =
      {
        id: isEdit.value ? editingId.value : undefined,
        satelliteId: addForm.satelliteId!,
        valueJson: buildValueJson(addForm),
        type: SaveSatelliteFormationParamDTOTypeEnum.FORMATION_BASIC_PARAM,
      }

    const res =
      await satelliteFormationParamApi.satelliteFormationParamControllerSaveOrUpdate(
        params
      )
    if (res.data?.status) {
      ElMessage.success(isEdit.value ? '编辑成功' : '新增成功')
      handleAddDialogClose()
      // 刷新列表
      fetchTableData()
      // 通知 SatelliteParamsTab 刷新数据
      eventbus.$emit('refreshFormationParams')
    }
  } catch (error) {
    console.error('保存失败:', error)
  } finally {
    submitLoading.value = false
  }
}

// 删除操作
const handleDelete = (row: DeploymentParams) => {
  ElMessageBox.confirm(
    `确定删除卫星 "${row.satelliteName}" 的配置吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(async () => {
      try {
        const res =
          await satelliteFormationParamApi.satelliteFormationParamControllerRemove(
            row.id
          )
        if (res.status) {
          ElMessage.success('删除成功')
          fetchTableData()
          // 通知 SatelliteParamsTab 刷新数据
          eventbus.$emit('refreshFormationParams')
        }
      } catch (error) {
        console.error('删除失败:', error)
        ElMessage.error('删除失败')
      }
    })
    .catch(() => {
      // 取消删除
    })
}

// 监听打开事件
onMounted(() => {
  eventbus.$on('openDeploymentParamsDialog', openDialog)
})

// 组件卸载时取消订阅
onBeforeUnmount(() => {
  eventbus.$off('openDeploymentParamsDialog')
})
</script>

<style lang="scss" scoped>
.deployment-params-dialog {
  :deep(.el-dialog__body) {
    height: calc(70vh - 120px);
  }

  .deployment-params-config {
    display: flex;
    flex-direction: column;
    padding: 20px;
    height: 100%;

    .title-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;
    }

    .table-wrapper {
      flex: 1;
      min-height: 0;
    }
  }
}
</style>
