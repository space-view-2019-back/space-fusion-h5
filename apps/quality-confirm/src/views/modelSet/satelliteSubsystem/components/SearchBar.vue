<template>
  <div class="search-bar">
    <div class="search-form">
      <FormLabel
        label="分系统代字"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="inline-block"
      >
        <Input
          v-model="searchForm.subsystemCode"
          placeholder="请输入分系统代字"
          clearable
          style="width: 220px"
          @clear="handleSearch"
          @keyup.enter="handleSearch"
          size="small"
        />
      </FormLabel>

      <FormLabel
        label="分系统名称"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="inline-block"
      >
        <Input
          v-model="searchForm.subsystemName"
          placeholder="请输入分系统名称"
          clearable
          style="width: 220px"
          @clear="handleSearch"
          @keyup.enter="handleSearch"
          size="small"
        />
      </FormLabel>

      <Button @click="handleReset" size="small">重置</Button>
    </div>
    <Button plain @click="createSubsystem" size="small">
      新增分系统
    </Button>
  </div>
</template>

<script setup lang="ts">
import eventbus from '@quality/utils/eventbus'

import { reactive, watch } from 'vue'

import { Button, FormLabel, Input } from '@monorepo/ui'

const searchForm = reactive({
  subsystemCode: '',
  subsystemName: '',
})

watch(
  () => searchForm,
  () => {
    handleSearch()
  },
  {
    deep: true,
  }
)

const createSubsystem = () => {
  eventbus.$emit('openSubsystemDialog', { mode: 'create' })
}

const handleSearch = () => {
  eventbus.$emit('searchSubsystem', { ...searchForm })
}

const handleReset = () => {
  searchForm.subsystemCode = ''
  searchForm.subsystemName = ''
  handleSearch()
}
</script>

<style lang="scss" scoped>
.search-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
  gap: 8px;
  border-radius: 8px;
  background-color: var(--fill-dark);
}

.search-form {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16px;
}
</style>
