<template>
  <div class="search-bar-container">
    <div class="flex h-full flex-wrap items-center gap-y-2">
      <span class="mr-4 font-bold">查询条件：</span>
      <span class="mr-2">用户</span>
      <Cascader
        v-model="queryParams.userId"
        :options="userStore.userList"
        filterable
        clearable
        :show-all-levels="false"
        placeholder="请选择用户"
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
        v-auth="['新增或编辑', route]"
      >
        <Button size="small" :loading="importLoading" :icon="Upload">
          导入Excel
        </Button>
      </el-upload>

      <Button
        size="small"
        type="warning"
        :disabled="!hasSelected"
        @click="handleBatchUpdate"
        v-auth="['新增或编辑', route]"
      >
        批量修改专业组
      </Button>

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

import { getAllTechGroupListApi } from '@/api/techGroup'
import { importExcelUserTechGroupApi } from '@/api/userTechGroup'
import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

const userStore = useUserStore()
const route = useRoute()

const uploadRef = ref()
const importLoading = ref(false)
const techGroupOptions = ref<{ label: string; value: number }[]>([])

const queryParams = reactive({
  userId: undefined as number | undefined,
  techGroupId: undefined as number | undefined,
})

const hasSelected = ref(false)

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
    const res = await importExcelUserTechGroupApi(file)
    if (res.status) {
      ElMessage.success('导入成功')
      eventbus.$emit('queryUserTechGroup', { ...queryParams })
    }
  } finally {
    importLoading.value = false
    uploadRef.value?.clearFiles()
  }
  return false
}

function handleBatchUpdate() {
  eventbus.$emit('openBatchUpdateDialog')
}

function handleBatchDelete() {
  eventbus.$emit('triggerBatchDelete')
}

watch(
  queryParams,
  () => {
    const userId = Array.isArray(queryParams.userId)
      ? queryParams.userId[queryParams.userId.length - 1]
      : queryParams.userId
    queryParams.userId = userId
    console.log(queryParams)
    eventbus.$emit('queryUserTechGroup', { ...queryParams })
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
