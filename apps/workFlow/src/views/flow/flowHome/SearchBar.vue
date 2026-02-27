<template>
  <div class="flex h-[48px] items-center">
    <div class="flex h-full items-center">
      <span class="font-bold">查询条件：</span>
      <span class="mr-2 ml-6">型号</span>
      <Cascader
        v-model="queryParams.style"
        :options="modelOptions"
        :show-all-levels="false"
        filterable
        clearable
      />
      <span class="mr-2 ml-6">专业组</span>
      <SelectV2
        style="width: 180px"
        v-model="queryParams.techGroup"
        :options="proGroupOptions"
        filterable
        clearable
      />
      <span class="mr-2 ml-6">状态</span>
      <SelectV2
        style="width: 180px"
        v-model="queryParams.status"
        :options="statusOptions"
        filterable
        clearable
      />
    </div>

    <div class="ml-auto flex h-full items-center gap-4">
      <Input
        v-model.lazy="queryParams.name"
        :suffix-icon="Search"
        placeholder="搜索流程名称"
        clearable
        class="def-el-input"
      />
      <Button
        :icon="Plus"
        type="primary"
        :loading="loading"
        @click="createFlow"
        size="small"
        v-auth="['创建、编辑、复制流程', route]"
      >
        创建
      </Button>

      <Button
        size="small"
        v-auth="['字典管理', route]"
        class="!ml-0"
        @click="systemNameDialogVisible = true"
      >
        <el-icon><Setting /></el-icon>
      </Button>
    </div>

    <SystemNameDialog v-model:visible="systemNameDialogVisible" />
  </div>
</template>

<script setup lang="ts">
import { Plus, Search, Setting } from '@element-plus/icons-vue'

import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { Button, Cascader, Input, SelectV2 } from '@monorepo/ui'

import { useWorkFlowStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { useOptions } from '../hooks/useOptionsList'
import SystemNameDialog from './SystemNameDialog.vue'

const workFlowStore = useWorkFlowStore()
const route = useRoute()

const proGroupOptions = computed(() => workFlowStore.userGroupList)

const queryParams = reactive({
  style: (workFlowStore.searchParams.style as string[]) || [],
  techGroup: workFlowStore.searchParams.techGroup || '',
  name: workFlowStore.searchParams.name || '',
  status: workFlowStore.searchParams.status || '',
})

const modelOptions = computed(() => workFlowStore.styleList)

const systemNameDialogVisible = ref(false)

const statusOptions = computed(() => [
  { label: '未启动', value: 1 },
  { label: '已启动', value: 2 },
  { label: '已完成', value: 4 },
])

onMounted(() => {
  const saved = workFlowStore.searchParams
  const hasCondition =
    (saved.style && (saved.style as string[]).length > 0) ||
    saved.techGroup ||
    saved.name ||
    saved.status
  if (hasCondition) {
    nextTick(() => {
      eventbus.$emit('queryTable', {
        style: formatStyle(saved.style as string[] | null),
        techGroup: saved.techGroup || null,
        name: saved.name || null,
        status: saved.status || null,
      })
    })
  }
})

/**
 * 创建流程
 */
const loading = ref(false)
const createFlow = async () => {
  loading.value = true
  const { getOptions } = useOptions()
  await getOptions('USER_GROUP_LIST')
  await getOptions('NODE_DELAY_LIST')
  await getOptions('SYSTEM_LIST')
  loading.value = false
  eventbus.$emit('openCreateFlowDialog', { mode: 'create' })
}

function formatStyle(style: string[] | null) {
  if (style && style.length > 0) {
    return style[style.length - 1]
  }
  return null
}

watch(queryParams, (newValue) => {
  nextTick(() => {
    const params = {
      style: formatStyle(newValue.style as string[] | null),
      techGroup: newValue.techGroup || null,
      name: newValue.name || null,
      status: newValue.status || null,
    }
    workFlowStore.setSearchParams({
      style: newValue.style as string[] | null,
      techGroup: newValue.techGroup || null,
      name: newValue.name || null,
      status: newValue.status || null,
    })
    eventbus.$emit('queryTable', params)
  })
})
</script>
