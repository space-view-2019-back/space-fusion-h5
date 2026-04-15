<template>
  <Dialog
    title="轨道规划详情"
    v-model:visible="visible"
    fullscreen
    destroy-on-close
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
          {{ detailData.description || '-' }}
        </el-descriptions-item>
      </el-descriptions>

      <!-- 失败原因 -->
      <div
        v-if="detailData.status === 2 && detailData.description"
        class="mt-4"
      >
        <el-alert
          :title="detailData.description"
          type="error"
          show-icon
          :closable="false"
        />
      </div>

      <!-- 基准星轨道根数 -->
      <div class="section-row">
        <div class="section-title">基准星轨道根数</div>
        <div class="orbit-params-block">
          <div class="orbit-param-item text-(--primary-color)!">
            <span class="param-label text-(--primary-color)!">
              轨道平根数（TOD）：
            </span>
            <span class="param-value text-(--primary-color)!">
              {{ formatOrbitalElements(conditionDetail?.basicOrbit) }}
            </span>
          </div>
          <div class="orbit-param-item text-(--success-color)!">
            <span class="param-label">轨道平根数（J2000）：</span>
            <span class="param-value text-(--success-color)!">
              {{
                formatOrbitalElements(
                  conditionDetail?.basicOrbit?.orbitalElements
                )
              }}
            </span>
          </div>
        </div>
      </div>

      <!-- 本星轨道根数 -->
      <div class="section-row">
        <div class="section-title">本星轨道根数</div>
        <div class="orbit-params-block">
          <div class="orbit-param-item text-(--primary-color)!">
            <span class="param-label">轨道平根数（TOD）：</span>
            <span class="param-value">
              {{ formatOrbitalElements(conditionDetail?.localOrbit) }}
            </span>
          </div>
          <div class="orbit-param-item text-(--success-color)!">
            <span class="param-label">轨道平根数（J2000）：</span>
            <span class="param-value">
              {{
                formatOrbitalElements(
                  conditionDetail?.localOrbit?.orbitalElements
                )
              }}
            </span>
          </div>
        </div>
      </div>

      <!-- 标称轨道 -->
      <div class="section-row">
        <div class="section-title">标称轨道</div>
        <div class="section-content">
          <div class="orbit-param-item mb-2">
            <span class="param-label text-sm! text-(--warning-color)">
              轨道平根数（TOD）：
            </span>
            <span class="param-value text-sm! text-(--warning-color)!">
              {{
                formatOrbitalElements(
                  conditionDetail?.calculationResult?.elements
                ) +
                `, 历元时间=${conditionDetail?.calculationResult?.satelliteAt}`
              }}
            </span>
          </div>
          <el-descriptions :column="4" border class="flex-1">
            <el-descriptions-item label="半长轴差">
              {{ conditionDetail?.calculationResult?.deltaA?.toFixed(6) }}
            </el-descriptions-item>
            <el-descriptions-item label="纬度幅角差">
              {{
                conditionDetail?.calculationResult?.deltaArgOfLat?.toFixed(6)
              }}
            </el-descriptions-item>
            <el-descriptions-item label="升交点赤经差">
              {{ conditionDetail?.calculationResult?.deltaRAAN?.toFixed(6) }}
            </el-descriptions-item>
            <el-descriptions-item label="纬度幅角 (°)">
              {{ conditionDetail?.calculationResult?.lambdaTODref?.toFixed(6) }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>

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

      <!-- 轨控结果 -->
      <template v-if="orbitControlResult">
        <div class="section-row">
          <div class="section-title">轨控结果</div>
          <div class="section-content">
            <el-descriptions :column="4" border class="flex-1">
              <el-descriptions-item label="批次内点火次数">
                {{ formatNum(orbitControlResult.ignitionCount) }}
              </el-descriptions-item>
              <el-descriptions-item label="批次内预计变轨量（m）">
                {{ formatNum(orbitControlResult.plannedDeltaA) }}
              </el-descriptions-item>
              <el-descriptions-item label="预估燃料消耗（g）">
                {{ orbitControlResult.estimatedFuelConsumption?.toFixed(6) }}
              </el-descriptions-item>
            </el-descriptions>
            <!-- 轨控时段计算结果 -->
            <div v-if="ignitionTimings.length > 0" class="mt-3">
              <div class="subsection-title">轨控时段计算结果：</div>
              <vxe-table
                :data="ignitionTimings"
                border
                align="center"
                max-height="300"
              >
                <vxe-column type="seq" title="序号" width="60" />
                <vxe-column
                  field="ignitionIndex"
                  title="批次内点火序号"
                  min-width="140"
                />
                <vxe-column
                  field="thrusterStartTime"
                  title="电推启动时刻"
                  min-width="180"
                />
                <vxe-column
                  field="ignitionStartTime"
                  title="电推点火开始时刻"
                  min-width="180"
                />
                <vxe-column
                  field="ignitionEndTime"
                  title="电推点火结束时刻"
                  min-width="180"
                />
              </vxe-table>
            </div>
          </div>
        </div>
      </template>

      <!-- 升轨结果 -->
      <template v-if="orbitRaisingResult">
        <div class="section-row">
          <div class="section-title">升轨结果</div>
          <el-descriptions :column="4" border>
            <el-descriptions-item label="ΔΩ误差 (°)">
              {{ formatNum(orbitRaisingResult.deltaOmegaErrDeg) }}
            </el-descriptions-item>
            <el-descriptions-item label="是否启用升轨">
              {{ orbitRaisingResult.ascensionStartFlag ? '是' : '否' }}
            </el-descriptions-item>
            <el-descriptions-item label="半长轴偏差 (m)">
              {{ formatNum(orbitRaisingResult.deltaBarAmM) }}
            </el-descriptions-item>
            <el-descriptions-item label="轨控开始时间">
              {{ orbitRaisingResult.maneuverStartTime || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="轨控结束时间">
              {{ orbitRaisingResult.maneuverEndTime || '-' }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </template>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <Button @click="visible = false">关 闭</Button>
      </span>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import { Button, Dialog, Tag } from '@monorepo/ui'

import type { BAlnesOrbitCtl } from '@/api/generated/sat-space-dynamics'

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

// 格式化轨道平根数显示（与 SatelliteParamsTab 一致）
const formatOrbitalElements = (orbit: any): string => {
  if (!orbit) return '-'
  const { satelliteAt, createAt } = orbit

  const a = orbit.semiMajorAxis.toFixed(6) ?? '-'
  const e = orbit.eccentricity.toFixed(6) ?? '-'
  const i = orbit.inclination.toFixed(6) ?? '-'
  const omega = orbit.rightAscensionOfAscendingNode.toFixed(6) ?? '-'
  const w = orbit.argumentOfPerigee.toFixed(6) ?? '-'
  const m = orbit.meanAnomaly.toFixed(6) ?? '-'
  let str = `a=${a}km, e=${e}, i=${i}°, Ω=${omega}°, ω=${w}°, M=${m}°`
  if (satelliteAt) str += `, 历元时间=${satelliteAt}`
  if (createAt) str += `, 创建时间=${createAt}`
  return str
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
      label: '单批次升轨控制周期 (天)',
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

// ==================== 轨控结果 ====================

const orbitControlResult = computed(() => {
  return conditionDetail.value?.fureq13OrbitControlResult || null
})

const ignitionTimings = computed(() => {
  return orbitControlResult.value?.ignitionTimings || []
})

// ==================== 升轨结果 ====================

const orbitRaisingResult = computed(() => {
  return conditionDetail.value?.fureq9OrbitRaisingResult || null
})
</script>

<style lang="scss" scoped>
:deep(.el-dialog.orbit-detail-dialog) {
  .el-dialog__body {
    height: calc(100vh - 130px);
    overflow-y: auto;
    padding: 10px 36px;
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

      .section-title {
        flex-shrink: 0;
        width: 120px;
        font-size: 15px;
        font-weight: 600;
        color: var(--primary-color);
        padding-top: 10px;
        text-align: left;
        // border-right: 2px solid var(--primary-color);
        padding-right: 12px;
      }

      .section-content {
        flex: 1;
        min-width: 0;
      }

      :deep(.el-descriptions) {
        flex: 1;
      }
    }

    .orbit-params-block {
      border-radius: 8px;
      padding: 0 16px;

      .orbit-param-item {
        display: flex;
        align-items: center;
        padding: 4px 0;
        gap: 4px;

        .param-label {
          display: inline-block;
          flex-shrink: 0;
          font-size: var(--text-14) !important;
          width: 146px;
        }

        .param-value {
          font-size: var(--text-14) !important;
        }
      }
    }
  }
}
</style>
