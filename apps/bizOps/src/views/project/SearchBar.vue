<template>
  <div class="search-bar">
    <div class="search-form">
      <Form inline :model="searchForm" label-width="auto">
        <FormItem label="项目名称">
          <Input
            v-model="searchForm.projectName"
            placeholder="请输入项目名称"
            clearable
            style="width: 200px"
          />
        </FormItem>
        <FormItem label="项目编号">
          <Input
            v-model="searchForm.projectNumber"
            placeholder="请输入项目编号"
            clearable
            style="width: 200px"
          />
        </FormItem>
        <FormItem label="项目类别">
          <Input
            v-model="searchForm.projectCategory"
            placeholder="请输入项目类别"
            clearable
            style="width: 200px"
          />
        </FormItem>
        <FormItem label="客户名称">
          <Input
            v-model="searchForm.customerName"
            placeholder="请输入客户名称"
            clearable
            style="width: 200px"
          />
        </FormItem>
        <FormItem>
          <Button @click="handleReset">重置</Button>
        </FormItem>
      </Form>
    </div>
    <Button type="primary" :icon="Plus" @click="createProject">创建项目</Button>
  </div>
</template>

<script setup lang="ts">
import { Plus, Search } from '@element-plus/icons-vue'

import { reactive } from 'vue'
import { watch } from 'vue'

import { Button, Form, FormItem, Input } from '@monorepo/ui'

import { ProjectListRequest } from '@/api/project'
import eventbus from '@/utils/eventbus'

const emit = defineEmits(['search'])

const searchForm = reactive<Partial<ProjectListRequest>>({
  projectName: '',
  projectNumber: '',
  projectCategory: '',
  customerName: '',
})

const handleSearch = () => {
  emit('search', { ...searchForm })
}

watch(
  () => searchForm,
  () => {
    handleSearch()
  },
  {
    deep: true,
  }
)

const handleReset = () => {
  searchForm.projectName = ''
  searchForm.projectNumber = ''
  searchForm.projectCategory = ''
  searchForm.customerName = ''
  emit('search', {})
}

const createProject = () => {
  eventbus.$emit('openCreateProjectDialog', { mode: 'create' })
}
</script>

<style lang="scss" scoped>
.search-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  gap: 16px;
  border-radius: 8px;
  background-color: var(--fill-dark);

  .search-form {
    flex: 1;
    .el-form-item--default {
      margin-bottom: 0;
    }
  }
}
</style>
