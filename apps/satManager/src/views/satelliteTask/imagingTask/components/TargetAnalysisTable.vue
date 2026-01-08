<template>
  <div
    class="target-analysis-table"
    v-loading="conflictLoading"
    element-loading-text="正在进行任务冲突检测..."
  >
    <vxe-table
      ref="xTable"
      :data="roughList"
      align="center"
      :height="252"
      show-overflow
      border="none"
      highlight-hover-row
      :row-config="{ height: 48, isHover: true, useKey: true, keyField: 'key' }"
      @cell-mouseenter="cellMouseenterEvent"
      @cell-mouseleave="cellMouseleaveEvent"
      @cell-dblclick="cellDBLClickEvent"
      @edit-closed="editClosedEvent"
      @checkbox-all="selectAllEvent"
      @checkbox-change="selectChangeEvent"
      :tooltip-config="{}"
      :edit-config="{ trigger: 'click', mode: 'cell', showIcon: false }"
      :row-class-name="getRowClassName"
    >
      <vxe-column type="expand" width="40" fixed="left">
        <template #content="{ row }">
          <div class="expand-wrapper">
            <div class="expand-wrapper-title">关联成像任务</div>
            <el-descriptions
              :column="5"
              size="small"
              border
              v-for="item in row.associatedTasks"
              :key="item.key"
            >
              <el-descriptions-item label="类型">
                {{ item.type }}
              </el-descriptions-item>
              <el-descriptions-item label="名称">
                {{ item.name }}
              </el-descriptions-item>
              <el-descriptions-item label="开始时间">
                {{ item.visibleDetail.startTime }}
              </el-descriptions-item>
              <el-descriptions-item label="结束时间">
                {{ item.visibleDetail.endTime }}
              </el-descriptions-item>
              <el-descriptions-item label="时长">
                {{ item.visibleDetail.duration }}s
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </template>
      </vxe-column>
      <vxe-column type="checkbox" width="60" />
      <vxe-column type="seq" title="序号" width="80" />
      <vxe-column
        field="name"
        min-width="120"
        :edit-render="{ autofocus: '.vxe-input--inner' }"
      >
        <template #header>
          <span style="margin-right: 4px">结果名称</span>
          <SvgIcon icon-class="pencil" size="14" />
        </template>
        <template #edit="{ row }">
          <el-input v-model="row.name" link />
        </template>
      </vxe-column>
      <vxe-column title="优先级" width="65">
        <template #default="{ row }">
          {{ row.priority || '-' }}
        </template>
      </vxe-column>
      <vxe-column title="预计开始时间" min-width="210">
        <template #default="{ row }">
          <div
            class="flex items-center justify-center gap-1"
            v-if="row.taskType === '成像任务'"
            v-loading="loadingMap[row.key]"
          >
            <el-button
              type="info"
              size="small"
              plain
              @click.stop="changeSecond(row, 'startTime', 'minus')"
            >
              -1s
            </el-button>
            <el-date-picker
              class="flex-1"
              size="small"
              v-model="row.visibleDetail.startTime"
              type="datetime"
              value-format="YYYY-MM-DD HH:mm:ss"
              placeholder="选择日期时间"
              :clearable="false"
              @change="changeTime($event, row)"
            />

            <el-button
              type="info"
              size="small"
              plain
              @click.stop="changeSecond(row, 'startTime', 'plus')"
            >
              +1s
            </el-button>
          </div>
          <div v-else>{{ row.visibleDetail.startTime || '-' }}</div>
        </template>
      </vxe-column>
      <vxe-column title="预计结束时间" min-width="210">
        <template #default="{ row }">
          <div
            class="flex items-center justify-center gap-1"
            v-if="row.taskType === '成像任务'"
            v-loading="loadingMap[row.key]"
          >
            <el-button
              type="info"
              size="small"
              plain
              @click.stop="changeSecond(row, 'endTime', 'minus')"
            >
              -1s
            </el-button>
            <el-date-picker
              class="flex-1"
              size="small"
              v-model="row.visibleDetail.endTime"
              type="datetime"
              :clearable="false"
              value-format="YYYY-MM-DD HH:mm:ss"
              placeholder="选择日期时间"
              @change="changeTime($event, row)"
            />

            <el-button
              type="info"
              size="small"
              plain
              @click.stop="changeSecond(row, 'endTime', 'plus')"
            >
              +1s
            </el-button>
          </div>
          <div v-else>{{ row.visibleDetail.endTime || '-' }}</div>
        </template>
      </vxe-column>
      <vxe-column title="预计时长" min-width="100">
        <template #default="{ row }">
          {{ row.visibleDetail.duration }}秒
        </template>
      </vxe-column>
      <vxe-column title="升降轨" min-width="120">
        <template #default="{ row }">
          {{ row.visibleDetail.ascendingFlag ? '升轨' : '降轨' }}
        </template>
      </vxe-column>
      <vxe-column title="云量要求 (%)" min-width="85">
        <template #default="{ row }">
          {{ row.cloudData || '-' }}
        </template>
      </vxe-column>
      <vxe-column title="云量 (%)" min-width="75">
        <template #default="{ row }">
          {{
            row.visibleDetail.cloudData
              ? `${row.visibleDetail.cloudData.cloud}%`
              : '-'
          }}
        </template>
      </vxe-column>
      <vxe-column title="开始太阳高度角" min-width="95" field="startAltitude">
        <template #default="{ row }">{{ row.startAltitude || '-' }}</template>
      </vxe-column>
      <vxe-column title="结束太阳高度角" min-width="95" field="endAltitude">
        <template #default="{ row }">{{ row.endAltitude || '-' }}</template>
      </vxe-column>
      <vxe-column title="侧摆要求" min-width="95">
        <template #default="{ row }">{{ row.sideSwayRequire || '-' }}</template>
      </vxe-column>
      <vxe-column min-width="150" title="侧摆角">
        <template #default="{ row }">
          <div
            v-if="row.taskType === '成像任务'"
            v-loading="loadingMap[row.key]"
          >
            <el-input-number
              v-model="row.yawAngle"
              size="small"
              :precision="2"
              :step="1"
              :min="-50"
              :max="50"
              @change="debounceHandleYawAngleChange(row)"
            />
          </div>
        </template>
      </vxe-column>
      <vxe-column
        field="lateralSwingAngleRange"
        title="预估侧摆角"
        width="80"
      />
      <vxe-column title="操作" min-width="120">
        <template #default="{ row }">
          <el-popconfirm
            icon-color="red"
            title="确定删除吗？"
            @confirm="removeResult(row)"
          >
            <template #reference>
              <el-button size="small" type="danger" link>删除</el-button>
            </template>
          </el-popconfirm>
          <el-button
            size="small"
            link
            type="primary"
            @click="showSettingDialog(row)"
          >
            配置
          </el-button>
        </template>
      </vxe-column>
    </vxe-table>
    <!-- 成像任务设置 -->
    <ImagingTaskSetting />
    <!-- 数传详情 -->
    <DataTransmissionTaskSetting />
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import dayjs from 'dayjs'
import { cloneDeep, throttle } from 'lodash-es'

import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'

import { useImagingPlanningStore } from '@/store/modules/imagingPlanning'
import {
  calculatePolygonCoordinates,
  cartesianToDegrees,
} from '@/utils/cesiumUtil'
import eventbus from '@/utils/eventbus'
import { orekitApi, taskPlanApi } from '@/utils/generatedRequest'

import DataTransmissionTaskSetting from './DataTransmissionTaskSetting.vue'
import ImagingTaskSetting from './ImagingTaskSetting.vue'

const appStore = useAppStore()
const imagingPlanningStore = useImagingPlanningStore()

const xTable = ref()
const loadingMap = reactive<Record<string, boolean>>({})
const conflictLoading = ref(false)

const satellite = computed(() => appStore.satellite)
const roughList = computed(() => imagingPlanningStore.roughList)

/**
 * 鼠标移入单元格事件
 */
const cellMouseenterEvent = ({ row }: any) => {
  eventbus.$emit('enterVisibleArea', row)
}

/**
 * 鼠标移出单元格事件
 */
const cellMouseleaveEvent = ({ row }: any) => {
  eventbus.$emit('leaveVisibleArea', row)
}

/**
 * 双击单元格事件
 */
const cellDBLClickEvent = ({ row }: any) => {
  // 预留
}

/**
 * 编辑完成事件
 */
const editClosedEvent = ({ row, column }: any) => {
  const field = column.field as string
  const cellValue = (row as any)[field]
  const key = row.key
  const oldCell: any = roughList.value.find((e: any) => e.key === key)
  if (!oldCell || cellValue === oldCell[field]) return
  oldCell[field] = cellValue
  const newRoughList = cloneDeep(roughList.value)
  imagingPlanningStore.setRoughList(newRoughList)
}

/**
 * 时间改变事件
 */
const changeTime = async (_: any, row: any) => {
  await changeSecond(row, null, 'changeTime')
}

/**
 * 计算时间差（秒）
 */
const calculateDuration = (startTime: string, endTime: string): number => {
  const start = dayjs(startTime)
  const end = dayjs(endTime)
  return end.diff(start, 'second')
}

/**
 * 时间增减一秒
 */
const plusSecond = (time: string, seconds: number): string => {
  return dayjs(time).add(seconds, 'second').format('YYYY-MM-DD HH:mm:ss')
}

/**
 * 结果预计开始时间/结束时间改变触发事件
 * @param row 行数据
 * @param field 改变的是预计开始时间还是预计结束时间，startTime/endTime
 * @param type 增加还是减少或修改时间，plus/minus/changeTime
 */
const changeSecond = async (row: any, field: string | null, type: string) => {
  if (row.yawAngle === undefined) {
    ElMessage.error(`任务${row.name}未配置侧摆角！`)
    return
  }
  loadingMap[row.key] = true
  const newRoughList = cloneDeep(roughList.value)
  const findRow = newRoughList.find((e: any) => e.key === row.key)

  if (!findRow) {
    loadingMap[row.key] = false
    return
  }

  if (type === 'changeTime') {
    // 修改时间时，双向绑定，startTime和endTime已自动更新
  } else if (field) {
    const secToPlus = type === 'plus' ? 1 : -1
    const time = findRow.visibleDetail[field]
    const newTime = plusSecond(time, secToPlus)
    findRow.visibleDetail[field] = newTime
  }

  let durationSec = calculateDuration(
    findRow.visibleDetail.startTime,
    findRow.visibleDetail.endTime
  )
  findRow.visibleDetail.duration = durationSec

  if (durationSec <= 0) {
    ElMessage.error(`任务${row.name}预计任务时长不能小于或等于0！`)
    loadingMap[row.key] = false
    return
  }

  // 接口调用
  try {
    const geoJsonStr = JSON.stringify(getGeoJson(findRow))
    const promise = await orekitApi.orekitControllerAnalyseFovTrack({
      satelliteId: satellite.value?.id || '',
      yawAngle: row.yawAngle,
      target: geoJsonStr,
      scheduledStartTime: row.visibleDetail.startTime,
      scheduledEndTime: row.visibleDetail.endTime,
    })

    if (!promise.data.status) {
      loadingMap[row.key] = false
      return
    }

    delete findRow.visibleDetailChild?.startAreaGeoJson
    delete findRow.visibleDetailChild?.endAreaGeoJson
    delete findRow.visibleDetailChild?.visibleAreaGeoJson
    if (!findRow.visibleDetailChild) {
      findRow.visibleDetailChild = {}
    }
    findRow.visibleDetailChild.visibleAreaGeoJson = promise.data.info

    // 删除entityChildIds
    findRow.entityChildIds?.forEach((id: string) => {
      eventbus.$emit('removeEntityById', id)
    })
    findRow.entityChildIds = []
    imagingPlanningStore.setRoughList(newRoughList)

    // 绘制新的visibleAreaGeoJson区域
    eventbus.$emit('paintRoughChildVisibleAreas', [row.key], true)
    loadingMap[row.key] = false
  } catch (error) {
    loadingMap[row.key] = false
    ElMessage.error('分析失败')
  }
}

/**
 * 删除结果
 */
const removeResult = (row: any) => {
  eventbus.$emit('removeRoughVisibleAreaAndRow', row)
}

/**
 * 全选事件
 */
const selectAllEvent = ({ checked }: any) => {
  if (roughList.value.length === 0) return
  const keys = roughList.value.map((e: any) => e.key)
  if (checked) {
    eventbus.$emit('paintRoughVisibleAreas', keys)
    eventbus.$emit('paintRoughChildVisibleAreas', keys)
  } else {
    eventbus.$emit('removeRoughVisibleAreas', keys)
  }
}

/**
 * 选择框勾选事件，只删除和新增entity，改变表格数据的entityIds和entityChildIds
 */
const selectChangeEvent = ({ checked, row }: any) => {
  // 数传任务不进行处理
  if (row.taskType === '数传任务') return

  if (checked) {
    eventbus.$emit('paintRoughVisibleAreas', [row.key])
    eventbus.$emit('paintRoughChildVisibleAreas', [row.key])
  } else {
    eventbus.$emit('removeRoughVisibleAreas', [row.key])
  }
}

/**
 * 清除目标可见区域图层
 */
const clearVisibleDetailChild = (updateRoughList = true) => {
  let newRoughList = cloneDeep(roughList.value)
  newRoughList.forEach((result: any) => {
    result.entityChildIds?.forEach((id: string) => {
      eventbus.$emit('removeEntityById', id)
    })
    delete result.entityChildIds
  })
  if (updateRoughList) {
    imagingPlanningStore.setRoughList(newRoughList)
  }
}

/**
 * 对侧摆角变更处理函数做防抖处理
 */
const debounceHandleYawAngleChange = throttle((row: any) => {
  handleYawAngleChange(row)
}, 400)

/**
 * 侧摆角变更处理函数
 */
const handleYawAngleChange = async (row: any) => {
  if (row.yawAngle === undefined) {
    ElMessage.error('侧摆角不能为空')
    return
  }

  const rowKey = row.key
  loadingMap[rowKey] = true
  let newRoughList = cloneDeep(roughList.value)
  let result: any = newRoughList.find((e: any) => e.key === rowKey)

  if (!result) {
    loadingMap[rowKey] = false
    return
  }

  const satelliteId = satellite.value?.id

  if (!result.detailedAnalysisTimeRange && result.visibleDetail) {
    const startTime = dayjs(result.visibleDetail.startTime)
      .subtract(60, 'second')
      .format('YYYY-MM-DD HH:mm:ss')
    const endTime = dayjs(result.visibleDetail.endTime)
      .add(60, 'second')
      .format('YYYY-MM-DD HH:mm:ss')
    result.detailedAnalysisTimeRange = [startTime, endTime]
  }

  const scheduledStartTime = result.detailedAnalysisTimeRange[0]
  const scheduledEndTime = result.detailedAnalysisTimeRange[1]
  const geoJsonStr = JSON.stringify(getGeoJson(result))

  try {
    const promise = await orekitApi.orekitControllerAnalyseAreaVisibility({
      satelliteId: satelliteId || '',
      yawAngle: result.yawAngle,
      target: geoJsonStr,
      scheduledStartTime: scheduledStartTime,
      scheduledEndTime: scheduledEndTime,
    })

    if (!promise.data.status) {
      loadingMap[rowKey] = false
      return
    }

    let visibleDetails: any = (promise.data.info as any)?.[satelliteId || '']

    /* 重取一次Store中数据，防止在当前行数据分析过程中其他行数据发生了变化 */
    newRoughList = cloneDeep(roughList.value)
    result = newRoughList.find((e: any) => e.key === rowKey)

    if (!result) {
      loadingMap[rowKey] = false
      return
    }

    if (!visibleDetails || !visibleDetails.length) {
      result.isInvisible = true
      result.visibleDetailChild = null
      ElMessage.error('该区域在指定时间范围内不可见')
    } else {
      result.isInvisible = false
      result.visibleDetailChild = visibleDetails[0]
    }
    result.isDetailedAnalysis = true
    ElMessage.success('精细分析完成！')
    imagingPlanningStore.setRoughList(newRoughList)
    repaintVisibleAreas()
    loadingMap[rowKey] = false
  } catch (error) {
    loadingMap[rowKey] = false
    ElMessage.error('精细分析失败')
  }
}

/**
 * 重绘目标可见区域图层
 */
const repaintVisibleAreas = () => {
  clearVisibleDetailChild()
  /* 过滤出需要绘制可见区域的数据 */
  const checkedList = xTable.value?.getCheckboxRecords() || []
  let paintKeys = checkedList.map((e: any) => e.key)
  /* 绘制可见区域 */
  eventbus.$emit('paintRoughChildVisibleAreas', paintKeys)
}

/**
 * 获取GeoJSON
 */
const getGeoJson = (target: any) => {
  let positions: any[] = []
  if (target.type === 'point') {
    const { longitude, latitude } = cartesianToDegrees(target.positions)
    positions = calculatePolygonCoordinates(longitude, latitude, 10, true)
  } else {
    target.positions.forEach((cartesian3: any) => {
      const { longitude, latitude } = cartesianToDegrees(cartesian3)
      positions.push([longitude, latitude])
    })
  }
  const geoJson = {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [positions],
    },
  }
  return geoJson
}

/**
 * 显示设置对话框
 */
const showSettingDialog = (row: any) => {
  if (row.taskType === '数传任务') {
    // 只有插入数传之后，才会变成数传任务
    eventbus.$emit('showDataTransmissionSetting', row.taskDetail)
  } else {
    eventbus.$emit('showImagingTaskSetting', {
      key: row.key,
      startTime: row.visibleDetail.startTime,
      endTime: row.visibleDetail.endTime,
      description: row.description,
      yawAngle: row.yawAngle,
      pitchAngle: row.taskDetail?.pitchAngle || '',
      headingAngle: row.taskDetail?.headingAngle || '',
      settings: row.taskDetail?.settings,
    })
  }
}

/**
 * 设定数传任务设置
 */
const onDataTransmissionSettingConfirmed = (settings: any) => {
  let { taskRow } = settings
  let newRoughList = cloneDeep(roughList.value)
  /* 查询对应数传任务 */
  let task = newRoughList.find((e: any) => e?.taskDetail?.id === taskRow.id)
  if (!task) return

  /* 设置数传任务设置 */
  task.taskDetail.settings = settings
  task.visibleDetail.startTime = task.taskDetail.startTime =
    settings.taskRow.startTime
  task.visibleDetail.endTime = task.taskDetail.endTime =
    settings.taskRow.endTime
  task.visibleDetail.codeRate = task.taskDetail.codeRate =
    settings.template.codeRate
  task.visibleDetail.duration = task.taskDetail.duration = calculateDuration(
    settings.taskRow.startTime,
    settings.taskRow.endTime
  )
  imagingPlanningStore.setRoughList(newRoughList)
}

/**
 * 设定成像任务设置
 */
const onImagingTaskSettingConfirmed = (settings: any) => {
  let { taskRow } = settings
  let newRoughList = cloneDeep(roughList.value)
  /* 查询对应成像任务 */
  let task = newRoughList.find((e: any) => e.key === taskRow.key)
  if (!task) return

  /* 设置成像任务设置 */
  task.description = settings.taskRow.description
  task.taskDetail = {
    settings: settings,
    startTime: task.visibleDetail.startTime,
    endTime: task.visibleDetail.endTime,
    duration: task.visibleDetail.duration,
    yawAngle: settings.taskRow.yawAngle,
    pitchAngle: settings.taskRow.pitchAngle,
    headingAngle: settings.taskRow.headingAngle,
  }
  imagingPlanningStore.setRoughList(newRoughList)
}

/**
 * 获取行类名
 */
const getRowClassName = ({ row }: any) => {
  let classNames: string[] = []
  if (row.taskType !== '数传任务') {
    classNames.push('imaging-task')
  }
  if (row.taskDetail?.settings) {
    classNames.push('configured-task')
  }
  if (row.conflictResult?.isConflicting) {
    classNames.push('conflicting-task')
  }
  return classNames.join(' ')
}

/**
 * 检测圈次冲突
 * @param taskType 任务类型 '成像任务'|'数传任务'
 */
const checkConflictBatch = async (taskType: string) => {
  conflictLoading.value = true
  /* 等待一会儿，等待图层绘制完毕 */
  await new Promise((resolve) => setTimeout(resolve, 1000))

  /* 封装冲突检测入参 */
  let newRoughList = cloneDeep(roughList.value)
  let conflictPlanBOList: any[] = []
  newRoughList.forEach((result: any) => {
    if (!result.visibleDetail) {
      return
    }
    if (result.taskType === taskType) {
      conflictPlanBOList.push({
        key: result.key,
        type: 3,
        satelliteId: satellite.value?.id,
        startTime: result.visibleDetail.startTime,
        endTime: result.visibleDetail.endTime,
      })
    }
  })

  if (conflictPlanBOList.length === 0) {
    conflictLoading.value = false
    return
  }

  try {
    const promise = await taskPlanApi.taskPlanControllerCheckConflictBatch({
      satelliteId: satellite.value?.id || '',
      conflictPlanBOList: conflictPlanBOList,
    })
    const keyConflictResultMap: any = promise.data.info || {}
    newRoughList.forEach((detailedResult: any) => {
      detailedResult.conflictResult = keyConflictResultMap[detailedResult.key]
    })
    imagingPlanningStore.setRoughList(newRoughList)
  } catch (error) {
    ElMessage.error('冲突检测失败')
  } finally {
    conflictLoading.value = false
  }
}

// 生命周期钩子
onMounted(() => {
  eventbus.$on(
    'onDataTransmissionSettingConfirmed',
    onDataTransmissionSettingConfirmed
  )
  eventbus.$on('onImagingTaskSettingConfirmed', onImagingTaskSettingConfirmed)
  eventbus.$on('checkConflictBatch', checkConflictBatch)

  /* 检测圈次冲突 */
  checkConflictBatch('成像任务')
})

onBeforeUnmount(() => {
  eventbus.$off('onDataTransmissionSettingConfirmed')
  eventbus.$off('onImagingTaskSettingConfirmed')
  eventbus.$off('checkConflictBatch')
})

defineExpose({
  setAllCheckboxRow: (value: boolean) => {
    xTable.value?.setAllCheckboxRow(value)
  },
  getCheckboxRecords: () => {
    return xTable.value?.getCheckboxRecords()
  },
})
</script>

<style lang="scss" scoped>
@import 'vue-cesium/dist/index.css';

.target-analysis-table {
  .vxe-table {
    :deep(.el-input__inner) {
      color: #fff;
      font-size: 12px;
      background-color: #141414;
      border-color: #969899 !important;
      &:hover {
        border-color: lighten(#969899, 10%) !important;
      }
    }

    :deep(.el-input-number__decrease),
    :deep(.el-input-number__increase) {
      background-color: #141414;
      color: #606266;
      border-color: #969899;
    }

    .time-change {
      position: relative;
      width: 100%;
      .time-change-btns {
        position: absolute;
        right: 4px;
        top: 2px;
        width: 32px;
        margin-left: 4px;
        .el-button {
          display: block;
          margin: 0;
          padding: 0px 10px;
          color: #606266;
          background-color: #333435;
          border-radius: 0;
          font-size: 12px;
          &:hover {
            color: #fff;
          }
          &:nth-child(1) {
            border-top-left-radius: 4px;
            border-top-right-radius: 4px;
            margin-bottom: 2px;
          }
          &:nth-child(2) {
            border-bottom-left-radius: 4px;
            border-bottom-right-radius: 4px;
          }
        }
      }
    }

    .vxe-cell {
      .vxe-cell--title {
        color: #fff;
        font-size: 12px;
      }
    }

    :deep(.expand-wrapper) {
      padding: 4px 8px;
      .expand-wrapper-title {
        color: #fff;
        font-size: 12px;
        margin-bottom: 4px;
      }
      .el-descriptions {
        &:nth-child(n + 1) {
          margin-top: -1px;
        }
        .el-descriptions__body,
        table {
          background-color: transparent !important;
          .el-descriptions-item__cell {
            color: #fff;
            background-color: transparent !important;
            border-color: #565656 !important;
          }
        }
      }
    }

    :deep(.vxe-table--expanded) {
      .vxe-table--expand-btn {
        color: #fff !important;
      }
    }

    :deep(.imaging-task) {
      .vxe-table--expanded {
        display: none;
      }
    }

    /* 已设置的任务 */
    :deep(.configured-task) {
      background: rgba($color: #8fbc8f, $alpha: 0.3) !important;
    }

    /* 冲突任务 */
    :deep(.conflicting-task) {
      background: rgba($color: #ffa2a2, $alpha: 0.3) !important;
    }
  }
}
</style>
