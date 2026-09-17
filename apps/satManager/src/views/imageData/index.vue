<template>
  <div class="flex h-full flex-col">
    <Search @search="handleSearch" @reset="handleReset" />

    <div
      class="mt-[8px] flex-1 overflow-hidden rounded-[8px] border border-(--border-dark) bg-(--fill-dark)"
    >
      <Table :table-data="tableData" :loading="loading" />
      <div class="flex justify-center">
        <Pagination
          v-model:current-page="page.current"
          v-model:page-size="page.size"
          :total="page.total"
          :page-sizes="[10, 20, 50, 100]"
          :background="true"
          size="small"
          @current-change="fetchList"
          @size-change="handleSizeChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { BParamImage } from '@satManager/api/generated/sat-basic/models/bparam-image'
import { paramImageApi } from '@satManager/utils/generatedRequest'
import { queryAuthedSatelliteGroup } from '@common/api/sat-basic/UserModel'

import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Pagination } from '@monorepo/ui'

import { useAppStore } from '@/store'

import Search from './components/Search.vue'
import type { ImageDataSearchParams } from './components/Search.vue'
import Table from './components/Table.vue'

const app = useAppStore()
const route = useRoute()

const loading = ref(false)
const tableData = ref<BParamImage[]>([])
const page = reactive({
  current: 1,
  size: 20,
  total: 0,
})

const searchParams = reactive<ImageDataSearchParams>({
  satelliteIds: [],
  startTime: '',
  endTime: '',
  imageId: undefined,
  complete: undefined,
})

const handleSearch = (params: ImageDataSearchParams) => {
  Object.assign(searchParams, params)
  page.current = 1
  fetchList()
}

const handleReset = (params: ImageDataSearchParams) => {
  Object.assign(searchParams, params)
  page.current = 1
  tableData.value = []
  page.total = 0
}

const handleSizeChange = () => {
  page.current = 1
  fetchList()
}

const fetchList = async () => {
  if (!searchParams.satelliteIds?.length) {
    tableData.value = []
    page.total = 0
    ElMessage.warning('请选择卫星')
    return
  }
  if (!searchParams.startTime || !searchParams.endTime) {
    tableData.value = []
    page.total = 0
    ElMessage.warning('请选择时间范围')
    return
  }

  loading.value = true
  try {
    const res = await paramImageApi.paramImageControllerList({
      satelliteIds: searchParams.satelliteIds,
      startTime: searchParams.startTime,
      endTime: searchParams.endTime,
      imageId: searchParams.imageId,
      complete: searchParams.complete,
      current: String(page.current),
      size: String(page.size),
    })

    if (res.data?.status && res.data?.info) {
      tableData.value = res.data.info.records || []
      page.total = Number(res.data.info.total || 0)
      if (res.data.info.current) {
        page.current = Number(res.data.info.current)
      }
      if (res.data.info.size) {
        page.size = Number(res.data.info.size)
      }
    } else {
      tableData.value = []
      page.total = 0
    }
  } catch (error) {
    console.error('获取图片列表失败:', error)
    tableData.value = []
    page.total = 0
  } finally {
    loading.value = false
  }
}

const fetchSatelliteOptions = async () => {
  try {
    const res = await queryAuthedSatelliteGroup(route.meta.id as string, 8)
    if (res?.status) {
      app.setSatelliteGroup(res.info || {})
    }
  } catch (error) {
    console.error('获取权限卫星选项失败:', error)
  }
}

onMounted(() => {
  fetchSatelliteOptions()
  app.setConstellationPageHeaderVisible(false)
})

onBeforeUnmount(() => {
  app.setConstellationPageHeaderVisible(false)
})
</script>

<style scoped lang="scss"></style>
