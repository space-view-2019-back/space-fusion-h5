<template>
  <div class="satellite-params-tab" ref="tabContainer">
    <!-- 工具栏 -->
    <div class="toolbar">
      <Button
        type="primary"
        size="small"
        plain
        :loading="refreshing"
        :icon="Refresh"
        @click="handleRefresh"
      >
        刷新数据
      </Button>

      <Button
        class="ml-2"
        type="primary"
        size="small"
        plain
        :icon="Download"
        @click="exportEvent"
      >
        导出
      </Button>

      <div class="ml-auto flex items-center">
        <DatePicker
          v-model="timeRange"
          size="small"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          value-format="YYYY-MM-DD HH:mm:ss"
          format="YYYY-MM-DD HH:mm:ss"
          class="time-range-picker"
          @change="handleTimeRangeChange"
        />
      </div>
    </div>

    <!-- 基准卫星信息 -->
    <div class="basic-satellite-info">
      <div class="info-title">基准卫星信息</div>
      <div class="info-content" v-if="basicSatellite">
        <div class="info-item">
          <span class="label">卫星名称：</span>
          <span class="value">
            {{
              orbitStore.satelliteIdToNameMap[basicSatellite.satelliteId] ||
              basicSatellite.satelliteName ||
              '-'
            }}
          </span>
        </div>
        <div class="info-item">
          <span class="label">NORAD编号：</span>
          <span class="value">{{ basicSatellite.catalogNumber || '-' }}</span>
        </div>
        <div class="info-item">
          <span class="label">更新时间（BJT）：</span>
          <span class="value">{{ basicSatellite.updateTime || '-' }}</span>
        </div>
        <div class="info-item">
          <span class="label">轨道历元（BJT）：</span>
          <span class="value">{{ basicSatellite.epoch || '-' }}</span>
        </div>
        <div class="info-item orbit-info" v-if="basicSatellite.meanOrbit">
          <span class="label text-(--primary-color)!">轨道平根数（TOD）：</span>
          <span class="value orbit-params text-(--primary-color)!">
            {{ formatOrbitalElements(basicSatellite.meanOrbit) }}
          </span>
        </div>
        <div
          class="info-item orbit-info"
          v-if="basicSatellite.meanOrbit?.orbitalElements"
        >
          <span class="label text-(--success-color)!">
            轨道平根数（J2000）：
          </span>
          <span class="value orbit-params text-(--success-color)!">
            {{
              formatOrbitalElements(basicSatellite.meanOrbit.orbitalElements)
            }}
          </span>
        </div>
      </div>
      <div class="info-content empty" v-else>
        <span class="text-gray-400">暂无基准卫星信息</span>
      </div>
    </div>

    <div class="flex-1 overflow-hidden" ref="tableContainer">
      <vxe-table
        ref="tableRef"
        :data="tableList"
        :height="height"
        :row-config="{ useKey: true, keyField: 'satelliteId', isHover: true }"
        :scroll-y="{ enabled: true, gt: 20 }"
        :scroll-x="{ enabled: true }"
        :loading="loading"
        :export-config="exportConfig"
        align="center"
        class="params-table"
      >
        <!-- 本星表 -->
        <vxe-colgroup title="本星表">
          <vxe-column
            field="satelliteName"
            title="卫星名称"
            fixed="left"
            min-width="120"
          >
            <template #default="{ row }">
              {{
                orbitStore.satelliteIdToNameMap[row.satelliteId] ||
                row.satelliteName
              }}
            </template>
          </vxe-column>
          <vxe-column field="catalogNumber" title="NORAD编号" min-width="120" />
          <vxe-column
            field="updateTime"
            title="更新时间（BJT）"
            min-width="160"
          />
          <vxe-column field="epoch" title="轨道历元（BJT）" min-width="150" />
        </vxe-colgroup>

        <!-- 基准星轨道参数 -->
        <vxe-colgroup title="本星轨道参数">
          <vxe-column title="轨道平根数（TOD）" width="552">
            <template #title>
              <div class="flex w-full flex-col text-(--primary-color)!">
                <span>轨道平根数（TOD）</span>
                <div class="flex w-full">
                  <div class="w-[92px]">a(km)</div>
                  <div class="w-[92px]">e</div>
                  <div class="w-[92px]">i(°)</div>
                  <div class="w-[92px]">Ω(°)</div>
                  <div class="w-[92px]">ω(°)</div>
                  <div class="w-[92px]">M(°)</div>
                </div>
              </div>
            </template>
            <template #default="{ row }">
              <div class="flex text-(--primary-color)!">
                <div class="w-[92px]">
                  {{ row.meanOrbit.semiMajorAxis?.toFixed(4) || '-' }}
                </div>
                <div class="w-[92px]">
                  {{ row.meanOrbit.eccentricity?.toFixed(6) || '-' }}
                </div>
                <div class="w-[92px]">
                  {{ row.meanOrbit.inclination?.toFixed(4) || '-' }}
                </div>
                <div class="w-[92px]">
                  {{
                    row.meanOrbit.rightAscensionOfAscendingNode?.toFixed(4) ||
                    '-'
                  }}
                </div>
                <div class="w-[92px]">
                  {{ row.meanOrbit.argumentOfPerigee?.toFixed(4) || '-' }}
                </div>
                <div class="w-[92px]">
                  {{ row.meanOrbit.meanAnomaly?.toFixed(4) || '-' }}
                </div>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="轨道平根数（J2000）" width="552">
            <template #title>
              <div class="flex w-full flex-col text-(--success-color)!">
                <span>轨道平根数（J2000）</span>
                <div class="flex w-full">
                  <div class="w-[92px]">a(km)</div>
                  <div class="w-[92px]">e</div>
                  <div class="w-[92px]">i(°)</div>
                  <div class="w-[92px]">Ω(°)</div>
                  <div class="w-[92px]">ω(°)</div>
                  <div class="w-[92px]">M(°)</div>
                </div>
              </div>
            </template>
            <template #default="{ row }">
              <div class="flex text-(--success-color)!">
                <div class="w-[92px]">
                  {{
                    row.meanOrbit.orbitalElements?.semiMajorAxis?.toFixed(4) ||
                    '-'
                  }}
                </div>
                <div class="w-[92px]">
                  {{
                    row.meanOrbit.orbitalElements?.eccentricity?.toFixed(6) ||
                    '-'
                  }}
                </div>
                <div class="w-[92px]">
                  {{
                    row.meanOrbit.orbitalElements?.inclination?.toFixed(4) ||
                    '-'
                  }}
                </div>
                <div class="w-[92px]">
                  {{
                    row.meanOrbit.orbitalElements?.rightAscensionOfAscendingNode?.toFixed(
                      4
                    ) || '-'
                  }}
                </div>
                <div class="w-[92px]">
                  {{
                    row.meanOrbit.orbitalElements?.argumentOfPerigee?.toFixed(
                      4
                    ) || '-'
                  }}
                </div>
                <div class="w-[92px]">
                  {{
                    row.meanOrbit.orbitalElements?.meanAnomaly?.toFixed(4) ||
                    '-'
                  }}
                </div>
              </div>
            </template>
          </vxe-column>
        </vxe-colgroup>

        <!-- 期望相对轨位参数表 -->
        <vxe-colgroup title="期望相对轨位参数表">
          <vxe-column title="相对升交点赤经(°)" field="refRaan" min-width="135">
            <template #default="{ row }">
              {{ row.refRaan?.toFixed(4) || '-' }}
            </template>
          </vxe-column>
          <vxe-column
            title="相对纬度幅角(°)"
            min-width="120"
            field="refArgOfLat"
          >
            <template #default="{ row }">
              {{ row.refArgOfLat?.toFixed(4) || '-' }}
            </template>
          </vxe-column>
        </vxe-colgroup>

        <!-- 规划配置 -->
        <vxe-colgroup title="规划配置">
          <vxe-column
            field="planConfig.depStage"
            title="部署阶段"
            min-width="100"
          >
            <template #default="{ row }">
              <Tag :type="getDeployStageTagType(row.planConfig?.depStage)">
                {{ getDeployStageLabel(row.planConfig?.depStage) }}
              </Tag>
            </template>
          </vxe-column>
          <vxe-column
            field="planConfig.minRevFirstAuto"
            title="首控最小圈号"
            min-width="120"
          >
            <template #default="{ row }">
              {{ row.planConfig?.minRevFirstAuto ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="planConfig.autoPlanDur"
            title="自主轨控规划时长(天)"
            min-width="160"
          >
            <template #default="{ row }">
              {{ row.planConfig?.autoPlanDur || '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="planConfig.emgRptCyc"
            title="应急报送星历延时（天）"
            min-width="160"
          >
            <template #default="{ row }">
              {{ row.planConfig?.emgRptCyc ?? '-' }}
            </template>
          </vxe-column>
        </vxe-colgroup>

        <!-- 轨控约束关键参数 -->
        <vxe-colgroup title="轨控约束关键参数">
          <vxe-column
            field="planConfig.tgtSmaBiasM"
            title="升轨目标轨道半长轴偏置量(m)"
            min-width="200"
          >
            <template #default="{ row }">
              {{ row.planConfig?.tgtSmaBiasM ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="planConfig.batRaiseCycD"
            title="单批次升轨控制周期(s)"
            min-width="180"
          >
            <template #default="{ row }">
              {{ row.planConfig?.batRaiseCycD ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="planConfig.batPlanRaiseM"
            title="单批次升轨控制周期内计划升轨量(m)"
            min-width="240"
          >
            <template #default="{ row }">
              {{ row.planConfig?.batPlanRaiseM ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="planConfig.raiseTgtPhBiasDeg"
            title="升轨目标相位偏置量(°)"
            min-width="170"
          >
            <template #default="{ row }">
              {{ row.planConfig?.raiseTgtPhBiasDeg ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="planConfig.raiseTgtPhFineHiDeg"
            title="升轨目标相位精控阈值上限(°)"
            min-width="200"
          >
            <template #default="{ row }">
              {{ row.planConfig?.raiseTgtPhFineHiDeg ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="planConfig.raiseTgtPhFineLoDeg"
            title="升轨目标相位精控阈值下限(°)"
            min-width="200"
          >
            <template #default="{ row }">
              {{ row.planConfig?.raiseTgtPhFineLoDeg ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="planConfig.relRaanTolDeg"
            title="相对升交点经度允许偏差(°)"
            min-width="190"
          >
            <template #default="{ row }">
              {{ row.planConfig?.relRaanTolDeg ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column field="planConfig.useRaanRule" min-width="150">
            <template #header>
              <div class="flex flex-col items-center">
                <span>相对升交点赤经约束</span>
                <span>是否启用</span>
              </div>
            </template>
            <template #default="{ row }">
              <Tag :type="row.planConfig?.useRaanRule ? 'success' : 'info'">
                {{ row.planConfig?.useRaanRule ? '是' : '否' }}
              </Tag>
            </template>
          </vxe-column>
        </vxe-colgroup>

        <!-- 轨控配置 -->
        <vxe-colgroup title="轨控配置">
          <vxe-column
            field="orbitControlConfig.thrust"
            title="推力(mN)"
            min-width="100"
          >
            <template #default="{ row }">
              {{ row.orbitControlConfig?.thrust ?? '-' }}
            </template>
          </vxe-column>
          <!-- <vxe-column
            field="orbitControlConfig.continuousOperationTime"
            title="连续工作时间(h)"
            min-width="130"
          >
            <template #default="{ row }">
              {{ row.orbitControlConfig?.continuousOperationTime ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="orbitControlConfig.variableOrbitCapability"
            title="可变轨能力Δa(m/轨)"
            min-width="150"
          >
            <template #default="{ row }">
              {{ row.orbitControlConfig?.variableOrbitCapability ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="orbitControlConfig.numberOfPropulsion"
            title="每轨可提供ΔI(Ns/轨)"
            min-width="150"
          >
            <template #default="{ row }">
              {{ row.orbitControlConfig?.numberOfPropulsion ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="orbitControlConfig.remainingImpulse"
            title="剩余冲量(N·s)"
            min-width="130"
          >
            <template #default="{ row }">
              {{ row.orbitControlConfig?.remainingImpulse ?? '-' }}
            </template>
          </vxe-column> -->
          <vxe-column
            field="orbitControlConfig.specificImpulse"
            title="比冲(s)"
            min-width="100"
          >
            <template #default="{ row }">
              {{ row.orbitControlConfig?.specificImpulse ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="orbitControlConfig.maxIgnTime"
            title="单次点火最大时长(s)"
            min-width="150"
          >
            <template #default="{ row }">
              {{ row.orbitControlConfig?.maxIgnTime ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="orbitControlConfig.minIgnTime"
            title="单次点火最小时长(s)"
            min-width="150"
          >
            <template #default="{ row }">
              {{ row.orbitControlConfig?.minIgnTime ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="orbitControlConfig.maxTkOrbits"
            title="连续轨控最多圈数"
            min-width="140"
          >
            <template #default="{ row }">
              {{ row.orbitControlConfig?.maxTkOrbits ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="orbitControlConfig.epStartDelay"
            title="电推启动延时(s)"
            min-width="130"
          >
            <template #default="{ row }">
              {{ row.orbitControlConfig?.epStartDelay ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="orbitControlConfig.eclipseAllowTime"
            title="地影区许用时长(s)"
            min-width="140"
          >
            <template #default="{ row }">
              {{ row.orbitControlConfig?.eclipseAllowTime ?? '-' }}
            </template>
          </vxe-column>
          <vxe-column
            field="orbitControlConfig.remark"
            title="备注"
            min-width="150"
          >
            <template #default="{ row }">
              {{ row.orbitControlConfig?.remark || '-' }}
            </template>
          </vxe-column>
        </vxe-colgroup>
        <vxe-column title="操作" width="210" fixed="right">
          <template #default="{ row }">
            <Button
              type="primary"
              :disabled="!row.meanOrbit.orbitalElements"
              link
              @click="getEclipseData(row)"
            >
              地影区查看
            </Button>
            <Button
              type="warning"
              :disabled="!row.meanOrbit.orbitalElements"
              link
              @click="getStationVisibilityData(row)"
            >
              地面站可见性
            </Button>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
  </div>
  <EclipseDataDialog
    v-model="eclipseDialogVisible"
    :row-data="eclipseDialogRow"
    :eclipse-data="eclipseDataList"
    :hour="eclipseHour"
    :loading="eclipseLoading"
    @hour-change="handleEclipseHourChange"
  />
  <StationVisibilityDialog
    v-model="stationDialogVisible"
    :row-data="stationDialogRow"
  />
</template>

<script lang="ts" setup>
import { Download, Refresh } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import { VxeTableInstance } from 'vxe-table'

import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, DatePicker, Tag } from '@monorepo/ui'

import {
  BasicSatelliteDetail,
  BasicSatelliteVO,
  OrbitalElements,
  SatelliteFormationParamViewVO,
} from '@/api/generated/sat-space-dynamics'
import { orbitControlStore } from '@/store/modules/orbitControl'
import eventbus from '@/utils/eventbus'
import {
  AlnesOrbitCalcApi,
  satelliteFormationParamApi,
} from '@/utils/generatedRequest'

import EclipseDataDialog from './EclipseDataDialog.vue'
import StationVisibilityDialog from './StationVisibilityDialog.vue'

const orbitStore = orbitControlStore()

const basicSatellite = ref<BasicSatelliteVO | null>(null)
const tableList = ref<BasicSatelliteDetail[]>([])

const tableContainer = ref<HTMLElement>()
const { height } = useElementSize(tableContainer)
const tableRef = ref<VxeTableInstance<BasicSatelliteDetail>>()

const exportConfig = reactive<any>({
  type: 'xlsx',
})

const loading = ref(false)
const refreshing = ref(false)
const eclipseDialogVisible = ref(false)
const eclipseDialogRow = ref<BasicSatelliteDetail | null>(null)
const eclipseDataList = ref<EclipseItem[]>([])
const eclipseHour = ref(48)
const eclipseLoading = ref(false)

// 地面站可见性弹窗状态
const stationDialogVisible = ref(false)
const stationDialogRow = ref<BasicSatelliteDetail | null>(null)

interface EclipseItem {
  enterTime?: string
  exitTime?: string
  durationSec?: number
}

type SatelliteDetailWithId = BasicSatelliteDetail & {
  satelliteId?: string
}

// 格式化轨道平根数显示
const formatOrbitalElements = (orbit: OrbitalElements | undefined): string => {
  if (!orbit) return '-'
  const a = orbit.semiMajorAxis?.toFixed(4) ?? '-'
  const e = orbit.eccentricity?.toFixed(6) ?? '-'
  const i = orbit.inclination?.toFixed(4) ?? '-'
  const omega = orbit.rightAscensionOfAscendingNode?.toFixed(4) ?? '-'
  const w = orbit.argumentOfPerigee?.toFixed(4) ?? '-'
  const m = orbit.meanAnomaly?.toFixed(4) ?? '-'
  return `a=${a}km, e=${e}, i=${i}°, Ω=${omega}°, ω=${w}°, M=${m}°`
}

// 部署阶段映射(数字转文字)
const getDeployStageLabel = (stage: number | undefined): string => {
  if (stage === undefined) return '-'
  const labelMap: Record<number, string> = {
    0: '升轨',
    1: '相位精控',
  }
  return labelMap[stage] || '-'
}

// 部署阶段标签类型
const getDeployStageTagType = (
  stage: number | undefined
): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  if (stage === undefined) return 'info'
  const typeMap: Record<number, 'primary' | 'success' | 'warning' | 'info'> = {
    0: 'primary',
    1: 'warning',
    2: 'success',
  }
  return typeMap[stage] || 'info'
}

const REFRESH_INTERVAL_MS = 10 * 1000

// 获取数据（silent：定时静默刷新，不显示表格 loading，避免每分钟闪烁）
const timeRange = ref<[string, string] | null>(null)

const handleTimeRangeChange = async (
  val: [string, string] | null
) => {
  await fetchData()
}

const fetchData = async (options?: { silent?: boolean }) => {
  const silent = options?.silent === true
  if (!silent) loading.value = true
  try {
    const [startTime, endTime] = timeRange.value ?? []
    const params: { startTime?: string; endTime?: string } = {}
    if (startTime) params.startTime = startTime
    if (endTime) params.endTime = endTime
    const res =
      await satelliteFormationParamApi.satelliteFormationParamControllerFormationParamList(
        params
      )
    if (res.data?.status && res.data.info) {
      const info = res.data.info as SatelliteFormationParamViewVO
      basicSatellite.value = info.basicSatellite as BasicSatelliteVO
      tableList.value = info.satelliteDetailList as BasicSatelliteDetail[]
      return true
    }
  } catch (error) {
    console.error('获取数据失败:', error)
  } finally {
    if (!silent) loading.value = false
  }
}

let pollTimer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  fetchData()
  // 监听刷新事件
  eventbus.$on('refreshFormationParams', () => fetchData())
  pollTimer = setInterval(() => {
    fetchData({ silent: true })
  }, REFRESH_INTERVAL_MS)
})

// 组件卸载时取消订阅
onBeforeUnmount(() => {
  eventbus.$off('refreshFormationParams')
  if (pollTimer != null) {
    clearInterval(pollTimer)
    pollTimer = null
  }
})

// 刷新数据
const handleRefresh = async () => {
  refreshing.value = true
  const status = await fetchData()
  refreshing.value = false
  if (status) {
    ElMessage.success('数据刷新成功')
  }
}

// 导出
const exportEvent = () => {
  const $table = tableRef.value
  if ($table) {
    $table.openExport()
  }
}

const fetchEclipseData = async (row: SatelliteDetailWithId, hour: number) => {
  if (!row?.satelliteId) {
    return
  }
  eclipseLoading.value = true
  try {
    const res: any =
      await AlnesOrbitCalcApi.alnesOrbitCalcControllerGetEclipseData({
        satelliteId: row.satelliteId,
        hour,
      })
    if (res?.data?.status) {
      eclipseDataList.value = Array.isArray(res?.data?.info)
        ? res.data.info
        : []
      return
    }
    ElMessage.warning(res?.data?.message || '获取地影区数据失败')
  } catch (error) {
    console.error('获取地影区数据失败:', error)
    ElMessage.error('获取地影区数据失败')
  } finally {
    eclipseLoading.value = false
  }
}

const getEclipseData = async (row: SatelliteDetailWithId) => {
  eclipseDialogRow.value = row
  eclipseHour.value = 48
  await fetchEclipseData(row, eclipseHour.value)
  eclipseDialogVisible.value = true
}

const handleEclipseHourChange = async (nextHour: number) => {
  const row = eclipseDialogRow.value as SatelliteDetailWithId | null
  if (!row?.satelliteId) return
  const normalizedHour = Math.min(240, Math.max(24, nextHour))
  if (normalizedHour === eclipseHour.value) return
  eclipseHour.value = normalizedHour
  await fetchEclipseData(row, eclipseHour.value)
}

// 点击地面站可见性按钮
const getStationVisibilityData = (row: SatelliteDetailWithId) => {
  stationDialogRow.value = row
  stationDialogVisible.value = true
}

defineExpose({
  updateHeight: () => {},
})
</script>

<style lang="scss" scoped>
.satellite-params-tab {
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding-bottom: 12px;

  .toolbar {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    padding: 10px 0;

    .update-time {
      color: var(--text-placeholder);
      font-size: 13px;
    }

    .time-range-picker {
      width: 460px;
    }
  }

  .basic-satellite-info {
    flex-shrink: 0;
    background-color: var(--fill-light);
    border-radius: 8px;
    margin-bottom: 12px;
    padding: 12px 16px;

    .info-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 8px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--border-lighter);
    }

    .info-content {
      display: flex;
      flex-wrap: wrap;
      gap: 16px 24px;

      .info-item {
        display: flex;
        align-items: center;
        gap: 4px;

        .label {
          color: var(--text-regular);
          font-size: 13px;
        }

        .value {
          color: var(--text-primary);
          font-size: 13px;
        }

        &.orbit-info {
          // flex-basis: 100%;

          .orbit-params {
            font-size: 12px;
            color: var(--text-primary);
          }
        }
      }

      &.empty {
        justify-content: center;
        padding: 8px 0;
      }
    }
  }

  .params-table {
    flex: 1;
    overflow: hidden;

    :deep(.vxe-table--header) {
      .vxe-header--column {
        // background-color: var(--fill-light);
        background-color: var(--page-bg) !important;

        font-weight: 600;
      }

      // 分组标题样式
      .vxe-header--column.col--group {
        background-color: var(--primary-color-9);
        font-size: 14px;
        letter-spacing: 1px;
        border-bottom: 2px solid var(--border-lighter);
      }
    }

    :deep(.vxe-body--column) {
      vertical-align: middle;
    }

    :deep(.vxe-body--row) {
      background-color: var(--vxe-body-row);
    }

    .orbit-params-cell {
      font-size: 12px;
      text-align: left;
      line-height: 1.4;
      white-space: pre-wrap;
      word-break: break-all;
    }

    .relative-params-cell {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .detail-link {
      color: var(--primary-color);
      cursor: pointer;

      &:hover {
        text-decoration: underline;
      }
    }
  }
}

:deep(.vxe-table--render-wrapper) {
  .vxe-table--header-wrapper {
    background-color: var(--tb-bg-page) !important;
    .vxe-table--column {
      border-bottom: 1px solid var(--border-dark);
    }
  }

  // color: var(--text-primary);

  background-color: var(--tb-bg-page) !important;
  .vxe-header--column {
    background-color: var(--tb-bg-page) !important;
  }
  .vxe-table--header-inner-wrapper {
    background-color: var(--tb-bg-page) !important;
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--tb-bg-page) !important;
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
  .vxe-table--column {
    background-color: var(--tb-bg-page) !important;
  }

  .vxe-table--body-wrapper {
    background-color: var(--tb-bg-page) !important;
  }

  .row--hover {
    .vxe-table--column {
      background-color: var(--primary-color-9) !important;
    }
  }
}
</style>
