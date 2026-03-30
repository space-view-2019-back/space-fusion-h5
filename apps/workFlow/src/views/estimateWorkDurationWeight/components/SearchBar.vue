<template>
  <div class="search-bar-container">
    <div class="flex h-full flex-wrap items-center gap-y-2">
      <span class="mr-4 font-bold">查询条件：</span>
      <span class="mr-2">型号</span>
      <Cascader
        v-model="queryParams.styleId"
        :options="styleOptions"
        filterable
        clearable
        :show-all-levels="false"
        placeholder="请选择型号"
        style="width: 180px"
      />
      <span class="mr-2 ml-4">工作类型</span>
      <SelectV2
        v-model="queryParams.workType"
        :options="WORK_TYPE_OPTIONS"
        filterable
        clearable
        placeholder="请选择工作类型"
        style="width: 180px"
      />
      <span class="mr-2 ml-4">专业组</span>
      <SelectV2
        v-model="queryParams.techGroupId"
        :options="techGroupOptions"
        filterable
        clearable
        placeholder="请选择专业组"
        style="width: 180px"
      />
    </div>

    <div class="ml-auto flex shrink-0 items-center gap-2">
      <Button
        type="primary"
        :icon="Plus"
        size="small"
        @click="handleCreate"
        v-auth="['新增或编辑', route]"
      >
        新增
      </Button>

      <el-upload
        ref="uploadRef"
        :show-file-list="false"
        accept=".xlsx,.xls"
        :before-upload="handleImport"
      >
        <Button size="small" :loading="importLoading" :icon="Upload">
          导入Excel
        </Button>
      </el-upload>

      <Button
        size="small"
        type="danger"
        :disabled="!hasSelected"
        @click="handleBatchDelete"
        v-auth="['删除', route]"
      >
        批量删除
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Plus, Upload } from '@element-plus/icons-vue'

import { onMounted, reactive, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button, Cascader, SelectV2 } from '@monorepo/ui'

import { importExcelExpectedHourWeightedAllocation } from '@/api/estimateWorkDurationWeight'
import { WORK_TYPE_OPTIONS } from '@/api/estimateWorkDurationWeight/types'
import { getAllTechGroupListApi } from '@/api/techGroup'
import { modeListApi } from '@/api/work'
import eventbus from '@/utils/eventbus'

const styleOptions = ref<OptionType[]>([])
const techGroupOptions = ref<{ label: string; value: number }[]>([])
const route = useRoute()

const uploadRef = ref()
const importLoading = ref(false)

const queryParams = reactive({
  styleId: undefined as number | undefined,
  workType: undefined as 'DEVELOP' | 'AIT_FLIGHT' | undefined,
  techGroupId: undefined as number | undefined,
})

const hasSelected = ref(false)

async function loadStyleOptions() {
  const res = await modeListApi()
  if (res.status) {
    styleOptions.value = res.info
  }
}

async function loadTechGroupOptions() {
  const res = await getAllTechGroupListApi()
  if (res.status) {
    techGroupOptions.value = res.info.map((item) => ({
      label: item.techGroup,
      value: item.id,
    }))
  }
}

onMounted(() => {
  loadStyleOptions()
  loadTechGroupOptions()
})

eventbus.$on('selectionChange', (rows: any[]) => {
  hasSelected.value = rows.length > 0
})

function handleCreate() {
  eventbus.$emit('openSaveDialog', null)
}

async function handleImport(file: File) {
  importLoading.value = true
  try {
    const res = await importExcelExpectedHourWeightedAllocation(file)
    if (res.status) {
      ElMessage.success('导入成功')
      eventbus.$emit('refreshWeightTable')
    }
  } finally {
    importLoading.value = false
    uploadRef.value?.clearFiles()
  }
  return false
}

function handleBatchDelete() {
  eventbus.$emit('triggerBatchDelete')
}

watch(
  queryParams,
  () => {
    // 处理级联选择器的值（取最后一级）
    const styleId = Array.isArray(queryParams.styleId)
      ? queryParams.styleId[queryParams.styleId.length - 1]
      : queryParams.styleId
    queryParams.styleId = styleId

    eventbus.$emit('queryWeight', { ...queryParams })
  },
  { deep: true }
)
</script>

<style scoped lang="scss">
.search-bar-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 10px;
  border-bottom: 1px solid var(--fill-darker);
  flex-wrap: wrap;
  gap: 8px;
}
</style>
