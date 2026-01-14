<template>
  <div
    class="search-form flex min-h-[50px] items-center justify-between rounded-[12px] border border-(--border-dark) bg-(--fill-dark) px-[12px] py-[10px] select-none"
  >
    <div class="flex items-center gap-4">
      <!-- 任务类型 -->
      <FormLabel label="任务类型" pickerLabelClass="mr-[12px]">
        <Select
          v-model="taskType"
          placeholder="请选择任务类型"
          class="select-status"
          @change="handleTaskTypeChange"
        >
          <SelectOption
            v-for="item in taskTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </Select>
      </FormLabel>

      <!-- 测站 -->
      <FormLabel label="测站" pickerLabelClass="mr-[12px]">
        <Cascader
          v-model="query.stationIds"
          filterable
          :show-all-levels="false"
          collapse-tags
          :max-collapse-tags="1"
          clearable
          :options="
            stationList.map((item) => ({
              label: item.name,
              value: item.id,
              children: item.stationList?.map((station) => ({
                label:
                  station.name +
                  (station.functionInfo ? `(${station.functionInfo})` : ''),
                value: station.id,
              })),
            }))
          "
          :props="cascaderProps"
          placeholder="请选择测站"
          class="!w-[220px]"
        />
      </FormLabel>

      <!-- 时间范围 -->
      <FormLabel label="规划时间" pickerLabelClass="mr-[12px]">
        <DatePicker
          v-model="query.taskTime"
          type="datetimerange"
          :shortcuts="shortcuts"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          value-format="YYYY-MM-DD HH:mm:ss"
          format="YYYY-MM-DD HH:mm:ss"
          date-format="YYYY-MM-DD HH:mm:ss"
          time-format="HH:mm:ss"
          class="select-status"
        />
      </FormLabel>
    </div>

    <div class="ml-auto flex">
      <Button
        type="primary"
        @click="handleSearch"
        v-auth="['开始分析任务', route, satelliteId]"
      >
        开始分析
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import {
  Button,
  Cascader,
  DatePicker,
  FormLabel,
  Select,
  SelectOption,
} from '@monorepo/ui'

import { BStation, ScreenProviderVo } from '@/api/generated/sat-basic'
import { useAppStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { stationApi } from '@/utils/generatedRequest'

const appStore = useAppStore()
const route = useRoute()
const stationList = ref<ScreenProviderVo[]>([])

const satelliteId = computed(() => appStore.satellite?.id || '')

const taskType = ref<'测控' | '数传'>('测控')

const cascaderProps = {
  multiple: true,
  multipleLimit: 1,
}

const query = reactive<{
  satelliteId: string
  stationIds?: Array<string>
  taskTime?: string[]
}>({
  satelliteId: satelliteId.value,
  stationIds: [],
  taskTime: [],
})

const shortcuts = [
  {
    text: '近1天',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24)
      return [start, end]
    },
  },
  {
    text: '近2天',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 2)
      return [start, end]
    },
  },
  {
    text: '近3天',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 3)
      return [start, end]
    },
  },
  {
    text: '近1周',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
      return [start, end]
    },
  },
  {
    text: '近2周',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 14)
      return [start, end]
    },
  },
]
const getStationList = async (
  satelliteId: string,
  taskType: string = '测控'
) => {
  if (!satelliteId) return
  try {
    const response = await stationApi.stationControllerSelectList({
      satelliteIds: [satelliteId],
      functions: taskType,
    })
    if (response.data.status && response.data.info) {
      stationList.value = response.data.info || []
    }
  } catch (error) {
    console.error('获取测站列表失败', error)
  }
}

const handleTaskTypeChange = () => {
  getStationList(satelliteId.value, taskType.value)
  query.stationIds = []
}

watch(
  satelliteId,
  () => {
    query.stationIds = []
    getStationList(satelliteId.value, taskType.value)
  },
  {
    immediate: true,
  }
)

const taskTypeOptions = [
  { label: '测控', value: '测控' },
  { label: '数传', value: '数传' },
]

const handleSearch = () => {
  if (!query.stationIds?.length) {
    ElMessage.error('请选择测站')
    return
  } else if (!query.taskTime || query.taskTime.length !== 2) {
    ElMessage.error('请选择规划时间')
    return
  }
  const stations: BStation[] = []
  const selectIdList = query.stationIds.map((e) => e[e.length - 1])
  stationList.value.forEach((item) => {
    item.stationList?.forEach((station) => {
      if (selectIdList?.includes(station.id!)) {
        stations.push(station)
      }
    })
  })

  eventbus.$emit('getVisibilityResult', {
    satelliteId: satelliteId.value,
    stations: stations,
    startTime: query.taskTime[0],
    endTime: query.taskTime[1],
  })
}
</script>

<style scoped lang="scss">
.search-form {
  .select-status {
    width: 180px !important;
  }

  .station-select-button {
    justify-content: flex-start;
    text-align: left;
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
  }
}

:deep(.el-dialog) {
  .el-dialog__body {
    height: calc(70vh - 120px);
    overflow: hidden;
    .station-dialog-content {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
  }
}
</style>
