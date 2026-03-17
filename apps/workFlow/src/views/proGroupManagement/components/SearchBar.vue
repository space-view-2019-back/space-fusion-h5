<template>
  <div class="search-bar-container">
    <div class="flex h-full flex-wrap items-center gap-y-2">
      <span class="mr-4 font-bold">查询条件：</span>
      <span class="mr-2">专业组</span>
      <Input
        v-model="queryParams.techGroup"
        placeholder="请输入专业组名称"
        clearable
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
import { Plus } from '@element-plus/icons-vue'

import { reactive, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { Button, Input } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

const route = useRoute()

const queryParams = reactive({
  techGroup: '',
})

const hasSelected = ref(false)

eventbus.$on('selectionChange', (rows: any[]) => {
  hasSelected.value = rows.length > 0
})

function handleCreate() {
  eventbus.$emit('openSaveDialog', null)
}

function handleBatchDelete() {
  eventbus.$emit('triggerBatchDelete')
}

watch(
  queryParams,
  () => {
    eventbus.$emit('queryTechGroup', { ...queryParams })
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
