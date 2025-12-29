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
import eventbus from '@quality/utils/eventbus'

import { reactive, watch } from 'vue'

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
