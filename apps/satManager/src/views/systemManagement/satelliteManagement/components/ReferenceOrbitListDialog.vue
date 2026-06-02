<template>
  <Dialog
    title="平根轨道列表"
    v-model:visible="dialogVisible"
    width="100%"
    :before-close="handleClose"
    destroy-on-close
    fullscreen
    class="reference-orbit-dialog"
  >
    <!-- 条件筛选 -->
    <div class="condition-bar">
      <div class="put-item">
        <span class="put-title">卫星选择：</span>
        <el-cascader
          v-model="satelliteIds"
          :options="satelliteCascader"
          :props="cascaderProps"
          collapse-tags
          clearable
          filterable
          style="width: 320px"
        />
      </div>
      <div class="put-item">
        <span class="put-title">时间范围：</span>
        <el-date-picker
          v-model="dateRange"
          type="datetimerange"
          :shortcuts="pickerShortcuts"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD HH:00:00"
          format="YYYY-MM-DD HH:00"
          align="left"
          :clearable="false"
        />
      </div>
      <div class="put-item">
        <span class="put-title">坐标系：</span>
        <el-radio
          v-model="coordinateSystem"
          disabled
          label="J2000"
          size="default"
        >
          J2000
        </el-radio>
        <el-radio v-model="coordinateSystem" label="TOD" size="default">
          TOD
        </el-radio>
      </div>
      <div class="condition-bar-right">
        <div class="put-item">
          <span class="put-title">定时刷新（5分钟刷新一次）：</span>
          <el-checkbox
            v-model="regularRefresh"
            size="default"
            @change="handleRegularRefresh"
          >
            定时刷新
          </el-checkbox>
        </div>
        <el-button
          type="primary"
          plain
          :icon="Download"
          @click="exportData"
          :disabled="meanOrbitList.length === 0"
        >
          导出
        </el-button>
        <el-button
          type="primary"
          :icon="Search"
          @click="handleQuery"
          :loading="loading"
        >
          查询
        </el-button>
      </div>
    </div>
    <div class="dialog__body-orbit-container" ref="orbitTableContainerRef">
      <vxe-table
        ref="satelliteTableRef"
        show-overflow
        :height="tableHeight"
        :loading="loading"
        :data="meanOrbitList"
        :row-config="{ height: 48, isHover: true }"
        :scroll-y="{ enabled: true, gt: 20 }"
        stripe
        align="center"
      >
        <vxe-column type="seq" fixed="left" title="序号" width="80" />
        <vxe-column
          title="卫星名称"
          field="satelliteName"
          fixed="left"
          min-width="120"
          :filters="satelliteNameFilters"
          :filter-method="filterSatelliteNameMethod"
          :filter-recover-method="filterSatelliteNameRecoverMethod"
        >
          <template #filter="{ $panel, column }">
            <template v-for="(option, index) in column.filters" :key="index">
              <input
                class="my-input"
                type="text"
                v-model="option.data"
                @input="$panel.changeOption($event, !!option.data, option)"
                @keyup.enter="$panel.confirmFilter()"
                placeholder="输入卫星名称"
              />
            </template>
          </template>
        </vxe-column>
        <vxe-column field="tleTime" title="TLE更新时间" min-width="160" />
        <vxe-column field="extHours" title="外推时长(h)" min-width="120" />
        <vxe-column field="localTimeDn" title="降交点地方时" min-width="80" />
        <vxe-column
          field="epochTime"
          title="轨道历元(北京时)"
          min-width="160"
        />
        <vxe-column
          field="semiMajorAxis"
          title="平半长轴(km)"
          min-width="120"
        />
        <vxe-column field="eccentricity" title="平偏心率" min-width="90" />
        <vxe-column
          field="inclination"
          title="平轨道倾角(deg)"
          min-width="100"
        />
        <vxe-column field="raan" title="平升交点赤经(deg)" min-width="110" />
        <vxe-column
          field="argOfPerigee"
          title="平近地点辐角(deg)"
          min-width="110"
        />
        <vxe-column field="meanAnomaly" title="平近点角(deg)" min-width="120" />
        <vxe-column
          field="argOfLatitude"
          title="平纬度辐角(deg)"
          min-width="100"
        />
        <vxe-column
          field="nodalPeriod"
          title="平交点周期(sec)"
          min-width="100"
        />
        <vxe-column
          field="apogeeTime"
          title="远地点时刻(北京时)"
          min-width="160"
        />
        <vxe-column
          field="perigeeHeight"
          title="近地点高度(km)"
          min-width="100"
        />
        <vxe-column
          field="apogeeHeight"
          title="远地点高度(km)"
          min-width="100"
        />
        <vxe-column
          field="raanDriftRate"
          title="升交点赤经漂移率(deg/天)"
          min-width="140"
        />
        <vxe-column
          field="argLatDriftRate"
          title="纬度辐角变率(deg/s)"
          min-width="110"
        />
        <vxe-column
          field="relativeArgLat"
          title="相对相位偏差 (deg)"
          min-width="110"
        />
        <vxe-column
          field="relativeRaan"
          title="相对RAAN偏差 (deg)"
          min-width="120"
        />
        <vxe-column title="是否超差" min-width="80">
          <template #default="{ row }">
            <Tag effect="plain" :type="row.outOfBounds ? 'primary' : 'warning'">
              {{ row.outOfBounds ? '是' : '否' }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column field="createAt" title="创建时间" min-width="160" />
        <vxe-column field="updateAt" title="更新时间" min-width="160" />
      </vxe-table>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button type="primary" @click="dialogVisible = false">
          关闭
        </el-button>
      </span>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { Download, Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import dayjs from 'dayjs'
import type { VxeTableInstance } from 'vxe-table'

import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Dialog, Tag } from '@monorepo/ui'

import { useAppStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { orbitApi } from '@/utils/generatedRequest'

// 平根轨道数据接口
interface MeanOrbitData {
  satelliteName?: string
  tleTime?: string
  extHours?: number
  localTimeDn?: string
  epochTime?: string
  semiMajorAxis?: number
  eccentricity?: number
  inclination?: number
  raan?: number
  argOfPerigee?: number
  meanAnomaly?: number
  argOfLatitude?: number
  nodalPeriod?: number
  apogeeTime?: string
  perigeeHeight?: number
  apogeeHeight?: number
  raanDriftRate?: number
  argLatDriftRate?: number
  relativeArgLat?: number
  relativeRaan?: number
  outOfBounds?: boolean
  createAt?: string
  updateAt?: string
}

const app = useAppStore()

const props = defineProps<{
  satelliteCascader?: any[]
}>()

// 对话框相关
const dialogVisible = ref(false)
const loading = ref(false)
const regularRefresh = ref(false)
const coordinateSystem = ref('TOD')

// 表格相关
const satelliteTableRef = ref<VxeTableInstance>()
const orbitTableContainerRef = ref<HTMLDivElement>()
const { height: tableHeight } = useElementSize(orbitTableContainerRef)

// 卫星选择器数据
const satelliteCascader = ref(app.satelliteGroupCascader)

watch(
  () => props.satelliteCascader,
  (value) => {
    satelliteCascader.value = value?.length ? value : app.satelliteGroupCascader
  },
  { immediate: true }
)

// 级联选择器配置
const cascaderProps = {
  multiple: true,
}

// 筛选条件
const satelliteIds = ref<any[]>([])
const dateRange = ref<[string, string]>()

// 日期选择快捷方式
const pickerShortcuts = [
  {
    text: '1天',
    value: () => {
      const end = dayjs()
      const start = dayjs().subtract(1, 'day')
      return [start.toDate(), end.toDate()]
    },
  },
  {
    text: '最近15天',
    value: () => {
      const end = dayjs()
      const start = dayjs().subtract(15, 'day')
      return [start.toDate(), end.toDate()]
    },
  },
  {
    text: '最近一个月',
    value: () => {
      const end = dayjs()
      const start = dayjs().subtract(1, 'month')
      return [start.toDate(), end.toDate()]
    },
  },
  {
    text: '最近三个月',
    value: () => {
      const end = dayjs()
      const start = dayjs().subtract(3, 'month')
      return [start.toDate(), end.toDate()]
    },
  },
]

// 表格数据
const meanOrbitList = ref<MeanOrbitData[]>([])

// 卫星名称筛选
const satelliteNameFilters = ref([{ data: '' }])

const filterSatelliteNameRecoverMethod = ({ option }: any) => {
  option.data = ''
}

const filterSatelliteNameMethod = ({ option, row }: any) => {
  return row.satelliteName?.toLowerCase().includes(option.data.toLowerCase())
}

// 定时器
let timer: number | null = null

// 重置日期范围为最近15天
const resetDateRange = () => {
  const start = dayjs().subtract(15, 'day')
  const end = dayjs()
  dateRange.value = [
    start.format('YYYY-MM-DD HH:00:00'),
    end.format('YYYY-MM-DD HH:00:00'),
  ]
}

// 打开对话框
const openDialog = async () => {
  resetDateRange()
  dialogVisible.value = true
  meanOrbitList.value = []
}

// 关闭对话框
const handleClose = () => {
  clearRefreshTimer()
  regularRefresh.value = false
  dialogVisible.value = false
  satelliteIds.value = []
  meanOrbitList.value = []
}

// 查询数据
const handleQuery = async () => {
  if (!satelliteIds.value?.length) {
    ElMessage.error('请选择卫星')
    meanOrbitList.value = []
    return
  }
  if (!dateRange.value || dateRange.value.length !== 2) {
    ElMessage.error('请选择时间范围')
    meanOrbitList.value = []
    return
  }

  loading.value = true
  try {
    const satelliteIdList = satelliteIds.value.map((e) => e[e.length - 1])
    const [startTime, endTime] = dateRange.value

    const { data } = await orbitApi.orbitControllerMeanOrbitList({
      satelliteIds: satelliteIdList,
      startTime,
      endTime,
    })

    if (data.status) {
      ElMessage.success('查询成功')
      // 处理返回数据，添加是否超差标签
      meanOrbitList.value = data.info as MeanOrbitData[]
    } else {
      ElMessage.error(data.msg || '查询失败')
      meanOrbitList.value = []
    }
  } catch (error: any) {
    ElMessage.error(error.message || '查询失败')
    meanOrbitList.value = []
  } finally {
    loading.value = false
  }
}

// 导出数据
const exportData = () => {
  satelliteTableRef.value?.exportData()
}

// 创建定时刷新定时器
const createRefreshTimer = () => {
  ElMessage.success('定时刷新功能已开启')
  clearRefreshTimer()
  timer = window.setInterval(
    () => {
      handleQuery()
    },
    5 * 60 * 1000
  ) // 5分钟刷新一次
}

// 清除定时刷新定时器
const clearRefreshTimer = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
    ElMessage.success('定时刷新功能已关闭')
  }
}

// 处理定时刷新切换
const handleRegularRefresh = () => {
  if (regularRefresh.value) {
    createRefreshTimer()
  } else {
    clearRefreshTimer()
  }
}

// 监听事件
onMounted(() => {
  eventbus.$on('openReferenceOrbitListDialog', openDialog)
})

onBeforeUnmount(() => {
  clearRefreshTimer()
  eventbus.$off('openReferenceOrbitListDialog')
})
</script>

<style lang="scss" scoped>
.reference-orbit-dialog {
  :deep(.el-dialog__body) {
    display: flex;
    flex-direction: column;
    height: calc(100vh - 120px);
    overflow: hidden;

    .condition-bar {
      min-height: 48px;
      display: flex;
      align-items: center;
      margin-bottom: 16px;
      flex-wrap: wrap;
      gap: 8px;

      .condition-bar-right {
        margin-left: auto;
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
    }

    .put-item {
      display: flex;
      align-items: center;

      .put-title {
        margin-right: 8px;
        white-space: nowrap;
      }
    }

    .dialog__body-orbit-container {
      flex: 1;
      overflow: hidden;
    }
  }
}

:deep(.vxe-table--body-wrapper) {
  scrollbar-width: thin !important;
}
</style>
