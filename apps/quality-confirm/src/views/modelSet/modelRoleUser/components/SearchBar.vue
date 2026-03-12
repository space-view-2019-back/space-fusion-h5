<template>
  <div class="search-bar">
    <div class="search-form">
      <FormLabel
        label="用户"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="inline-block"
      >
        <Cascader
          v-model="searchForm.userId"
          placeholder="请选择用户"
          clearable
          filterable
          :options="userStore.userList"
          :show-all-levels="false"
          style="width: 220px"
          @clear="handleSearch"
          size="small"
        />
      </FormLabel>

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

    <Button plain @click="batchImportModelRoleUser" size="small" type="success">
      批量导入
    </Button>
    <Button plain @click="createModelRoleUser" size="small" type="primary">
      新增型号角色用户
    </Button>
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'
import { batchDeleteModelRoleUserApi } from '@quality/api/wave/modelRoleUser'
import eventbus from '@quality/utils/eventbus'

import { onBeforeUnmount, reactive, ref, watch } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Cascader, FormLabel, Input } from '@monorepo/ui'

const userStore = useUserStore()

const searchForm = reactive({
  userId: '' as any,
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

const batchImportModelRoleUser = () => {
  eventbus.$emit('openBatchImportModelRoleUserDialog')
}

const createModelRoleUser = () => {
  eventbus.$emit('openModelRoleUserDialog', { mode: 'create' })
}

const handleSearch = () => {
  const params: any = {}
  if (searchForm.userId && searchForm.userId.length > 0) {
    params.userId = searchForm.userId[searchForm.userId.length - 1]
  }
  if (searchForm.modelName) {
    params.modelName = searchForm.modelName
  }
  if (searchForm.roleName) {
    params.roleName = searchForm.roleName
  }
  eventbus.$emit('searchModelRoleUser', params)
}

const handleReset = () => {
  searchForm.userId = ''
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
    ElMessage.warning('请选择要删除的型号角色用户')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确认删除选中的 ${selectedRowIds.value.length} 个型号角色用户吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    const { status } = await batchDeleteModelRoleUserApi(selectedRowIds.value)
    if (status) {
      ElMessage.success('批量删除成功')
      selectedRowIds.value = []
      eventbus.$emit('deleteModelRoleUserSuccess', selectedRowIds.value)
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
