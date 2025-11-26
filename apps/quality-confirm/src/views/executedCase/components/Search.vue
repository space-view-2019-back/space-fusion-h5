<template>
  <div
    class="flex min-h-[50px] justify-between rounded-[12px] border border-(--border-dark) bg-(--fill-dark) px-[12px] py-[10px] select-none"
  >
    <div class="flex flex-1 flex-wrap items-center gap-4">
      <!-- 搜索内容 -->
      <FormLabel
        label="搜索名称"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <Input
          v-model="searchForm.searchContent"
          style="width: 160px"
          size="small"
          clearable
          placeholder="输入名称搜索"
        />
      </FormLabel>
    </div>
  </div>
</template>

<script setup lang="ts">
import eventbus from '@quality/utils/eventbus'


import { nextTick, ref, watch } from 'vue'

import { FormLabel, Input } from '@monorepo/ui'

const searchForm = ref<any>({
  searchContent: '',
})

const getList = () => {
  const data = {
    searchContent: searchForm.value.searchContent,
  }

  nextTick(() => {
    eventbus.$emit('searchExecutedCaseList', data)
  })
}

watch(
  [() => searchForm.value],
  () => {
    getList()
  },
  {
    deep: true,
    immediate: true,
  }
)
</script>
