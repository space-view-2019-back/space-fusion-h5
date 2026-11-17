<template>
  <div class="search-bar">
    <div class="flex flex-1 flex-wrap items-center gap-y-2">
      <FormLabel
        label="搜索内容"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[16px] !w-[320px] inline-block"
      >
        <Input
          v-model="searchForm.projectQuery"
          placeholder="请输入项目名称或项目编号"
          clearable
        />
      </FormLabel>
      <FormLabel
        label="项目类型"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[16px] !w-[220px] inline-block"
      >
        <SelectV2
          v-model="searchForm.projectType"
          :options="projectTypeOptions"
          placeholder="全部"
          clearable
        />
      </FormLabel>
      <FormLabel
        label="业务类型"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[16px] !w-[260px] inline-block"
      >
        <SelectV2
          v-model="searchForm.businessType"
          :options="businessTypeOptions"
          placeholder="全部"
          clearable
        />
      </FormLabel>
      <FormLabel
        label="类型属性"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[16px] !w-[220px] inline-block"
      >
        <SelectV2
          v-model="searchForm.projectTypeAttr"
          :options="projectTypeAttrOptions"
          placeholder="全部"
          clearable
        />
      </FormLabel>
      <FormLabel
        label="项目类别"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[16px] !w-[220px] inline-block"
      >
        <SelectV2
          v-model="searchForm.projectCategory"
          :options="projectCategoryOptions"
          placeholder="全部"
          clearable
        />
      </FormLabel>
      <FormLabel
        label="经费渠道"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[16px] !w-[240px] inline-block"
      >
        <Input
          v-model="searchForm.fundingChannel"
          placeholder="精确匹配"
          clearable
        />
      </FormLabel>
      <FormLabel
        label="负责人"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[16px] !w-[240px] inline-block"
      >
        <SelectV2
          v-model="searchForm.projectLeaderId"
          :options="leaderOptions"
          placeholder="全部"
          clearable
          filterable
        />
      </FormLabel>
    </div>
    <Button type="primary" :icon="Plus" @click="createProject">创建项目</Button>
  </div>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'

import { computed, reactive, watch } from 'vue'

import { Button, FormLabel, Input, SelectV2 } from '@monorepo/ui'

import { useCustomDictStore, useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

export interface ProjectSearchForm {
  projectQuery: string
  projectType?: number | null
  businessType?: number | null
  projectTypeAttr?: number | null
  projectCategory?: number | null
  fundingChannel: string
  projectLeaderId?: string | number | null
}

const userStore = useUserStore()
const customDictStore = useCustomDictStore()

const searchForm = reactive<ProjectSearchForm>({
  projectQuery: '',
  projectType: null,
  businessType: null,
  projectTypeAttr: null,
  projectCategory: null,
  fundingChannel: '',
  projectLeaderId: null,
})

const leaderOptions = computed(() =>
  (userStore.userList || []).map((user: any) => ({
    label: user.nickname || user.userName || user.id,
    value: user.id,
  }))
)

/**
 * 字典下拉选项（字段名 -> 自定义字典标签）
 */
const projectTypeOptions = computed(() =>
  customDictStore.getDictSelectOptions('projectType')
)
const businessTypeOptions = computed(() =>
  customDictStore.getDictSelectOptions('businessType')
)
const projectTypeAttrOptions = computed(() =>
  customDictStore.getDictSelectOptions('projectTypeAttr')
)
const projectCategoryOptions = computed(() =>
  customDictStore.getDictSelectOptions('projectCategory')
)

watch(
  () => ({ ...searchForm }),
  () => {
    eventbus.$emit('searchProject', { ...searchForm })
  },
  { deep: true }
)

const createProject = () => {
  eventbus.$emit('openCreateProjectDialog', { mode: 'create' })
}
</script>

<style lang="scss" scoped>
.search-bar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  min-height: 50px;
  padding: 8px 16px;
  gap: 16px;
  border-radius: 8px;
  background-color: var(--fill-dark);
}
</style>
