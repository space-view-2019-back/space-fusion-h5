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
          placeholder="请选择用户角色"
          clearable
          filterable
          :options="userStore.userList"
          :show-all-levels="false"
          style="width: 220px"
          @clear="handleSearch"
          @keyup.enter="handleSearch"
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
        />
      </FormLabel>

      <Button @click="handleReset">重置</Button>
    </div>
    <Button type="info" plain :icon="Plus" @click="createModelUserRole">
      新增关联
    </Button>
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'
import { Plus } from '@element-plus/icons-vue'
import eventbus from '@quality/utils/eventbus'

import { reactive, watch } from 'vue'

import { Button, Cascader, FormLabel, Input } from '@monorepo/ui'

const userStore = useUserStore()

const searchForm = reactive({
  userId: '',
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

const createModelUserRole = () => {
  eventbus.$emit('openModelUserRoleDialog', { mode: 'create' })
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
  eventbus.$emit('searchModelUserRole', params)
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
