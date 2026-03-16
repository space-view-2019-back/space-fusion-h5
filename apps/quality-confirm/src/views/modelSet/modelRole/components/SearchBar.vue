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
        label="角色名称"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="inline-block"
      >
        <Input
          v-model="searchForm.roleName"
          placeholder="请输入角色名称"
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

    <Button plain @click="createModelRole" size="small">
      新增型号角色绑定
    </Button>
  </div>
</template>

<script setup lang="ts">
import { batchDeleteModelRoleApi } from '@quality/api/wave/modelRole'
import eventbus from '@quality/utils/eventbus'

import { onBeforeUnmount, reactive, ref, watch } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, FormLabel, Input } from '@monorepo/ui'

const searchForm = reactive({
  modelName: '',
  roleName: '',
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

const createModelRole = () => {
  eventbus.$emit('openModelRoleDialog', { mode: 'create' })
}

const handleSearch = () => {
  eventbus.$emit('searchModelRole', { ...searchForm })
}

const handleReset = () => {
  searchForm.modelName = ''
  searchForm.roleName = ''
  handleSearch()
}

const selectedRowIds = ref<string[]>([])
eventbus.$on('updateSelectedRowIds', (ids: string[]) => {
  selectedRowIds.value = ids
})

const handleBatchDelete = async () => {
  if (selectedRowIds.value.length === 0) {
    ElMessage.warning('请选择要删除的型号角色绑定')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确认删除选中的 ${selectedRowIds.value.length} 个型号角色绑定吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    const { status } = await batchDeleteModelRoleApi(selectedRowIds.value)
    if (status) {
      ElMessage.success('批量删除成功')
      selectedRowIds.value = []
      eventbus.$emit('deleteModelRoleSuccess', selectedRowIds.value)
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
  flex-wrap: wrap;
}
</style>
