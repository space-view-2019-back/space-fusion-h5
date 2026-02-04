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

      <!-- 状态 -->
      <FormLabel
        label="状态"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <Select
          v-model="searchForm.status"
          style="width: 160px"
          size="small"
          @change="getList"
        >
          <SelectOption label="全部" value="-1" />
          <SelectOption label="未填写" value="1" />
          <SelectOption label="已填写" value="2" />
        </Select>
      </FormLabel>
    </div>
  </div>
</template>

<script setup lang="ts">
import eventbus from '@quality/utils/eventbus'

import { nextTick, ref, watch } from 'vue'

import { FormLabel, Input, Select, SelectOption } from '@monorepo/ui'

const searchForm = ref<any>({
  searchContent: '',
  status: '-1',
})

const getList = () => {
  const data = {
    searchContent: searchForm.value.searchContent,
    status: searchForm.value.status,
  }
  eventbus.$emit('getToDoList', data)
}

const searchList = () => {
  const data = {
    searchContent: searchForm.value.searchContent,
    status: searchForm.value.status,
  }

  nextTick(() => {
    eventbus.$emit('searchToDoList', data)
  })
}

watch(
  [() => searchForm.value],
  () => {
    searchList()
  },
  {
    deep: true,
  }
)
</script>
