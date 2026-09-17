<template>
  <div class="transit-information-table">
    <TitleBox
      iconUrl="transit3"
      titleCn="测控圈次信息"
      titleEn="Ground Station"
    />
    <vxe-grid
      ref="vxeGridRef"
      v-bind="gridOptions"
      :row-class-name="getRowClassName"
      @cell-click="cellClickEvent"
      :height="height"
      :scrollY="{ enabled: true, gt: 20 }"
    >
      <template #satName="{ row }">
        {{ row.satelliteName }}
      </template>
      <template #satNameFilter="{ $panel, column }">
        <template v-for="(option, index) in column.filters" :key="index">
          <input
            class="my-input"
            type="type"
            v-model="option.data"
            @input="$panel.changeOption($event, !!option.data, option)"
            @keyup.enter="$panel.confirmFilter()"
            placeholder="按回车确认筛选"
          />
        </template>
      </template>
      <template #progress="{ row }">
        <div class="progress">
          <el-progress
            :key="row.id"
            :text-inside="true"
            :stroke-width="9"
            :percentage="getPercentage(row)"
            :class="getClass(row)"
          />
          <span class="transit-time">{{ getTimeDesc(row) }}</span>
        </div>
      </template>
    </vxe-grid>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import type { VxeGridInstance } from 'vxe-table'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { getRandomId, sleep } from '@monorepo/utils'

import { useMonitorCenterStore } from '@/store/modules/monitorCenter'
import eventbus from '@/utils/eventbus'
import { telemetryPlanApi } from '@/utils/generatedRequest'

import TitleBox from '../TitleBox.vue'

const route = useRoute()

interface Satellite {
  cnName: string
}

interface PlanRow {
  id: string
  satellite: Satellite
  scheduledStartTime: string
  scheduledEndTime: string
  actualStartTime?: string
  actualEndTime?: string
  stationInfo: string
  betweenMinutes: number
  [key: string]: any
}

interface Props {
  height?: number
}

const props = withDefaults(defineProps<Props>(), {
  height: 0,
})

const vxeGridRef = ref<VxeGridInstance>()
const monitorCenterStore = useMonitorCenterStore()
const isAutoFocus = ref(true) // 是否自动聚焦
const autoFocusTimeoutId = ref<ReturnType<typeof setTimeout> | null>(null) // 自动启用聚焦功能的定时器
const isExit = ref(false)
const selectedRow = ref<PlanRow | null>(null) // 选中的卫星所在行

const satelliteIds = computed(() => monitorCenterStore.satelliteIds)

const gridOptions = ref<any>({
  class: 'table-control',
  showOverflow: true,
  border: 'none',
  align: 'center',
  showHeaderOverflow: true,
  rowConfig: {
    useKey: true,
  },
  columns: [
    {
      type: 'seq',
      title: '序号 ',
      width: 100,
    },
    {
      field: 'name',
      title: '卫星',
      className: 'sat-name',
      slots: {
        default: 'satName',
        filter: 'satNameFilter',
      },
      filters: [{ data: '' }],
      filterMethod: ({ option, row }: { option: any; row: PlanRow }) => {
        return row.satellite.cnName.includes(option.data)
      },
    },
    {
      field: 'scheduledStartTime',
      title: '计划开始时间',
      className: 'row-transiting',
    },
    { field: 'scheduledEndTime', title: '计划结束时间' },
    { field: 'stationInfo', title: '地面站' },
    {
      field: 'progress',
      title: '距离过境',
      minWidth: 180,
      slots: {
        default: 'progress',
      },
    },
  ],
  data: [],
})

/**
 * 获取已过境/未过境时间
 */
const getTimeDesc = (row: PlanRow) => {
  if (row.betweenMinutes < 0) {
    return `超时未过境`
  }

  if (row.actualEndTime) {
    return `已过境${row.betweenMinutes}分钟`
  } else if (row.actualStartTime) {
    return '正在过境'
  } else {
    return `距离过境${row.betweenMinutes}分钟`
  }
}

const getClass = (row: PlanRow) => {
  if (row.betweenMinutes < 0) {
    return 'row-overtime-transit'
  }
  if (!row.actualEndTime && row.actualStartTime) {
    return 'row-transiting'
  } else if (!row.actualEndTime && !row.actualStartTime) {
    return 'row-no-transit'
  }
  return ''
}

const id = ref('')
const getTelemetryPlanTotal = async () => {
  const _id = getRandomId()
  id.value = _id
  while (!isExit.value && id.value === _id) {
    if (!satelliteIds.value?.length) {
      gridOptions.value.data = []
      selectedRow.value = null
      eventbus.$emit('setSelectedSatellite', null)
      await sleep(1000 * 3)
      continue
    }

    const promise =
      await telemetryPlanApi.telemetryPlanControllerGetTelemetryPlanTotal({
        satelliteIds: satelliteIds.value,
        menuId: route.meta.id,
      } as any)
    if (promise?.data?.status) {
      // @ts-ignore
      const planList = promise.data.info.planList || []
      if (planList.length === 0) {
        selectedRow.value = null
        gridOptions.value.data = []
        eventbus.$emit('setSelectedSatellite', null)
        await sleep(1000 * 3)
        continue
      }
      let alternativeRow: any | null = null
      planList.forEach((e) => {
        // @ts-ignore
        if (!alternativeRow && e.betweenMinutes > 0 && !e.actualEndTime) {
          alternativeRow = e
        }
        if (selectedRow.value) {
          /* 如果已经选择卫星, 刷新selectedRow最新数据 */
          if (e.id === selectedRow.value.id) {
            selectedRow.value = e as any
          }
        } else {
          /* 初始化时，selectedRow为空，默认选中正在过境的卫星，如果没有就选择即将过境的卫星 */
          if (alternativeRow) {
            selectedRow.value = alternativeRow
            eventbus.$emit('setSelectedSatellite', selectedRow.value)
          }
        }
      })
      /* 如果循环结束，没有找到e.id === selectedRow.value.id，则使用替补或最后一个子元素代替 */
      if (!selectedRow.value) {
        if (alternativeRow) {
          selectedRow.value = alternativeRow
        } else if (planList.length > 0) {
          selectedRow.value = planList[planList.length - 1] as any
        }
      }
      eventbus.$emit('setSelectedSatellite', selectedRow.value)
      gridOptions.value.data = planList
    }
    await sleep(1000 * 3)
  }
}

watch(
  () => satelliteIds.value,
  () => {
    getTelemetryPlanTotal()
  }
)

/**
 * 获取百分比
 */
const getPercentage = (row: PlanRow) => {
  if (row.betweenMinutes < 0) {
    return 0
  }
  if (row.actualEndTime) {
    return 100
  } else if (row.actualStartTime) {
    const actualStartTimeStamp = dayjs(row.actualStartTime)
    const actualTimeDiff = dayjs().diff(actualStartTimeStamp, 'second')
    const scheduledStartTimeStamp = dayjs(row.scheduledStartTime)
    const scheduledEndTimeStamp = dayjs(row.scheduledEndTime)
    const scheduleTimeDiff = scheduledEndTimeStamp.diff(
      scheduledStartTimeStamp,
      'second'
    )
    const percentage = Math.floor((actualTimeDiff / scheduleTimeDiff) * 100)
    if (percentage > 100) {
      return 100
    } else if (percentage > 0) {
      return percentage
    } else {
      return 0
    }
  } else {
    return 0
  }
}

/**
 *  自动聚焦到正在过境（或未过境）上方2行
 */
const scrollToRow = async () => {
  /* 获取表格行高 */
  const tableRow = document.querySelector('.vxe-table--body tr')
  const rowHeight = tableRow?.getBoundingClientRect().height
  if (!rowHeight) {
    await sleep(300)
    await scrollToRow()
    return
  }
  const findIndex = gridOptions.value.data?.findIndex(
    (row: PlanRow) => row.id === selectedRow.value?.id
  )
  if (findIndex !== undefined && findIndex !== -1) {
    const scrollHeight = Math.max(rowHeight * (findIndex - 2), 0)
    vxeGridRef.value?.scrollTo(0, scrollHeight)
  }
}

const autoScrollToRow = async () => {
  while (!isExit.value) {
    if (isAutoFocus.value) {
      await scrollToRow()
    }
    await sleep(1000 * 10)
  }
}

/**
 * 鼠标滚动发送进度栏时自动暂停
 */
const handleWheel = () => {
  isAutoFocus.value = false
  if (autoFocusTimeoutId.value) {
    /* 暂停自动聚焦 */
    clearTimeout(autoFocusTimeoutId.value)
    autoFocusTimeoutId.value = null
  }
  /* 开始自动聚焦启用计时器 */
  autoFocusTimeoutId.value = setTimeout(() => {
    /* 启用自动聚焦 */
    isAutoFocus.value = true
  }, 5000)
}

const smartSuspendAutoFocus = () => {
  const gridElement = document.querySelector('.vxe-grid')
  if (gridElement) {
    gridElement.addEventListener('wheel', handleWheel)
  }
}

/**
 * 获取行样式, 设置正在过境的行
 */
const getRowClassName = ({ row }: { row: PlanRow }) => {
  const classNames: string[] = []
  if (row.id === selectedRow.value?.id) {
    classNames.push('active-row')
  }
  if (row.actualStartTime && !row.actualEndTime) {
    classNames.push('transiting-row')
  }
  return classNames.join(' ')
}

const cellClickEvent = ({ row }: { row: PlanRow }) => {
  selectedRow.value = row
  eventbus.$emit('setSelectedSatellite', row)
}

onMounted(() => {
  /* 获取圈次信息统计 */
  getTelemetryPlanTotal()
  autoScrollToRow()
  smartSuspendAutoFocus()
})

onBeforeUnmount(() => {
  isExit.value = true
  // 清理事件监听器和定时器
  const gridElement = document.querySelector('.vxe-grid')
  if (gridElement) {
    gridElement.removeEventListener('wheel', handleWheel)
  }
  if (autoFocusTimeoutId.value) {
    clearTimeout(autoFocusTimeoutId.value)
  }
})
</script>

<style lang="scss" scoped>
.transit-information-table {
  flex: 1;
  margin-right: 16px;
  :deep(.title-box) {
    height: 37px;
    padding-top: 0;
    .title-box-content {
      margin-left: 0;
      .svg-icon {
        width: 24px !important;
        height: 24px !important;
        padding: 0px;
        border-radius: 0;
        background: none;
      }
      .title-cn {
        left: 24px;
        top: -7px;
      }
      .title-en {
        left: 24px;
        top: 14px;
      }
    }
  }
  /* 进度条 */
  .progress {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    :deep(.el-progress) {
      flex: 1;
      margin-right: 12px;
    }
    .transit-time {
      width: 120px;
    }
    :deep(.el-progress-bar__inner) {
      line-height: 8px;
      background: linear-gradient(
        270deg,
        #ffffff 0%,
        rgba(255, 255, 255, 0) 146.61%
      );
    }
    :deep(.el-progress-bar__innerText) {
      position: relative;
      font-size: 12px;
      transform: scale(0.83);
      font-weight: 700;
      font-family: 'Open Sans';
      color: #111 !important;
      vertical-align: unset;
    }
    :deep(.el-progress-bar__outer) {
      background-color: #4c4c4c !important;
    }
  }
  // table
  :deep(.vxe-table--header-wrapper) {
    background-color: transparent !important;
    .vxe-header--row {
      color: #fff;
      font-size: 14px;
      font-weight: 400 !important;
      font-family: 'Microsoft YaHei';
    }
    .vxe-table--header-border-line {
      display: block;
      border-color: #5d5d5d;
    }
  }
  :deep(.vxe-table--render-wrapper) {
    background-color: transparent !important;
    .vxe-table--main-wrapper {
      background-color: transparent !important;
    }
  }

  :deep(.vxe-table--body-wrapper) {
    background-color: transparent;
    .vxe-table--body {
      background-color: transparent;
      .vxe-body--row {
        font-size: 12px;
        color: #fff;
        font-family: 'Microsoft YaHei';
        background-color: transparent;
        cursor: pointer;
      }
      .transiting-row {
        color: rgb(255, 141, 26);
      }
      .active-row {
        position: relative;
        &::after {
          content: '';
          position: absolute;
          left: 2px;
          top: 2px;
          width: calc(100% - 4px);
          height: calc(100% - 4px);
          border: 1px solid #969899;
          z-index: 1;
        }
      }
    }
  }
  :deep(.vxe-table--border-line) {
    border-color: #5d5d5d;
  }
  :deep(.vxe-table--render-default) {
    color: #a1a1a1;
  }
  :deep(.vxe-table--filter-wrapper) {
    background: #333;
    .my-input {
      color: #fff;
      border: none;
      background: #222;
    }
    .vxe-table--filter-footer {
      border: none;
      button {
        color: #fff;
      }
    }
  }
}
</style>

<style lang="scss">
.table-control {
  .vxe-table--body-wrapper {
    scrollbar-width: 0 !important;
    &::-webkit-scrollbar {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
    }
  }
}
</style>
