<template>
  <Dialog
    title="手动规划"
    v-model:visible="visible"
    width="1600px"
    :before-close="handleClose"
    destroy-on-close
    class="plan-dialog"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="180px"
      label-position="right"
    >
      <el-form-item label="使用虚拟GNSS数据">
        <Switch v-model="isUseGNSS" />
      </el-form-item>

      <!-- 基准卫星 -->
      <el-row :gutter="0">
        <el-col :span="isUseGNSS ? 24 : 12">
          <el-form-item label="基准卫星" prop="basicSatelliteId">
            <SelectV2
              v-model="formData.basicSatelliteId"
              :options="basicSatelliteOptions"
              clearable
              filterable
              placeholder="请选择基准卫星"
              class="flex-1"
              :disabled="isUseGNSS && basicOrbitFileList.length > 0"
            />
            <el-upload
              v-if="isUseGNSS"
              :show-file-list="true"
              v-model:file-list="basicOrbitFileList"
              :auto-upload="false"
              class="ml-4 w-[280px]"
              action=""
              size="small"
              :multiple="false"
              :limit="1"
              :on-change="handleBasicFileChange"
              :on-remove="handleBasicFileRemove"
              :disabled="!formData.basicSatelliteId || basicFileUploading"
              v-loading="basicFileUploading"
            >
              <Button
                type="primary"
                link
                :disabled="!formData.basicSatelliteId || basicFileUploading"
              >
                {{ basicFileUploading ? '解析中...' : '上传excel' }}
              </Button>
            </el-upload>
          </el-form-item>
        </el-col>
        <el-col :span="12" v-if="!isUseGNSS">
          <el-form-item label="时间范围" prop="basicDatetimerange">
            <DatePicker
              v-model="basicDatetimerangeDraft"
              type="datetimerange"
              :default-time="defaultTimeRange"
              :shortcuts="timeRangeShortcuts"
              placeholder="请选择时间范围"
              value-format="YYYY-MM-DD HH:mm:ss"
              format="YYYY-MM-DD HH:mm:ss"
              :disabled-date="disabledDate"
              @change="handleBasicRangeChange"
              class="w-full!"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <div>
        <span class="ml-[180px] inline-block w-[148px] text-(--primary-color)!">
          轨道平根数（TOD）：
        </span>
        <span class="text-(--primary-color)!">
          {{ formatOrbitalElements(basicSatellite) }}
        </span>
      </div>
      <div class="mb-4">
        <span class="ml-[180px] inline-block w-[148px] text-(--success-color)!">
          轨道平根数（J2000）：
        </span>
        <span class="text-(--success-color)!">
          {{ formatOrbitalElements(basicSatellite?.orbitalElements) }}
        </span>
      </div>

      <!-- 参数加载状态 -->
      <div v-if="paramLoading" class="flex items-center justify-center py-4">
        <el-icon class="is-loading mr-2"><Loading /></el-icon>
        <span class="text-gray-500">正在获取参数配置...</span>
      </div>

      <!-- 本星 + 时间范围 -->
      <el-row :gutter="0">
        <el-col :span="isUseGNSS ? 24 : 12">
          <el-form-item label="本星" prop="localSatelliteId">
            <SelectV2
              v-model="formData.localSatelliteId"
              :options="localSatelliteOptions"
              clearable
              filterable
              placeholder="请选择本星"
              class="flex-1"
              :disabled="isUseGNSS && localOrbitFileList.length > 0"
            />
            <el-upload
              v-if="isUseGNSS"
              :show-file-list="true"
              v-model:file-list="localOrbitFileList"
              :auto-upload="false"
              class="ml-4 w-[280px]"
              action=""
              :multiple="false"
              :limit="1"
              size="small"
              :on-change="handleLocalFileChange"
              :on-remove="handleLocalFileRemove"
              :disabled="!formData.localSatelliteId || localFileUploading"
              v-loading="localFileUploading"
            >
              <Button
                type="primary"
                link
                :disabled="!formData.localSatelliteId || localFileUploading"
              >
                {{ localFileUploading ? '解析中...' : '上传excel' }}
              </Button>
            </el-upload>
          </el-form-item>
        </el-col>
        <el-col :span="12" v-if="!isUseGNSS">
          <el-form-item label="时间范围" prop="datetimerange">
            <DatePicker
              v-model="datetimerangeDraft"
              type="datetimerange"
              placeholder="请选择时间范围"
              value-format="YYYY-MM-DD HH:mm:ss"
              :default-time="defaultTimeRange"
              :shortcuts="timeRangeShortcuts"
              format="YYYY-MM-DD HH:mm:ss"
              :disabled-date="disabledDate"
              @change="handleLocalRangeChange"
              class="w-full!"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <div>
        <span class="ml-[180px] inline-block w-[148px] text-(--primary-color)!">
          轨道平根数（TOD）：
        </span>
        <span class="text-(--primary-color)!">
          {{ formatOrbitalElements(localSatellite) }}
        </span>
      </div>
      <div>
        <span class="ml-[180px] inline-block w-[148px] text-(--success-color)!">
          轨道平根数（J2000）：
        </span>
        <span class="text-(--success-color)!">
          {{ formatOrbitalElements(localSatellite?.orbitalElements) }}
        </span>
      </div>

      <!-- 相对轨位参数 -->
      <el-divider content-position="left">标称相对基准星轨位参数</el-divider>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="相对升交点赤经(°)" prop="deltaRAANRef">
            <InputNumber
              v-model="formData.deltaRAANRef"
              :precision="4"
              :disabled="isFutureNavDisabled"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="相对纬度幅角(°)" prop="deltaArgOfLatRef">
            <InputNumber
              v-model="formData.deltaArgOfLatRef"
              :precision="4"
              :disabled="isFutureNavDisabled"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 规划配置 -->
      <el-divider content-position="left">规划配置</el-divider>
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item
            label="首控最小圈号"
            prop="localControlConfig.minRevFirstAuto"
          >
            <InputNumber
              v-model="formData.localControlConfig.minRevFirstAuto"
              :min="0"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item
            label="自主轨控规划时长(天)"
            prop="localControlConfig.autoPlanDur"
          >
            <InputNumber
              v-model="formData.localControlConfig.autoPlanDur"
              :min="0"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item
            label="应急报送星历延时（天）"
            prop="localControlConfig.emgRptCyc"
          >
            <InputNumber
              v-model="formData.localControlConfig.emgRptCyc"
              :min="0"
              :disabled="isFutureNavDisabled"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item
            label="应急材料报送周期（天）"
            prop="localControlConfig.forecastDataDay"
          >
            <InputNumber
              v-model="formData.localControlConfig.forecastDataDay"
              :min="0"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item
            label="升轨目标半长轴偏置量(m)"
            prop="localControlConfig.tgtSmaBiasM"
          >
            <InputNumber
              v-model="formData.localControlConfig.tgtSmaBiasM"
              :precision="1"
              :disabled="isFutureNavDisabled"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item
            label="单批次升轨控制周期(s)"
            prop="localControlConfig.batRaiseCycD"
          >
            <InputNumber
              v-model="formData.localControlConfig.batRaiseCycD"
              :precision="2"
              :min="0"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item
            label="计划升轨量(m)"
            prop="localControlConfig.batPlanRaiseM"
          >
            <InputNumber
              v-model="formData.localControlConfig.batPlanRaiseM"
              :precision="1"
              :min="0"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item
            label="升轨目标相位偏置量(°)"
            prop="localControlConfig.raiseTgtPhBiasDeg"
          >
            <InputNumber
              v-model="formData.localControlConfig.raiseTgtPhBiasDeg"
              :precision="1"
              :disabled="isFutureNavDisabled"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item
            label="相位精控阈值上限(°)"
            prop="localControlConfig.raiseTgtPhFineHiDeg"
          >
            <InputNumber
              v-model="formData.localControlConfig.raiseTgtPhFineHiDeg"
              :precision="1"
              :disabled="isFutureNavDisabled"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item
            label="相位精控阈值下限(°)"
            prop="localControlConfig.raiseTgtPhFineLoDeg"
          >
            <InputNumber
              v-model="formData.localControlConfig.raiseTgtPhFineLoDeg"
              :precision="1"
              :disabled="isFutureNavDisabled"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item
            label="升交点经度允许偏差(°)"
            prop="localControlConfig.relRaanTolDeg"
          >
            <InputNumber
              v-model="formData.localControlConfig.relRaanTolDeg"
              :precision="1"
              :min="0"
              :disabled="isFutureNavDisabled"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item
            label="相对升交点赤经约束启用"
            prop="localControlConfig.useRaanRule"
          >
            <Switch
              v-model="formData.localControlConfig.useRaanRule"
              active-text="是"
              :disabled="isFutureNavDisabled"
              inactive-text="否"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item label="部署阶段" prop="localControlConfig.depStage">
            <el-select
              size="default"
              v-model="formData.localControlConfig.depStage"
              :disabled="isFutureNavDisabled"
              placeholder="请选择"
            >
              <el-option label="升轨" value="0" />
              <el-option label="相位精控" value="1" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 轨控配置 -->
      <el-divider content-position="left">轨控配置</el-divider>
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item label="推力(mN)" prop="orbitControlConfig.thrust">
            <InputNumber
              v-model="formData.orbitControlConfig.thrust"
              :precision="1"
              :min="0"
              :disabled="isFutureNavDisabled"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item
            label="比冲(s)"
            prop="orbitControlConfig.specificImpulse"
          >
            <InputNumber
              v-model="formData.orbitControlConfig.specificImpulse"
              :precision="1"
              :min="0"
              :disabled="isFutureNavDisabled"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item
            label="单次点火最大时长(s)"
            prop="orbitControlConfig.maxIgnTime"
          >
            <InputNumber
              v-model="formData.orbitControlConfig.maxIgnTime"
              :min="0"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item
            label="单次点火最小时长(s)"
            prop="orbitControlConfig.minIgnTime"
          >
            <InputNumber
              v-model="formData.orbitControlConfig.minIgnTime"
              :min="0"
              :disabled="isFutureNavDisabled"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item
            label="连续轨控最多圈数"
            prop="orbitControlConfig.maxTkOrbits"
          >
            <InputNumber
              v-model="formData.orbitControlConfig.maxTkOrbits"
              :min="0"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item
            label="电推启动延时(s)"
            prop="orbitControlConfig.epStartDelay"
          >
            <InputNumber
              v-model="formData.orbitControlConfig.epStartDelay"
              :min="0"
              :disabled="isFutureNavDisabled"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item
            label="地影区许用时长(s)"
            prop="orbitControlConfig.eclipseAllowTime"
          >
            <InputNumber
              v-model="formData.orbitControlConfig.eclipseAllowTime"
              :min="0"
              :disabled="isFutureNavDisabled"
              placeholder="请输入"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <Button @click="handleClose">取 消</Button>
        <Button type="primary" :loading="submitLoading" @click="handleSubmit">
          确 定
        </Button>
      </span>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { Loading } from '@element-plus/icons-vue'
import request from '@satManager/utils/request'

import { computed, reactive, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules, UploadUserFile } from 'element-plus'

import {
  Button,
  DatePicker,
  Dialog,
  InputNumber,
  SelectV2,
  Switch,
} from '@monorepo/ui'

import type {
  BAlnesMeanOrbit,
  OrbitControlConfig,
  OrbitControlPlanConfig,
  SatelliteManualDeployDTO,
} from '@/api/generated/sat-space-dynamics'
import { SaveSatelliteFormationParamDTOTypeEnum } from '@/api/generated/sat-space-dynamics'
import { useUserStore } from '@/store'
import {
  AlnesOrbitCalcApi,
  satelliteFormationParamApi,
} from '@/utils/generatedRequest'

// ==================== Props & Emits ====================

interface Props {
  modelValue: boolean
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'success'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
const userStore = useUserStore()

// position 包含"未来导航"则禁止编辑指定字段
const isFutureNavDisabled = computed(
  () => userStore.userInfo?.position?.includes('未来导航') ?? false
)

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

// ==================== 默认配置常量 ====================

const DEFAULT_PLAN_CONFIG = {
  minRevFirstAuto: undefined,
  autoPlanDur: undefined,
  emgRptCyc: undefined,
  forecastDataDay: undefined,
  tgtSmaBiasM: undefined,
  batRaiseCycD: undefined,
  batPlanRaiseM: undefined,
  raiseTgtPhBiasDeg: undefined,
  raiseTgtPhFineHiDeg: undefined,
  raiseTgtPhFineLoDeg: undefined,
  relRaanTolDeg: undefined,
  useRaanRule: false,
  depStage: '0',
} as const

const defaultTimeRange = [
  new Date(2000, 0, 1, 0, 0, 0),
  new Date(2000, 0, 1, 23, 59, 59),
]

const DEFAULT_ORBIT_CONFIG = {
  thrust: undefined,
  specificImpulse: undefined,
  maxIgnTime: undefined,
  minIgnTime: undefined,
  maxTkOrbits: undefined,
  epStartDelay: undefined,
  eclipseAllowTime: undefined,
} as const

// ==================== 状态 & 表单 ====================

const formRef = ref<FormInstance>()
const submitLoading = ref(false)
const paramLoading = ref(false)
const isUseGNSS = ref(false)

// 轨道数据
const localSatellite = ref<BAlnesMeanOrbit>()
const basicSatellite = ref<BAlnesMeanOrbit>()

// 文件列表
const localOrbitFileList = ref<UploadUserFile[]>([])
const basicOrbitFileList = ref<UploadUserFile[]>([])

// 卫星选项
interface SatelliteOption {
  label: string
  value: string
  [key: string]: any
}
const satelliteOptions = ref<SatelliteOption[]>([])

const basicSatelliteOptions = computed(() => {
  if (formData.localSatelliteId) {
    return satelliteOptions.value.filter(
      (e) => e.value !== formData.localSatelliteId
    )
  }
  return satelliteOptions.value
})

const localSatelliteOptions = computed(() => {
  if (formData.basicSatelliteId) {
    return satelliteOptions.value.filter(
      (e) => e.value !== formData.basicSatelliteId
    )
  }
  return satelliteOptions.value
})

// 表单数据（内部统一用 number 类型绑定 InputNumber）
interface FormPlanConfig {
  minRevFirstAuto: number | undefined
  autoPlanDur: number | undefined
  emgRptCyc: number | undefined
  forecastDataDay: number | undefined
  tgtSmaBiasM: number | undefined
  batRaiseCycD: number | undefined
  batPlanRaiseM: number | undefined
  raiseTgtPhBiasDeg: number | undefined
  raiseTgtPhFineHiDeg: number | undefined
  raiseTgtPhFineLoDeg: number | undefined
  relRaanTolDeg: number | undefined
  useRaanRule: boolean
  depStage: string
}

interface FormOrbitConfig {
  thrust: number | undefined
  specificImpulse: number | undefined
  maxIgnTime: number | undefined
  minIgnTime: number | undefined
  maxTkOrbits: number | undefined
  epStartDelay: number | undefined
  eclipseAllowTime: number | undefined
}

// 表单数据
const formData = reactive<{
  basicSatelliteId: string
  localSatelliteId: string
  deltaRAANRef: number | undefined
  deltaArgOfLatRef: number | undefined
  startTime: string | undefined
  endTime: string | undefined
  datetimerange: string[]
  basicDatetimerange: string[]
  orbitCtlId: string | undefined
  localControlConfig: FormPlanConfig
  orbitControlConfig: FormOrbitConfig
}>({
  basicSatelliteId: '',
  localSatelliteId: '',
  deltaRAANRef: undefined,
  deltaArgOfLatRef: undefined,
  startTime: undefined,
  endTime: undefined,
  datetimerange: [],
  basicDatetimerange: [],
  orbitCtlId: undefined,
  localControlConfig: { ...DEFAULT_PLAN_CONFIG },
  orbitControlConfig: { ...DEFAULT_ORBIT_CONFIG },
})

const basicDatetimerangeDraft = ref<string[]>([])
const datetimerangeDraft = ref<string[]>([])

const formRules: FormRules = {
  basicSatelliteId: [
    { required: true, message: '请选择基准卫星', trigger: 'change' },
  ],
  localSatelliteId: [
    { required: true, message: '请选择本星', trigger: 'change' },
  ],
  deltaRAANRef: [
    { required: true, message: '请输入相对升交点赤经', trigger: 'blur' },
  ],
  deltaArgOfLatRef: [
    { required: true, message: '请输入相对纬度幅角', trigger: 'blur' },
  ],
}

// ==================== 工具函数 ====================

const disabledDate = (time: Date) => {
  return time.getTime() > Date.now()
}

const createRecentHoursRange = (hours: number): [Date, Date] => {
  const end = new Date()
  const start = new Date(end.getTime() - hours * 60 * 60 * 1000)
  return [start, end]
}

const timeRangeShortcuts = [
  {
    text: '3小时',
    value: () => createRecentHoursRange(3),
  },
  {
    text: '近6小时',
    value: () => createRecentHoursRange(6),
  },
  {
    text: '近12小时',
    value: () => createRecentHoursRange(12),
  },
  {
    text: '近1天',
    value: () => createRecentHoursRange(24),
  },
]

const formatOrbitalElements = (orbit: BAlnesMeanOrbit | undefined): string => {
  if (!orbit) return ''
  const { satelliteAt, createAt } = orbit
  const a = orbit.semiMajorAxis?.toFixed(4) ?? '-'
  const e = orbit.eccentricity?.toFixed(6) ?? '-'
  const i = orbit.inclination?.toFixed(4) ?? '-'
  const omega = orbit.rightAscensionOfAscendingNode?.toFixed(4) ?? '-'
  const w = orbit.argumentOfPerigee?.toFixed(4) ?? '-'
  const m = orbit.meanAnomaly?.toFixed(4) ?? '-'
  let str = `a=${a}km, e=${e}, i=${i}°, Ω=${omega}°, ω=${w}°, M=${m}°`
  if (satelliteAt) str += `, 轨道历元（BJT）=${satelliteAt}`
  if (createAt) str += `, 更新时间=${createAt}`
  return str
}

// ==================== API 调用 ====================

const fetchSatelliteList = async () => {
  try {
    const response: any =
      await satelliteFormationParamApi.satelliteFormationParamControllerSatelliteList(
        {}
      )
    if (response.data.status && response.data.info) {
      satelliteOptions.value = response.data.info.map((e: any) => ({
        ...e,
        label: e.cnName!,
        value: e.id!,
      }))
    }
  } catch (error) {
    console.error('获取卫星列表失败:', error)
  }
}

const getLastMeanOrbit = async (satelliteId: string) => {
  if (!satelliteId) return
  const res =
    await satelliteFormationParamApi.satelliteFormationParamControllerLastMeanOrbit(
      { satelliteId }
    )
  if (res.data.status) return res.data.info
}

// 获取规划配置（只依赖本星）
const fetchBasicParams = async () => {
  if (!formData.localSatelliteId) {
    formData.localControlConfig = { ...DEFAULT_PLAN_CONFIG }
    return
  }

  // 根据formData.localSatelliteId在satelliteOptions.value中去寻找对应的item,获取轨控配置orbitControlConfig
  const findSatellite = satelliteOptions.value.find(
    (e) => e.id === formData.localSatelliteId
  )

  if (findSatellite?.orbitControlConfig) {
    const orbitConfig = findSatellite.orbitControlConfig
    formData.orbitControlConfig = {
      thrust: orbitConfig.thrust ?? undefined,
      specificImpulse: orbitConfig.specificImpulse ?? undefined,
      maxIgnTime: orbitConfig.maxIgnTime
        ? Number(orbitConfig.maxIgnTime)
        : undefined,
      minIgnTime: orbitConfig.minIgnTime
        ? Number(orbitConfig.minIgnTime)
        : undefined,
      maxTkOrbits: orbitConfig.maxTkOrbits ?? undefined,
      epStartDelay: orbitConfig.epStartDelay
        ? Number(orbitConfig.epStartDelay)
        : undefined,
      eclipseAllowTime: orbitConfig.eclipseAllowTime
        ? Number(orbitConfig.eclipseAllowTime)
        : undefined,
    }
  }

  paramLoading.value = true
  try {
    const res: any =
      await satelliteFormationParamApi.satelliteFormationParamControllerList({
        type: SaveSatelliteFormationParamDTOTypeEnum.FORMATION_BASIC_PARAM,
        satelliteId: formData.localSatelliteId,
      })

    if (res.data?.status && res.data.info?.length > 0) {
      const jsonData = res.data.info[0].jsonData || {}
      formData.localControlConfig = {
        minRevFirstAuto: jsonData.minRevFirstAuto ?? undefined,
        autoPlanDur: jsonData.autoPlanDur
          ? Number(jsonData.autoPlanDur)
          : undefined,
        emgRptCyc: jsonData.emgRptCyc ?? undefined,
        forecastDataDay: jsonData.forecastDataDay ?? undefined,
        tgtSmaBiasM: jsonData.tgtSmaBiasM ?? undefined,
        batRaiseCycD: jsonData.batRaiseCycD ?? undefined,
        batPlanRaiseM: jsonData.batPlanRaiseM ?? undefined,
        raiseTgtPhBiasDeg: jsonData.raiseTgtPhBiasDeg ?? undefined,
        raiseTgtPhFineHiDeg: jsonData.raiseTgtPhFineHiDeg ?? undefined,
        raiseTgtPhFineLoDeg: jsonData.raiseTgtPhFineLoDeg ?? undefined,
        relRaanTolDeg: jsonData.relRaanTolDeg ?? undefined,
        useRaanRule: Boolean(jsonData.useRaanRule),
        depStage: String(jsonData.depStage ?? 0) as any,
      }
    }
  } catch (error) {
    ElMessage.warning('获取规划配置失败，请手动填写')
  } finally {
    paramLoading.value = false
  }
}

// 获取相对参数（需要两个卫星都选中）
const fetchRelativeParams = async () => {
  if (!formData.localSatelliteId || !formData.basicSatelliteId) {
    formData.deltaRAANRef = undefined
    formData.deltaArgOfLatRef = undefined
    return
  }

  paramLoading.value = true
  try {
    const [raanRes, argOfLatRes]: any = await Promise.all([
      satelliteFormationParamApi.satelliteFormationParamControllerList({
        type: SaveSatelliteFormationParamDTOTypeEnum.RELATIVE_RAAN,
        satelliteId: formData.localSatelliteId,
        refSatelliteId: formData.basicSatelliteId,
      }),
      satelliteFormationParamApi.satelliteFormationParamControllerList({
        type: SaveSatelliteFormationParamDTOTypeEnum.RELATIVE_ARG_OF_LAT,
        satelliteId: formData.localSatelliteId,
        refSatelliteId: formData.basicSatelliteId,
      }),
    ])

    formData.deltaRAANRef =
      raanRes.data?.status && raanRes.data.info?.length > 0
        ? raanRes.data.info[0].value
        : undefined
    formData.deltaArgOfLatRef =
      argOfLatRes.data?.status && argOfLatRes.data.info?.length > 0
        ? argOfLatRes.data.info[0].value
        : undefined
  } catch (error) {
    ElMessage.warning('获取相对参数失败，请手动填写')
  } finally {
    paramLoading.value = false
  }
}

// 通过文件上传获取轨道数据
const uploadOrbitByFile = async (
  fileList: UploadUserFile[],
  satelliteId: string
): Promise<BAlnesMeanOrbit | undefined> => {
  if (!satelliteId || fileList.length === 0) return

  const form = new FormData()
  form.append('file', fileList[0].raw as File)
  const res: any = await request.postFile(
    `sat-space-dynamics/alnesOrbitCalc/calcMeanOrbitByFile?satelliteId=${satelliteId}`,
    form
  )
  return res.info
}

// 通过时间范围计算/获取最新轨道数据
const fetchOrbitByTime = async (
  satelliteId: string,
  timeRange: string[]
): Promise<BAlnesMeanOrbit | undefined> => {
  if (!satelliteId) return

  // 时间范围完整 → CalcMeanOrbit
  if (timeRange.length === 2) {
    const res = await AlnesOrbitCalcApi.alnesOrbitCalcControllerCalcMeanOrbit({
      satelliteId,
      startTime: timeRange[0],
      endTime: timeRange[1],
    })
    return res.data.status ? res.data.info : undefined
  }

  // 无时间范围 → LastMeanOrbit
  return getLastMeanOrbit(satelliteId)
}

// ==================== 文件上传处理 ====================

interface UseOrbitFileUploadOptions {
  /** 上传成功后更新的目标 ref */
  targetRef: ReturnType<typeof ref<BAlnesMeanOrbit>>
  /** 关联的卫星 ID getter */
  satelliteId: () => string
  /** 上传成功提示 */
  successMsg: string
}

function useOrbitFileUpload(options: UseOrbitFileUploadOptions) {
  let changeTimer: ReturnType<typeof setTimeout> | null = null
  const uploading = ref(false)

  const handleFileChange = (
    uploadFile: any,
    fileListRef: ReturnType<typeof ref<UploadUserFile[]>>
  ) => {
    clearTimeout(changeTimer!)
    changeTimer = setTimeout(async () => {
      uploading.value = true
      try {
        fileListRef.value = [uploadFile]
        const orbit = await uploadOrbitByFile(
          fileListRef.value,
          options.satelliteId()
        )
        if (orbit) {
          options.targetRef.value = orbit
          ElMessage.success(options.successMsg)
        }
      } finally {
        uploading.value = false
      }
    }, 100)
  }

  const handleFileRemove = (
    targetRef: ReturnType<typeof ref<BAlnesMeanOrbit>>
  ) => {
    targetRef.value = void 0
  }

  return { handleFileChange, handleFileRemove, uploading }
}

const {
  handleFileChange: handleBasicFileChange,
  handleFileRemove: handleBasicFileRemoveFn,
  uploading: basicFileUploading,
} = useOrbitFileUpload({
  targetRef: basicSatellite,
  satelliteId: () => formData.basicSatelliteId,
  successMsg: '基准星轨道平根数已更新',
})

const {
  handleFileChange: handleLocalFileChange,
  handleFileRemove: handleLocalFileRemoveFn,
  uploading: localFileUploading,
} = useOrbitFileUpload({
  targetRef: localSatellite,
  satelliteId: () => formData.localSatelliteId,
  successMsg: '本星轨道平根数已更新',
})

const handleBasicFileRemove = () => handleBasicFileRemoveFn(basicSatellite)
const handleLocalFileRemove = () => handleLocalFileRemoveFn(localSatellite)

// ==================== 表单操作 ====================

const handleBasicRangeChange = (
  value: string | number | Date | (string | number | Date)[] | null
) => {
  formData.basicDatetimerange = Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []
}

const handleLocalRangeChange = (
  value: string | number | Date | (string | number | Date)[] | null
) => {
  formData.datetimerange = Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []
}

const resetForm = () => {
  Object.assign(formData, {
    basicSatelliteId: '',
    localSatelliteId: '',
    deltaRAANRef: undefined,
    deltaArgOfLatRef: undefined,
    startTime: undefined,
    endTime: undefined,
    orbitCtlId: undefined,
    localControlConfig: { ...DEFAULT_PLAN_CONFIG },
    orbitControlConfig: { ...DEFAULT_ORBIT_CONFIG },
  })
  basicDatetimerangeDraft.value = []
  datetimerangeDraft.value = []
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    // 将表单中的 number 类型字段转为后端期望的 string
    const planConfig = {
      minRevFirstAuto: formData.localControlConfig.minRevFirstAuto,
      autoPlanDur: formData.localControlConfig.autoPlanDur
        ? String(formData.localControlConfig.autoPlanDur)
        : undefined,
      emgRptCyc: formData.localControlConfig.emgRptCyc,
      forecastDataDay: formData.localControlConfig.forecastDataDay,
      tgtSmaBiasM: formData.localControlConfig.tgtSmaBiasM,
      batRaiseCycD: formData.localControlConfig.batRaiseCycD,
      batPlanRaiseM: formData.localControlConfig.batPlanRaiseM,
      raiseTgtPhBiasDeg: formData.localControlConfig.raiseTgtPhBiasDeg,
      raiseTgtPhFineHiDeg: formData.localControlConfig.raiseTgtPhFineHiDeg,
      raiseTgtPhFineLoDeg: formData.localControlConfig.raiseTgtPhFineLoDeg,
      relRaanTolDeg: formData.localControlConfig.relRaanTolDeg,
      useRaanRule: formData.localControlConfig.useRaanRule,
      depStage: formData.localControlConfig.depStage,
    } as unknown as OrbitControlPlanConfig
    const orbitConfig = {
      thrust: formData.orbitControlConfig.thrust,
      specificImpulse: formData.orbitControlConfig.specificImpulse,
      maxIgnTime: formData.orbitControlConfig.maxIgnTime
        ? String(formData.orbitControlConfig.maxIgnTime)
        : undefined,
      minIgnTime: formData.orbitControlConfig.minIgnTime
        ? String(formData.orbitControlConfig.minIgnTime)
        : undefined,
      maxTkOrbits: formData.orbitControlConfig.maxTkOrbits,
      epStartDelay: formData.orbitControlConfig.epStartDelay
        ? String(formData.orbitControlConfig.epStartDelay)
        : undefined,
      eclipseAllowTime: formData.orbitControlConfig.eclipseAllowTime
        ? String(formData.orbitControlConfig.eclipseAllowTime)
        : undefined,
    } as OrbitControlConfig

    const params: SatelliteManualDeployDTO = {
      deltaRAANRef: formData.deltaRAANRef!,
      deltaArgOfLatRef: formData.deltaArgOfLatRef!,
      localControlConfig: planConfig,
      orbitControlConfig: orbitConfig,
      basicOrbit: basicSatellite.value!,
      localOrbit: localSatellite.value!,
    }

    const res =
      await AlnesOrbitCalcApi.alnesOrbitCalcControllerManualCalc(params)
    if (res.data?.status) {
      ElMessage.success('手动规划提交成功')
      emit('success')
      handleClose()
    } else {
      ElMessage.error(res.data?.msg || '手动规划提交失败')
    }
  } finally {
    submitLoading.value = false
  }
}

const handleClose = () => {
  visible.value = false
  formRef.value?.resetFields()
  localSatellite.value = void 0
  basicSatellite.value = void 0
  localOrbitFileList.value = []
  basicOrbitFileList.value = []
  isUseGNSS.value = false
  resetForm()
}

// ==================== Watch ====================

// 本星变化 → 规划配置
watch(() => formData.localSatelliteId, fetchBasicParams)

// 基准星变化 → 轨道数据（非GNSS模式）
let basicWatchTimer: ReturnType<typeof setTimeout> | null = null
watch(
  () => [
    ...basicOrbitFileList.value.map((f) => f.uid),
    formData.basicDatetimerange,
    formData.basicSatelliteId,
    isUseGNSS.value,
  ],
  () => {
    if (basicWatchTimer) clearTimeout(basicWatchTimer)
    basicWatchTimer = setTimeout(async () => {
      if (isUseGNSS.value && basicOrbitFileList.value.length > 0) return
      if (!formData.basicSatelliteId) return
      if (
        formData.basicDatetimerange &&
        formData.basicDatetimerange.length > 0
      ) {
        console.log(formData.basicDatetimerange)
        const orbit = await fetchOrbitByTime(
          formData.basicSatelliteId,
          formData.basicDatetimerange
        )
        if (orbit) {
          basicSatellite.value = orbit
          ElMessage.success('基准星轨道平根数已更新')
        }
      } else {
        basicSatellite.value = await getLastMeanOrbit(formData.basicSatelliteId)
        if (localSatellite.value) {
          ElMessage.success('基准星轨道平根数已更新')
        }
      }
    }, 150)
  },
  { deep: true }
)

// 本星 + 时间范围变化 → 轨道数据（非GNSS模式）
let localWatchTimer: ReturnType<typeof setTimeout> | null = null
watch(
  () => [
    ...localOrbitFileList.value.map((f) => f.uid),
    formData.datetimerange,
    formData.localSatelliteId,
    isUseGNSS.value,
  ],
  () => {
    if (localWatchTimer) clearTimeout(localWatchTimer)
    localWatchTimer = setTimeout(async () => {
      if (isUseGNSS.value && localOrbitFileList.value.length > 0) return
      if (!formData.localSatelliteId) return
      if (formData.datetimerange && formData.datetimerange.length > 0) {
        const orbit = await fetchOrbitByTime(
          formData.localSatelliteId,
          formData.datetimerange
        )
        if (orbit) {
          localSatellite.value = orbit
          ElMessage.success('本星轨道平根数已更新')
        }
      } else {
        localSatellite.value = await getLastMeanOrbit(formData.localSatelliteId)
        if (localSatellite.value) {
          ElMessage.success('本星轨道平根数已更新')
        }
      }
    }, 150)
  },
  { deep: true }
)

// 双卫星变化 → 相对参数
watch(
  () => [formData.localSatelliteId, formData.basicSatelliteId],
  fetchRelativeParams
)

// 对话框打开
watch(visible, (val) => {
  if (val) {
    fetchSatelliteList()
    resetForm()
  }
})
</script>

<style lang="scss" scoped>
:deep(.el-dialog.plan-dialog) {
  --el-dialog-margin-top: 5vh !important;
  .el-dialog__body {
    max-height: calc(90vh - 110px);
    padding: 0 36px;
    overflow-y: auto;
  }
  :deep(.el-upload) {
    .el-upload-list {
      margin-top: 0;
      .el-upload-list__item.is-ready {
        margin-bottom: 0;
      }
    }
  }
}
:deep(.el-upload-list) {
  margin-top: 0 !important;
  .el-upload-list__item.is-ready {
    margin-bottom: 0;
  }
}
</style>
