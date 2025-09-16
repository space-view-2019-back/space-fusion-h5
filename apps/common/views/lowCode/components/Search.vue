<template>
  <div
    class="flex min-h-[50px] justify-between rounded-[12px] border border-(--border-dark) bg-(--fill-dark) px-[12px] py-[10px] select-none"
  >
    <div class="flex flex-1 flex-wrap items-center gap-4">
      <!-- 搜索内容 -->
      <FormLabel
        label="搜索内容"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <Input
          v-model="searchForm.searchContent"
          style="width: 160px"
          size="small"
          clearable
          placeholder="请输入搜索内容"
        />
      </FormLabel>
    </div>
    <CustomTag
      customType="info"
      @click="showContractDialog"
      class="!h-[24px] cursor-pointer"
    >
      添加
    </CustomTag>
    <CreateView
      v-model:visible="createFormVisible"
      @saveSuccess="handleSaveSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { FormLabel, Input } from '../../../../../packages/ui'
import CustomTag from '../../../../planManage/src/components/CustomTag.vue'
import eventbus from '../../../utils/eventbus'
import CreateView from './CreateView.vue'

const route = useRoute()

const searchForm = ref<any>({
  searchContent: '',
})

const createFormVisible = ref(false)
const getList = () => {
  const data = {
    searchContent: searchForm.value.searchContent,
  }

  nextTick(() => {
    eventbus.$emit('searchLowCode', data)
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

const showContractDialog = () => {
  createFormVisible.value = true
  console.log('createFormVisible', createFormVisible.value)
}

const handleSaveSuccess = () => {
  getList()
}
</script>
