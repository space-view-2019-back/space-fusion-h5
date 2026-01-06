<template>
  <div class="search-bar">
    <div class="search-form">
      <FormLabel
        label="型号名称"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="inline-block"
      >
        <Input
          v-model="searchForm.modelName"
          placeholder="请输入型号名称"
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

      <FormLabel
        label="设备名称"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="inline-block"
      >
        <Input
          v-model="searchForm.deviceName"
          placeholder="请输入设备名称"
          clearable
          style="width: 220px"
          @clear="handleSearch"
          @keyup.enter="handleSearch"
          size="small"
        />
      </FormLabel>

      <Button @click="handleReset" size="small">重置</Button>
    </div>
    <Button plain @click="handleBatchImport" size="small" type="success"> 批量导入 </Button>
    <Button plain @click="createModelSubsystemDevice" size="small" type="primary">
      新增关联
    </Button>
  </div>
</template>

<script setup lang="ts">
import eventbus from '@quality/utils/eventbus'

import { reactive, watch } from 'vue'

import { Button, FormLabel, Input } from '@monorepo/ui'

const searchForm = reactive({
  modelName: '',
  subsystemName: '',
  deviceName: '',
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

const createModelSubsystemDevice = () => {
  eventbus.$emit('openModelSubsystemDeviceDialog', { mode: 'create' })
}

const handleBatchImport = () => {
  eventbus.$emit('openBatchImportModelSubsystemDeviceDialog')
}

const handleSearch = () => {
  eventbus.$emit('searchModelSubsystemDevice', { ...searchForm })
}

const handleReset = () => {
  searchForm.modelName = ''
  searchForm.subsystemName = ''
  searchForm.deviceName = ''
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
  flex-wrap: wrap;
}
</style>
