<template>
  <Dialog
    v-model:visible="isVisible"
    title="数传任务选择"
    :close-on-click-modal="false"
    class="task-planning-dialog"
    append-to-body
  >
    <el-form :inline="true" class="mb-4">
      <el-form-item label="地面站:">
        <el-select
          v-model="condition.stations"
          multiple
          collapse-tags
          clearable
          value-key="id"
          placeholder="请选择待分析地面站"
          style="width: 300px"
        >
          <el-option
            v-for="item in option.stations"
            :key="item.id"
            :label="item.name"
            :value="item"
          >
            <span style="float: left">{{ item.name }}</span>
            <span style="float: right; font-size: 13px">
              {{ item.provider ? item.provider.name : '未知' }}
            </span>
          </el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="规划时间:">
        <el-date-picker
          v-model="condition.taskTime"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          value-format="YYYY-MM-DD HH:mm:ss"
          style="width: 400px"
        />
      </el-form-item>
    </el-form>

    <div class="flex-1 overflow-hidden" ref="tableContainer">
      <vxe-table
        ref="tableRef"
        :data="table.data"
        :height="tableHeight"
        :row-config="{ keyField: 'id' }"
        :row-class-name="markTask"
        border
        show-overflow
        align="center"
      >
        <vxe-column type="seq" title="序号" width="60" />
        <vxe-column title="任务类型" min-width="70">
          <template #default="{ row }">
            {{ row.taskType }}
          </template>
        </vxe-column>
        <vxe-column title="运营商" min-width="70">
          <template #default="{ row }">
            {{ row.targetProvider }}
          </template>
        </vxe-column>
        <vxe-column field="periodNum" title="圈号" min-width="70" />
        <vxe-column field="targetName" title="地面站名称" min-width="100" />
        <vxe-column field="startTime" title="开始时间" min-width="135" />
        <vxe-column field="endTime" title="结束时间" min-width="135" />
        <vxe-column title="持续时间(min)" width="100">
          <template #default="{ row }">
            <p>{{ row.duration?.toFixed(2) }}</p>
          </template>
        </vxe-column>
        <vxe-column title="最低仰角" min-width="70">
          <template #default="{ row }">
            <p>{{ row.minElevation?.toFixed(2) }}</p>
          </template>
        </vxe-column>
        <vxe-column title="最高仰角" min-width="70">
          <template #default="{ row }">
            <p>{{ row.maxElevation?.toFixed(2) }}</p>
          </template>
        </vxe-column>
        <vxe-column title="操作" min-width="140">
          <template #default="{ row }">
            <Button type="primary" size="small" @click="onTaskSelected(row)">
              选择
            </Button>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { useElementSize } from '@vueuse/core'

import { computed, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog } from '@monorepo/ui'
import { getRandomId } from '@monorepo/utils'

import { CheckConflictPlanBOTypeEnum } from '@/api/generated/sat-basic'
import { useImagingPlanningStore } from '@/store/modules/imagingPlanning'
import { orekitApi, stationApi, taskPlanApi } from '@/utils/generatedRequest'

const appStore = useAppStore()
const imagingPlanningStore = useImagingPlanningStore()

const isVisible = ref(false)
const tableContainer = ref<HTMLElement>()
const { height: tableHeight } = useElementSize(tableContainer)
const tableRef = ref()
const associatedTasks = ref<any[]>([])

const condition = ref({
  stations: [] as any[],
  taskTime: [] as string[],
})

const option = ref({
  stations: [] as any[],
})

const table = ref({
  data: [] as any[],
})

const satellite = computed(() => appStore.satellite)
const roughList = computed(() => imagingPlanningStore.roughList)

/**
 * 显示对话框
 */
const showDialog = (tasks: any[]) => {
  isVisible.value = true
  associatedTasks.value = tasks || []
  getStationOptions()
  table.value.data = []
  condition.value = {
    stations: [],
    taskTime: [],
  }
}

/**
 * 获取数传可用地面站
 */
const getStationOptions = async () => {
  if (!satellite.value?.id) return

  try {
    const response = await stationApi.stationControllerSelectList({
      functions: '数传',
      satelliteIds: [satellite.value.id],
    })
    if (response.data.status && response.data.info) {
      // 将分组数据扁平化
      const stations: any[] = []
      response.data.info.forEach((group: any) => {
        if (group.stationList) {
          stations.push(...group.stationList)
        }
      })
      option.value.stations = stations
    }
  } catch (error) {
    console.error('获取地面站列表失败', error)
    ElMessage.error('获取地面站列表失败')
  }
}

/**
 * 数传可见性分析
 */
const analyseStationVisibility = async () => {
  const { stations, taskTime } = condition.value

  if (!satellite.value?.id || !stations.length || taskTime.length !== 2) {
    return
  }

  try {
    const response = await orekitApi.orekitControllerAnalyseStationVisibility({
      satelliteId: satellite.value.id,
      stations: stations,
      startTime: taskTime[0],
      endTime: taskTime[1],
    })

    if (!response.data.status) {
      ElMessage.error(
        `数传可见性分析异常，原因：${response.data.msg || '未知错误'}`
      )
      return
    }

    if (response.data.info) {
      table.value.data = response.data.info.map((item: any) => ({
        ...item,
        id: getRandomId(),
      }))
    }
  } catch (error) {
    console.error('数传可见性分析失败', error)
  }
}

/**
 * 数传任务冲突检测
 */
const checkConflictBatch = async (data: any[]) => {
  if (!satellite.value?.id) return {}

  const checkConflictPlans = data.map((e) => {
    let type: CheckConflictPlanBOTypeEnum = CheckConflictPlanBOTypeEnum.ANY
    if (e.taskType === '测控') {
      type = CheckConflictPlanBOTypeEnum.TELEMETRY_PLAN
    } else if (e.taskType === '数传') {
      type = CheckConflictPlanBOTypeEnum.DATA_TRANSMISSION_TASK
    } else if (e.taskType === '成像') {
      type = CheckConflictPlanBOTypeEnum.IMAGING_TASK
    }
    return {
      key: e.id,
      type: type,
      satelliteId: satellite.value!.id,
      stationId: e.targetId || e.targetName,
      startTime: e.startTime,
      endTime: e.endTime,
    }
  })

  try {
    const response = await taskPlanApi.taskPlanControllerCheckConflictBatch({
      satelliteId: satellite.value.id,
      conflictPlanBOList: checkConflictPlans,
    })
    if (response.data.status && response.data.info) {
      return response.data.info
    }
    return {}
  } catch (error) {
    console.error('冲突检测失败', error)
    return {}
  }
}

/**
 * 任务被选中时触发
 */
const onTaskSelected = async (row: any) => {
  /* 数传任务的开始时间应晚于成像最晚结束任务时间 */
  const startTime = row.startTime

  if (!associatedTasks.value || associatedTasks.value.length === 0) {
    ElMessage.error('未找到关联的成像任务')
    return
  }

  const latestImagingTimeObj = associatedTasks.value.reduce(
    (latest, current) => {
      return new Date(current.visibleDetail?.endTime) >
        new Date(latest.visibleDetail?.endTime)
        ? current
        : latest
    },
    associatedTasks.value[0]
  )

  const latestImagingTime = latestImagingTimeObj.visibleDetail?.endTime

  if (
    latestImagingTime &&
    new Date(startTime).getTime() < new Date(latestImagingTime).getTime()
  ) {
    ElMessage.error(
      `数传任务开始时间${startTime}应晚于最晚成像任务结束时间"${latestImagingTime}"！`
    )
    return
  }

  /* 插入数据任务 */
  isVisible.value = false
  ElMessage.success('数传任务插入成功！')

  const data: any = {
    key: getRandomId(),
    type: '数传任务', // 保持与原有数据一致
    name: `${row.targetProvider?.name}_${row.targetName}`,
    positions: [], // RoughFeature 必需字段
    taskType: '数传任务',
    visibleDetail: {
      startTime: startTime,
      endTime: row.endTime,
      duration: Math.floor(Number(row.duration) * 60), // convert min to sec
    },
    taskDetail: row,
    associatedTasks: associatedTasks.value,
  }

  // 插入到 roughList
  const newRoughList = [...roughList.value, data]
  imagingPlanningStore.setRoughList(newRoughList)
}

/**
 * 标记任务行样式
 */
const markTask = ({ row }: { row: any }) => {
  if (row.conflictResult?.isConflicting) {
    return 'conflicting-task'
  }
  return ''
}

// 监听条件变化，自动进行可见性分析和冲突检测
watch(
  () => [condition.value.stations, condition.value.taskTime],
  async () => {
    const { stations, taskTime } = condition.value

    if (!stations.length || taskTime.length !== 2) {
      table.value.data = []
      return
    }

    /* 可见性分析 */
    await analyseStationVisibility()

    /* 数传冲突判断 */
    if (table.value.data.length > 0) {
      const conflictResultMap: Record<string, any> = await checkConflictBatch(
        table.value.data
      )

      /* 冲突结果赋值 */
      table.value.data.forEach((item: any) => {
        item.conflictResult = conflictResultMap[item.id] || null
      })
    }
  },
  { deep: true }
)

defineExpose({
  showDialog,
})
</script>

<style scoped lang="scss">
.conflicting-task {
  background: #ffa2a2 !important;
}

.tag-blue {
  display: inline-block;
  $likeBlue: #28aef3;
  padding: 2px 4px;
  color: $likeBlue;
  line-height: 18px;
  background: rgba($color: $likeBlue, $alpha: 0.12);
  border: 1px solid $likeBlue;
  border-radius: 4px;
}

.tag-green {
  display: inline-block;
  $likeGreen: #a9dfd8;
  padding: 2px 4px;
  color: $likeGreen;
  line-height: 18px;
  background: rgba($color: $likeGreen, $alpha: 0.12);
  border: 1px solid $likeGreen;
  border-radius: 4px;
}
</style>

<style lang="scss">
.task-planning-dialog {
  width: max(90%, 1500px) !important;
  margin-top: 10vh !important;

  .el-dialog__body {
    display: flex;
    flex-direction: column;
    padding: 20px;
    height: calc(80vh - 140px);
    overflow: hidden;
  }
}
</style>
