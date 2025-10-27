<template>
  <div class="search-bar">
    <div class="flex flex-1 items-center">
      <FormLabel
        label="搜索内容"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px] !w-[360px] inline-block"
      >
        <Input
          v-model="projectQuery"
          placeholder="请输入项目名称、项目编号、项目类别"
          clearable
        />
      </FormLabel>
    </div>
    <Button type="primary" :icon="Plus" @click="createProject">创建项目</Button>
  </div>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'

import { ref, watch } from 'vue'

import { Button, FormLabel, Input } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

const projectQuery = ref('')

watch(
  () => projectQuery.value,
  () => {
    eventbus.$emit('searchProject', projectQuery.value)
  }
)

const createProject = () => {
  eventbus.$emit('openCreateProjectDialog', { mode: 'create' })
}
</script>

<style lang="scss" scoped>
.search-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 50px;
  padding: 0 16px;
  gap: 16px;
  border-radius: 8px;
  background-color: var(--fill-dark);
}
</style>
