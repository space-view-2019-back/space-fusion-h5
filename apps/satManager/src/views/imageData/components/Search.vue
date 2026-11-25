<template>
  <div
    class="search-form flex min-h-[50px] flex-wrap items-center gap-x-4 gap-y-2 rounded-[12px] border border-(--border-dark) bg-(--fill-dark) px-[12px] py-[10px] select-none"
  >
    <FormLabel label="卫星" pickerLabelClass="mr-[12px]">
      <Cascader
        v-model="searchForm.satelliteIds"
        :options="satelliteOptions"
        clearable
        filterable
        placeholder="请选择卫星"
        :props="cascaderProps"
        size="small"
        class="w-[280px]"
        :show-all-levels="false"
        :collapse-tags="true"
        :collapse-tags-tooltip="true"
      />
    </FormLabel>

    <FormLabel label="时间范围" pickerLabelClass="mr-[12px]">
      <DatePicker
        v-model="searchForm.timeRange"
        size="small"
        type="datetimerange"
        :shortcuts="frontAndBackShortcuts"
        range-separator="至"
        start-placeholder="开始时间"
        end-placeholder="结束时间"
        value-format="YYYY-MM-DD HH:mm:ss"
        :default-time="[
          new Date(2000, 1, 1, 0, 0, 0),
          new Date(2000, 1, 1, 23, 59, 59),
        ]"
        class="w-[360px]"
      />
    </FormLabel>

    <FormLabel label="图片ID" pickerLabelClass="mr-[12px]">
      <Input
        v-model="searchForm.imageId"
        placeholder="请输入图片ID"
        clearable
        size="small"
        class="w-[140px]"
      />
    </FormLabel>

    <FormLabel label="是否完整" pickerLabelClass="mr-[12px]">
      <Select
        v-model="searchForm.complete"
        placeholder="全部"
        clearable
        size="small"
        class="select-complete"
      >
        <SelectOption label="完整" :value="true" />
        <SelectOption label="不完整" :value="false" />
      </Select>
    </FormLabel>

    <div class="ml-auto flex gap-2">
      <Button type="primary" size="small" @click="onSearch">查询</Button>
      <Button size="small" @click="onReset">重置</Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { frontAndBackShortcuts } from '@satManager/utils/dateUtils'
import dayjs from 'dayjs'

import { computed, reactive, watch } from 'vue'

import {
  Button,
  Cascader,
  DatePicker,
  FormLabel,
  Input,
  Select,
  SelectOption,
} from '@monorepo/ui'

import { useAppStore } from '@/store'

export interface ImageDataSearchParams {
  satelliteIds: string[]
  startTime: string
  endTime: string
  imageId?: number
  complete?: boolean
}

const SATELLITE_IDS_STORAGE_KEY = 'imageData_satelliteIds'

const emit = defineEmits<{
  search: [params: ImageDataSearchParams]
  reset: [params: ImageDataSearchParams]
}>()

const app = useAppStore()

const cascaderProps = { emitPath: false, multiple: true }

const satelliteOptions = computed(() =>
  app.satelliteGroupCascader.map((group) => ({
    value: group.value,
    label: group.label,
    children: group.children.map((sat) => ({
      ...sat,
      value: sat.id,
    })),
  }))
)

const getDefaultTimeRange = (): [string, string] => [
  dayjs().subtract(7, 'day').format('YYYY-MM-DD HH:mm:ss'),
  dayjs().format('YYYY-MM-DD HH:mm:ss'),
]

const searchForm = reactive<{
  satelliteIds: string[]
  timeRange: string[]
  imageId: string
  complete: boolean | undefined
}>({
  satelliteIds: [],
  timeRange: getDefaultTimeRange(),
  imageId: '',
  complete: undefined,
})

const getAllSatelliteIds = (): string[] => {
  const ids: string[] = []
  for (const group of satelliteOptions.value) {
    for (const sat of group.children || []) {
      if (sat.value != null && sat.value !== '') {
        ids.push(String(sat.value))
      }
    }
  }
  return ids
}

const getFirstSatelliteId = (): string | undefined => {
  for (const group of satelliteOptions.value) {
    const first = group.children?.[0]
    if (first?.value != null && first.value !== '') {
      return String(first.value)
    }
  }
  return undefined
}

const loadStoredSatelliteIds = (): string[] => {
  try {
    const raw = localStorage.getItem(SATELLITE_IDS_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.map(String) : []
  } catch {
    return []
  }
}

const saveSatelliteIds = (ids: string[]) => {
  localStorage.setItem(SATELLITE_IDS_STORAGE_KEY, JSON.stringify(ids))
}

const buildParams = (): ImageDataSearchParams => {
  const imageIdNum = searchForm.imageId ? Number(searchForm.imageId) : undefined
  return {
    satelliteIds: searchForm.satelliteIds || [],
    startTime: searchForm.timeRange?.[0] || '',
    endTime: searchForm.timeRange?.[1] || '',
    imageId:
      imageIdNum !== undefined && !Number.isNaN(imageIdNum)
        ? imageIdNum
        : undefined,
    complete: searchForm.complete,
  }
}

let satelliteInitialized = false

const initSatelliteSelection = () => {
  if (satelliteInitialized || !satelliteOptions.value.length) return

  const allIds = new Set(getAllSatelliteIds())
  if (!allIds.size) return

  const stored = loadStoredSatelliteIds().filter((id) => allIds.has(id))
  if (stored.length) {
    searchForm.satelliteIds = stored
  } else {
    const firstId = getFirstSatelliteId()
    if (!firstId) return
    searchForm.satelliteIds = [firstId]
  }

  satelliteInitialized = true
  emit('search', buildParams())
}

watch(satelliteOptions, initSatelliteSelection, { immediate: true })

watch(
  () => [...searchForm.satelliteIds],
  (ids) => {
    if (!satelliteInitialized) return
    saveSatelliteIds(ids)
  }
)

const onSearch = () => {
  emit('search', buildParams())
}

const onReset = () => {
  searchForm.satelliteIds = []
  searchForm.timeRange = getDefaultTimeRange()
  searchForm.imageId = ''
  searchForm.complete = undefined
  emit('reset', buildParams())
}
</script>

<style scoped lang="scss">
.search-form {
  :deep(.el-input__wrapper) {
    background-color: var(--fill-light);
  }

  :deep(.el-cascader--small) {
    .el-input {
      height: 26px;
    }
  }

  .select-complete {
    width: 140px !important;
  }
}
</style>
