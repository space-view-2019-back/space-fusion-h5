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

    <div class="batch-actions" v-if="selectedRowIds.length > 0">
      <Button type="danger" plain @click="handleBatchDelete" size="small">
        批量删除 ({{ selectedRowIds.length }})
      </Button>
    </div>

    <Button plain @click="createDevice" size="small">
      新增设备
    </Button>
  </div>
</template>

<script setup lang="ts">
import { batchDeleteDeviceApi } from '@quality/api/wave/satelliteDevice'
import eventbus from '@quality/utils/eventbus'

import { onBeforeUnmount, reactive, ref, watch } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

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

const selectedRowIds = ref<string[]>([])
eventbus.$on('updateSelectedRowIds', (ids: string[]) => {
  selectedRowIds.value = ids
})

const handleBatchDelete = async () => {
  if (selectedRowIds.value.length === 0) {
    ElMessage.warning('请选择要删除的设备')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确认删除选中的 ${selectedRowIds.value.length} 个设备吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    const { status } = await batchDeleteDeviceApi(selectedRowIds.value)
    if (status) {
      ElMessage.success('批量删除成功')
      selectedRowIds.value = []
      eventbus.$emit('deleteDeviceSuccess', selectedRowIds.value)
    }
  } catch {
    // 用户取消
  }
}

onBeforeUnmount(() => {
  eventbus.$off('updateSelectedRowIds')
})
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
