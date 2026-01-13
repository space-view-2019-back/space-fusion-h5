<template>
  <div class="flex h-full flex-col">
    <Search
      :data-type-options="dataTypeOptions"
      :status-options="statusOptions"
      @search="handleSearch"
    />

    <div
      class="mt-[8px] flex-1 overflow-hidden rounded-[8px] border border-(--border-dark) bg-(--fill-dark)"
    >
      <Table
        :table-data="tableData"
        :loading="loading"
        :data-type-map="dataTypeMap"
        @handle="onHandle"
        @detail="onDetail"
      />
      <!-- 分页 -->
      <div class="flex justify-center">
        <Pagination
          v-model:current-page="page.current"
          v-model:page-size="page.size"
          :total="page.total"
          :page-sizes="[10, 20, 50, 100]"
          :background="true"
          size="small"
        />
      </div>
    </div>

    <!-- <div
      class="mt-[8px] flex justify-center overflow-hidden rounded-[8px] border border-(--border-dark) bg-(--fill-dark) px-[10px] py-[8px]"
    ></div> -->

    <HandleConfigDialog ref="handleConfigDialogRef" />
    <DetailDialog ref="detailDialogRef" />
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { cloneDeep } from 'lodash-es'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Pagination } from '@monorepo/ui'

import DetailDialog from './components/DetailDialog.vue'
import HandleConfigDialog from './components/HandleConfigDialog.vue'
import Search from './components/Search.vue'
import Table from './components/Table.vue'
import { HandleStatusEnum } from './constants'
import { useDataManagement } from './hooks/useDataManagement'

const app = useAppStore()

const {
  loading,
  satelliteId,
  tableData,
  dataTypeOptions,
  dataTypeMap,
  getTaskDataType,
  getHandleConfigs,
  handleConfigs,
  handleSearch,
  page,
  getData,
} = useDataManagement()

const handleConfigDialogRef = ref<any>(null)
const detailDialogRef = ref<any>(null)

const statusOptions = computed(() => {
  return Object.values(HandleStatusEnum).map((item) => ({
    label: item.label,
    value: item.value,
  }))
})

onMounted(() => {
  app.getSatelliteGroup()
  getTaskDataType()
  app.setConstellationPageHeaderVisible(true)
})

onBeforeUnmount(() => {
  app.setConstellationPageHeaderVisible(false)
})

// watch(
//   satelliteId,
//   (newVal) => {
//     if (newVal) {
//       getHandleConfigs()
//     }
//   },
//   { immediate: true }
// )

const onHandle = (row: any) => {
  if (!handleConfigs.value || handleConfigs.value.length === 0) {
    ElMessage.error('未获取到处理配置！')
    // getHandleConfigs() // Try fetching again
    return
  }

  const configs = cloneDeep(
    handleConfigs.value.filter(
      (config) => String(config.handleType) === String(row.type)
    )
  )

  if (!configs.length) {
    ElMessage.error('该数据文件无对应处理方式！')
    return
  }

  // Validate configs
  let isValid = true
  configs.forEach((config: any) => {
    if (!config.selected) {
      isValid = false
      config.selected = []
    }
    config.options &&
      config.options.forEach((option: any) => {
        if (!option.selected) {
          isValid = false
          option.selected = []
        }
      })
  })

  if (!isValid) {
    ElMessage.warning(
      '数据解析配置可能存在问题（缺少selected字段），已自动补全'
    )
  }

  handleConfigDialogRef.value.open(row, configs)
}

const onDetail = (row: any) => {
  detailDialogRef.value.open(row, dataTypeMap.value)
}
</script>

<style scoped lang="scss"></style>
