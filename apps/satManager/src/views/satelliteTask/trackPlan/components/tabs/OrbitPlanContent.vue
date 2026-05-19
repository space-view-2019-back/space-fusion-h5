<template>
  <div class="orbit-plan-content">
    <!-- 基准星轨道根数 -->
    <div class="section-row">
      <div class="section-title">
        基准星轨道根数
        <span class="ml-2 text-(--text-placeholder)!">
          {{
            orbitStore.satelliteIdToNameMap[
              planData?.basicOrbit?.satelliteId
            ] || '-'
          }}
        </span>
      </div>
      <div class="orbit-params-block">
        <div class="orbit-param-item text-(--primary-color)!">
          <span class="param-label text-(--primary-color)!">
            轨道平根数（TOD）：
          </span>
          <span class="param-value text-(--primary-color)!">
            {{ formatOrbitalElements(planData?.basicOrbit) }}
          </span>
        </div>
        <div class="orbit-param-item text-(--success-color)!">
          <span class="param-label">轨道平根数（J2000）：</span>
          <span class="param-value text-(--success-color)!">
            {{ formatOrbitalElements(planData?.basicOrbit?.orbitalElements) }}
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
            {{ formatOrbitalElements(planData?.localOrbit) }}
          </span>
        </div>
        <div class="orbit-param-item text-(--success-color)!">
          <span class="param-label">轨道平根数（J2000）：</span>
          <span class="param-value">
            {{ formatOrbitalElements(planData?.localOrbit?.orbitalElements) }}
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
              formatOrbitalElements(planData?.calculationResult?.elements) +
              (planData?.calculationResult?.satelliteAt
                ? `, 轨道历元（BJT）=${planData?.calculationResult?.satelliteAt}`
                : '')
            }}
          </span>
        </div>
        <el-descriptions :column="4" border class="flex-1">
          <el-descriptions-item label="半长轴差（m）">
            {{ planData?.calculationResult?.deltaA?.toFixed(6) }}
          </el-descriptions-item>
          <el-descriptions-item label="纬度幅角差 (°)">
            {{ planData?.calculationResult?.deltaArgOfLat?.toFixed(6) }}
          </el-descriptions-item>
          <el-descriptions-item label="升交点赤经差 (°)">
            {{ planData?.calculationResult?.deltaRAAN?.toFixed(6) }}
          </el-descriptions-item>
          <el-descriptions-item label="纬度幅角 (°)">
            {{ planData?.calculationResult?.lambdaTODref?.toFixed(6) }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </div>

    <!-- 轨控结果 -->
    <div class="section-row">
      <div class="section-title">轨控结果</div>
      <div class="section-content" v-if="planData?.fureq13OrbitControlResult">
        <el-descriptions :column="4" border class="flex-1">
          <el-descriptions-item label="首批次点火次数">
            {{ formatNum(planData?.fureq13OrbitControlResult?.ignitionCount) }}
          </el-descriptions-item>
          <el-descriptions-item label="累计点火时长（s）">
            {{
              formatNum(planData?.fureq13OrbitControlResult?.ignitionSecTotal)
            }}
          </el-descriptions-item>
          <el-descriptions-item label="首批次预计变轨量（m）">
            {{
              formatNumInt(planData?.fureq13OrbitControlResult?.plannedDeltaA)
            }}
          </el-descriptions-item>
          <el-descriptions-item label="预估首批次变轨燃料消耗（g）">
            {{
              planData?.fureq13OrbitControlResult?.estimatedFuelConsumption?.toFixed(
                3
              )
            }}
          </el-descriptions-item>
        </el-descriptions>
        <!-- 轨控时段计算结果 -->
        <div
          v-if="
            planData?.fureq13OrbitControlResult?.ignitionTimings?.length > 0
          "
          class="mt-3"
        >
          <div class="subsection-title">轨控时序列表：</div>
          <vxe-table
            :data="planData?.fureq13OrbitControlResult?.ignitionTimings"
            border
            align="center"
            max-height="300"
          >
            <vxe-column type="seq" title="序号" width="60" />
            <vxe-column field="batchNo" title="批次编号" min-width="140" />
            <vxe-column
              field="ignitionIndex"
              title="批次内点火序号"
              min-width="140"
            />
            <vxe-column
              field="thrusterStartTime"
              title="电推启动时刻（BJT）"
              min-width="180"
            />
            <vxe-column
              field="ignitionStartTime"
              title="电推点火开始时刻（BJT）"
              min-width="180"
            />
            <vxe-column
              field="ignitionEndTime"
              title="电推点火结束时刻（BJT）"
              min-width="180"
            />
            <vxe-column
              field="ignitionSec"
              title="电推点火时长（s）"
              min-width="180"
            />
            <vxe-column
              field="estimatedFuel"
              title="燃料消耗（g）"
              min-width="180"
            >
              <template #default="{ row }">
                {{ formatEstimatedFuel(row.estimatedFuel) }}
              </template>
            </vxe-column>
          </vxe-table>
        </div>
      </div>
      <span class="mt-2 text-(--text-placeholder)" v-else>暂无数据</span>
    </div>

    <!-- 升轨结果 -->
    <!-- <div class="section-row">
      <div class="section-title">升轨结果</div>
      <template v-if="planData?.fureq9OrbitRaisingResult">
        <el-descriptions :column="4" border>
          <el-descriptions-item label="ΔΩ误差 (°)">
            {{
              formatNum(planData?.fureq9OrbitRaisingResult?.deltaOmegaErrDeg)
            }}
          </el-descriptions-item>
          <el-descriptions-item label="是否启用升轨">
            {{
              planData?.fureq9OrbitRaisingResult?.ascensionStartFlag
                ? '是'
                : '否'
            }}
          </el-descriptions-item>
          <el-descriptions-item label="半长轴偏差 (m)">
            {{ formatNum(planData?.fureq9OrbitRaisingResult?.deltaBarAmM) }}
          </el-descriptions-item>
          <el-descriptions-item label="轨控开始时间">
            {{ planData?.fureq9OrbitRaisingResult?.maneuverStartTime || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="轨控结束时间">
            {{ planData?.fureq9OrbitRaisingResult?.maneuverEndTime || '-' }}
          </el-descriptions-item>
        </el-descriptions>
      </template>
      <span v-else class="mt-2 text-(--text-placeholder)">暂无数据</span>
    </div> -->
  </div>
</template>

<script lang="ts" setup>
import { orbitControlStore } from '@/store/modules/orbitControl'

interface Props {
  planData: Record<string, any> | null | undefined
}

defineProps<Props>()

const orbitStore = orbitControlStore()

const formatNum = (val: number | undefined): string => {
  if (val === undefined || val === null) return '-'
  return String(val)
}

/** 四舍五入为整数展示 */
const formatNumInt = (val: number | undefined | null): string => {
  if (val === undefined || val === null) return '-'
  const num = Number(val)
  return Number.isNaN(num) ? '-' : String(Math.round(num))
}

const formatEstimatedFuel = (val: number | undefined | null): string => {
  if (val === undefined || val === null || Number.isNaN(Number(val))) {
    return '-'
  }
  return Number(val).toFixed(3)
}

const formatOrbitalElements = (orbit: any): string => {
  if (!orbit) return '-'
  const { satelliteAt, createAt } = orbit

  const a = orbit.semiMajorAxis?.toFixed(6) ?? '-'
  const e = orbit.eccentricity?.toFixed(6) ?? '-'
  const i = orbit.inclination?.toFixed(6) ?? '-'
  const omega = orbit.rightAscensionOfAscendingNode?.toFixed(6) ?? '-'
  const w = orbit.argumentOfPerigee?.toFixed(6) ?? '-'
  const m = orbit.meanAnomaly?.toFixed(6) ?? '-'
  let str = `a=${a}km, e=${e}, i=${i}°, Ω=${omega}°, ω=${w}°, M=${m}°`
  if (satelliteAt) str += `, 轨道历元（BJT）=${satelliteAt}`
  if (createAt) str += `, 更新时间=${createAt}`
  return str
}
</script>

<style lang="scss" scoped>
.orbit-plan-content {
  .section-row {
    display: flex;
    align-items: flex-start;
    gap: 16px;
    margin-bottom: 16px;

    .section-content {
      flex: 1;
      min-width: 0;
    }

    :deep(.el-descriptions) {
      flex: 1;
    }
  }

  .orbit-params-block {
    flex: 1;
    background-color: var(--fill-light);
    border-radius: 8px;
    padding: 0 4px;

    .orbit-param-item {
      display: flex;
      align-items: center;
      padding: 4px 0;
      gap: 4px;

      .param-label {
        display: inline-block;
        flex-shrink: 0;
        font-size: var(--text-14) !important;
        min-width: 170px;
        text-align: right;
      }

      .param-value {
        font-size: var(--text-14) !important;
      }
    }
  }
}
</style>
