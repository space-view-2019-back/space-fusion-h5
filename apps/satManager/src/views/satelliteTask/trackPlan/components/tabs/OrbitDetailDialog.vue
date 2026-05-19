<template>
  <Dialog
    title="轨道规划详情"
    v-model:visible="visible"
    fullscreen
    destroy-on-close
    @close="handleClose"
    class="orbit-detail-dialog"
  >
    <div v-if="detailData" class="orbit-detail-content">
      <div class="section-row">
        <div class="section-title">基本信息</div>
        <!-- 基本信息 -->
        <el-descriptions :column="4" border class="mb-8 flex-1">
          <el-descriptions-item label="卫星名称">
            {{
              orbitStore.satelliteIdToNameMap[detailData.satelliteId] ||
              detailData.satelliteName
            }}
          </el-descriptions-item>
          <el-descriptions-item label="规划类型">
            <Tag :type="detailData.type === 0 ? 'primary' : 'success'">
              {{ getTypeLabel(detailData.type) }}
            </Tag>
          </el-descriptions-item>
          <el-descriptions-item label="规划状态">
            <Tag :type="getStatusTagType(detailData.status)">
              {{ getStatusLabel(detailData.status) }}
            </Tag>
          </el-descriptions-item>
          <el-descriptions-item label="轨道历元（BJT）">
            {{
              detailData.conditionDetail?.firstPlan?.basicOrbit?.satelliteAt ||
              '-'
            }}
          </el-descriptions-item>
          <el-descriptions-item label="轨控首次启动时刻（BJT）">
            {{
              detailData.conditionDetail?.firstPlan?.fureq13OrbitControlResult
                ?.ignitionTimings?.[0]?.thrusterStartTime || '-'
            }}
          </el-descriptions-item>
          <el-descriptions-item label="创建者">
            {{ detailData.createBy }}
          </el-descriptions-item>
          <el-descriptions-item label="更新时间">
            {{ detailData.createAt }}
          </el-descriptions-item>
          <el-descriptions-item label="描述" :span="4">
            <span :class="{ 'text-(--error-color)': detailData.status === 2 }">
              {{ detailData.description }}
            </span>
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 相对轨位参数 -->
      <div class="section-row">
        <div class="section-title">相对轨位参数</div>
        <el-descriptions :column="2" border class="flex-1">
          <el-descriptions-item label="相对升交点赤经 (°)">
            {{ formatNum(conditionDetail?.ctlDeployDTO?.deltaRAANRef) }}
          </el-descriptions-item>
          <el-descriptions-item label="相对纬度幅角 (°)">
            {{ formatNum(conditionDetail?.ctlDeployDTO?.deltaArgOfLatRef) }}
          </el-descriptions-item>
        </el-descriptions>
        <div class="-ml-[16px] flex-1"></div>
      </div>

      <!-- 规划配置 -->
      <div class="section-row">
        <div class="section-title">规划配置</div>
        <el-descriptions :column="4" border class="flex-1">
          <template v-for="item in planConfigItems" :key="item.label">
            <el-descriptions-item :label="item.label">
              <Tag
                v-if="item.label === '相对升交点赤经约束是否启用'"
                :type="item.value === '是' ? 'success' : 'info'"
              >
                {{ item.value }}
              </Tag>
              <template v-else>{{ item.value }}</template>
            </el-descriptions-item>
          </template>
        </el-descriptions>
      </div>

      <!-- 轨控配置 -->
      <div class="section-row">
        <div class="section-title">轨控配置</div>
        <el-descriptions :column="4" border class="flex-1">
          <el-descriptions-item label="推力 (mN)">
            {{ formatNum(orbitControlConfig?.thrust) }}
          </el-descriptions-item>
          <el-descriptions-item label="比冲 (s)">
            {{ formatNum(orbitControlConfig?.specificImpulse) }}
          </el-descriptions-item>
          <el-descriptions-item label="单次点火最大时长 (s)">
            {{ orbitControlConfig?.maxIgnTime || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="单次点火最小时长 (s)">
            {{ orbitControlConfig?.minIgnTime || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="连续轨控最多圈数">
            {{ orbitControlConfig?.maxTkOrbits ?? '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="电推启动延时 (s)">
            {{ orbitControlConfig?.epStartDelay || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="地影区许用时长 (s)">
            {{ orbitControlConfig?.eclipseAllowTime || '-' }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="首批次轨控" name="firstPlan">
          <OrbitPlanContent :plan-data="conditionDetail?.firstPlan" />
        </el-tab-pane>
        <el-tab-pane label="预报周期轨控" name="forecastPlan">
          <OrbitPlanContent :plan-data="conditionDetail?.forecastPlan" />
        </el-tab-pane>
      </el-tabs>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <Button
          v-if="detailData?.status === 1"
          type="success"
          link
          size="small"
          v-auth="['下载', route]"
          @click="downloadOrbitTxt(detailData as any)"
          :loading="detailData.downloadOrbitTxtLoading"
        >
          星历文件下载（首批）
        </Button>
        <Button
          v-if="detailData?.status === 1"
          type="success"
          link
          size="small"
          v-auth="['下载', route]"
          :loading="detailData.downloadOrbitListenExcelLoading"
          @click="downloadOrbitListenExcel(detailData as any)"
        >
          策略报表文件下载（首批）
        </Button>
        <Button
          v-if="detailData?.status === 1"
          type="success"
          link
          size="small"
          v-auth="['下载', route]"
          :loading="detailData.downloadCtlFileLoading"
          @click="downloadCtlFile(detailData as any)"
        >
          轨控指令文件下载（首批）
        </Button>
        <Button
          v-if="detailData?.status === 1"
          type="primary"
          link
          size="small"
          v-auth="['下载', route]"
          :loading="detailData.downloadOrbitTxtForecastDataLoading"
          @click="downloadOrbitTxt(detailData as any, true)"
        >
          星历文件下载（预报）
        </Button>
        <Button
          v-if="detailData?.status === 1"
          type="primary"
          link
          size="small"
          v-auth="['下载', route]"
          :loading="detailData.downloadOrbitListenExcelForecastDataLoading"
          @click="downloadOrbitListenExcel(detailData as any, true)"
        >
          策略报表文件下载（预报）
        </Button>
        <Button
          v-if="detailData?.status === 1"
          type="primary"
          link
          size="small"
          v-auth="['下载', route]"
          :loading="detailData.downloadCtlFileForecastDataLoading"
          @click="downloadCtlFile(detailData as any, true)"
        >
          轨控指令文件下载（预报）
        </Button>

        <Button @click="visible = false">关 闭</Button>
      </span>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'

import { useRoute } from 'vue-router'

import { Button, Dialog, Tag } from '@monorepo/ui'

import type { BAlnesOrbitCtl } from '@/api/generated/sat-space-dynamics'
import { orbitControlStore } from '@/store/modules/orbitControl'
import { exportFile } from '@/utils/exportFile'
import { AlnesOrbitCalcApi } from '@/utils/generatedRequest'

import OrbitPlanContent from './OrbitPlanContent.vue'

const orbitStore = orbitControlStore()

interface Props {
  modelValue: boolean
  detailData:
    | (BAlnesOrbitCtl & {
        downloadOrbitListenExcelLoading?: boolean
        downloadOrbitListenExcelForecastDataLoading?: boolean
        downloadOrbitTxtLoading?: boolean
        downloadCtlFileLoading?: boolean
        downloadCtlFileForecastDataLoading?: boolean
        downloadOrbitTxtForecastDataLoading?: boolean
        satelliteId: string
      })
    | null
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
}
const route = useRoute()

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const activeTab = ref('firstPlan')

// 解析 conditionDetail（兼容 condition JSON 字符串）
const conditionDetail = computed(() => {
  if (props.detailData?.conditionDetail) return props.detailData.conditionDetail
  // 兜底：从 condition 字符串解析
  if (props.detailData?.condition) {
    try {
      return JSON.parse(props.detailData.condition)
    } catch {
      return null
    }
  }
  return null
})

// ==================== 格式化函数 ====================

const formatNum = (val: number | undefined): string => {
  if (val === undefined || val === null) return '-'
  return String(val)
}

// ==================== 枚举映射 ====================

const getTypeLabel = (type: number | undefined): string => {
  return type === 0 ? '自动规划' : '手动规划'
}

const getStatusLabel = (status?: number): string => {
  if (status === undefined || status === null) return '-'
  const map: Record<number, string> = {
    0: '规划中',
    1: '规划成功',
    2: '规划失败',
  }
  return map[status] ?? '-'
}

const getStatusTagType = (
  status: number | undefined
): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  if (status === undefined || status === null) return 'info'
  const map: Record<number, 'primary' | 'success' | 'warning' | 'danger'> = {
    0: 'primary',
    1: 'success',
    2: 'danger',
  }
  return map[status] ?? 'info'
}

// ==================== 规划配置项 ====================

const planConfigItems = computed(() => {
  const cfg = conditionDetail.value?.ctlDeployDTO?.planControlConfig as
    | Record<string, any>
    | undefined
  if (!cfg) return []

  const depStageMap: Record<number, string> = {
    0: '升轨',
    1: '相位精控',
  }

  return [
    { label: '首控最小圈号', value: cfg.minRevFirstAuto ?? '-' },
    {
      label: '自主轨控规划时长 (天)',
      value: cfg.autoPlanDur ?? '-',
    },
    { label: '应急报送星历延时（天）', value: cfg.emgRptCyc ?? '-' },
    { label: '应急材料报送周期（天）', value: cfg.forecastDataDay ?? '-' },
    {
      label: '升轨目标半长轴偏置量 (m)',
      value: formatNum(cfg.tgtSmaBiasM),
    },
    {
      label: '单批次升轨控制周期 (s)',
      value: formatNum(cfg.batRaiseCycD),
    },
    {
      label: '计划升轨量 (m)',
      value: formatNum(cfg.batPlanRaiseM),
    },
    {
      label: '升轨目标相位偏置量 (°)',
      value: formatNum(cfg.raiseTgtPhBiasDeg),
    },
    {
      label: '相位精控阈值上限 (°)',
      value: formatNum(cfg.raiseTgtPhFineHiDeg),
    },
    {
      label: '相位精控阈值下限 (°)',
      value: formatNum(cfg.raiseTgtPhFineLoDeg),
    },
    {
      label: '相对升交点经度允许偏差(°)',
      value: formatNum(cfg.relRaanTolDeg),
    },
    {
      label: '相对升交点赤经约束是否启用',
      value: cfg.useRaanRule ? '是' : '否',
    },
    {
      label: '部署阶段',
      value: depStageMap[cfg.depStage] ?? '-',
    },
  ]
})

// ==================== 轨控配置 ====================

const orbitControlConfig = computed(() => {
  return conditionDetail.value?.ctlDeployDTO?.orbitControlConfig || null
})

const handleClose = () => {
  activeTab.value = 'firstPlan'
}

const downloadOrbitListenExcel = async (
  row: BAlnesOrbitCtl & {
    downloadOrbitListenExcelLoading: boolean
    downloadOrbitListenExcelForecastDataLoading: boolean
  },
  forecastData?: boolean
) => {
  if (forecastData) {
    row.downloadOrbitListenExcelForecastDataLoading = true
  } else {
    row.downloadOrbitListenExcelLoading = true
  }
  try {
    const res =
      await AlnesOrbitCalcApi.alnesOrbitCalcControllerOrbitListenExcel(
        {
          dataId: row.id as string,
          forecastData,
        },
        { responseType: 'blob' }
      )
    exportFile(res, '轨控报送文件', 'excel')
  } finally {
    if (forecastData) {
      row.downloadOrbitListenExcelForecastDataLoading = false
    } else {
      row.downloadOrbitListenExcelLoading = false
    }
  }
}

const downloadOrbitTxt = async (
  row: BAlnesOrbitCtl & {
    downloadOrbitTxtLoading: boolean
    downloadOrbitTxtForecastDataLoading: boolean
  },
  forecastData?: boolean
) => {
  if (forecastData) {
    row.downloadOrbitTxtForecastDataLoading = true
  } else {
    row.downloadOrbitTxtLoading = true
  }
  try {
    const res =
      await AlnesOrbitCalcApi.alnesOrbitCalcControllerDownloadOrbitTxt({
        dataId: row.id as string,
        forecastData,
      })
    exportFile(res, '星历文件', 'txt')
  } finally {
    if (forecastData) {
      row.downloadOrbitTxtForecastDataLoading = false
    } else {
      row.downloadOrbitTxtLoading = false
    }
  }
}

const downloadCtlFile = async (
  row: BAlnesOrbitCtl & {
    downloadCtlFileLoading: boolean
    downloadCtlFileForecastDataLoading: boolean
  },
  forecastData?: boolean
) => {
  if (forecastData) {
    row.downloadCtlFileForecastDataLoading = true
  } else {
    row.downloadCtlFileLoading = true
  }
  try {
    const res = await AlnesOrbitCalcApi.alnesOrbitCalcControllerDownloadCtlFile(
      {
        dataId: row.id as string,
        forecastData,
      },
      { responseType: 'blob' }
    )
    exportFile(res, '轨控计划文件', 'zip')
  } finally {
    if (forecastData) {
      row.downloadCtlFileForecastDataLoading = true
    } else {
      row.downloadCtlFileLoading = true
    }
  }
}
</script>

<style lang="scss" scoped>
:deep(.el-dialog.orbit-detail-dialog) {
  .el-dialog__body {
    height: calc(100vh - 130px);
    overflow-y: auto;
    padding: 10px 36px;
  }

  .el-tabs {
    .el-tabs__content {
      padding: 12px 24px;
    }
  }

  .el-descriptions__label {
    width: 200px;
  }
  .el-descriptions__content {
    // width: calc((100% - 120px - 12px) / 4 - 200px);
    width: 200px;
  }

  .orbit-detail-content {
    :deep(.el-descriptions__title) {
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 12px;
    }

    .el-divider__text {
      font-size: 15px;
      font-weight: 600;
      color: var(--primary-color) !important;
    }

    .subsection-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 4px;
      padding-left: 8px;
    }

    .section-title {
      flex-shrink: 0;
      width: 120px;
      font-size: 15px;
      font-weight: 600;
      color: var(--primary-color);
      padding-top: 10px;
      text-align: left;
      padding-right: 12px;
    }

    .section-row {
      position: relative;
      display: flex;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 24px;

      &::before {
        position: absolute;
        top: -12px;
        left: 0;
        content: '';
        width: 100%;
        height: 1px;
        background-color: var(--primary-color-8);
      }
    }
  }
}
</style>
