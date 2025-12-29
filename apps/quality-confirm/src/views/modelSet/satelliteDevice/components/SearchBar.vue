<template>
  <div class="search-bar">
    <div class="search-form">
      <FormLabel
        label="设备代号"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="inline-block"
      >
        <Input
          v-model="searchForm.deviceCode"
          placeholder="请输入设备代号"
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
    <Button plain @click="createDevice" size="small">
      新增设备
    </Button>
  </div>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
import eventbus from '@quality/utils/eventbus'

import { reactive, watch } from 'vue'

import { Button, FormLabel, Input } from '@monorepo/ui'

const searchForm = reactive({
  deviceCode: '',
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

const createDevice = () => {
  eventbus.$emit('openDeviceDialog', { mode: 'create' })
}

const handleSearch = () => {
  eventbus.$emit('searchDevice', { ...searchForm })
}

const handleReset = () => {
  searchForm.deviceCode = ''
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
}
</style>
