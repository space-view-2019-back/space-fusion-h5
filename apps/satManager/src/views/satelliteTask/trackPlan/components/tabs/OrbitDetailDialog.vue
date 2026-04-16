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
      <!-- 基本信息 -->
      <el-descriptions title="基本信息" :column="4" border class="mb-8">
        <el-descriptions-item label="卫星名称">
          {{ detailData.satelliteName }}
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
        <el-descriptions-item label="开始时间">
          {{ detailData.startTime }}
        </el-descriptions-item>
        <el-descriptions-item label="结束时间">
          {{ detailData.endTime }}
        </el-descriptions-item>
        <el-descriptions-item label="创建者">
          {{ detailData.createBy }}
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ detailData.createAt }}
        </el-descriptions-item>
        <el-descriptions-item label="描述" :span="4">
          <span :class="{ 'text-(--error-color)': detailData.status === 2 }">
            {{ detailData.description }}
          </span>
        </el-descriptions-item>
      </el-descriptions>

      <!-- 相对轨位参数 -->
      <div class="section-row">
        <div class="section-title">相对轨位参数</div>
        <el-descriptions :column="4" border class="flex-1">
          <el-descriptions-item label="相对升交点赤经 (°)">
            {{ formatNum(conditionDetail?.ctlDeployDTO?.deltaRAANRef) }}
          </el-descriptions-item>
          <el-descriptions-item label="相对纬度幅角 (°)">
            {{ formatNum(conditionDetail?.ctlDeployDTO?.deltaArgOfLatRef) }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 规划配置 -->
      <div class="section-row">
        <div class="section-title">规划配置</div>
        <el-descriptions :column="4" border class="flex-1">
          <template v-for="item in planConfigItems" :key="item.label">
            <el-descriptions-item :label="item.label">
              {{ item.value }}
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
        <Button @click="visible = false">关 闭</Button>
      </span>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'

import { Button, Dialog, Tag } from '@monorepo/ui'

import type { BAlnesOrbitCtl } from '@/api/generated/sat-space-dynamics'

import OrbitPlanContent from './OrbitPlanContent.vue'

interface Props {
  modelValue: boolean
  detailData: BAlnesOrbitCtl | null
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
}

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
    { label: '容差阈值', value: formatNum(cfg.tolTh) },
    { label: '首控最小圈号', value: cfg.minRevFirstAuto ?? '-' },
    {
      label: '自主轨控规划时长 (天)',
      value: cfg.autoPlanDur ?? '-',
    },
    { label: '应急报送周期 (小时)', value: cfg.emgRptCyc ?? '-' },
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
      label: '升交点经度允许偏差 (°)',
      value: formatNum(cfg.relRaanTolDeg),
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

  .orbit-detail-content {
    :deep(.el-descriptions__title) {
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 12px;
    }

    .el-descriptions__label {
      width: 200px;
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
