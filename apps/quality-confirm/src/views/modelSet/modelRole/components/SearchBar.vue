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
    <Button type="info" plain :icon="Plus" @click="createModelRole">
      新增型号角色绑定
    </Button>
  </div>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
import eventbus from '@quality/utils/eventbus'

import { reactive, watch } from 'vue'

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
