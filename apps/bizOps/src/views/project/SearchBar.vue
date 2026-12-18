<template>
  <div class="page-card filters">
    <PageHead :title="headTitle" :desc="headDesc">
      <template #actions>
        <el-button @click="reset">重置</el-button>
        <el-button @click="openDraftDialog">
          <el-icon class="btn-icon"><Document /></el-icon>
          草稿
        </el-button>
        <el-button type="primary" @click="createProject">项目创建</el-button>
        <el-button @click="openImportDialog">导入</el-button>
      </template>
    </PageHead>

    <el-radio-group
      v-if="!lockedType"
      v-model="tab"
      size="small"
      class="type-switch"
      @change="onTabChange"
    >
      <el-radio-button value="all">全部</el-radio-button>
      <el-radio-button
        v-for="opt in projectTypeOptions"
        :key="String(opt.value)"
        :value="opt.value"
      >
        {{ opt.label }}
      </el-radio-button>
    </el-radio-group>

    <div class="row">
      <div class="fields">
        <el-select
          v-model="searchForm.projectCategory"
          clearable
          placeholder="项目分类"
          style="width: 160px"
        >
          <el-option
            v-for="opt in projectCategoryOptions"
            :key="String(opt.value)"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>

        <el-select
          v-model="searchForm.projectStatus"
          clearable
          placeholder="项目状态"
          style="width: 140px"
        >
          <el-option
            v-for="opt in projectStatusOptions"
            :key="String(opt.value)"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>

        <el-input
          v-model="searchForm.projectQuery"
          clearable
          placeholder="搜索项目名称/代号"
          style="width: 220px"
        />
        <el-select
          v-model="searchForm.projectLeaderId"
          clearable
          filterable
          :filter-method="filterLeader"
          placeholder="负责人"
          style="width: 140px"
          @visible-change="onLeaderVisibleChange"
        >
          <el-option
            v-for="opt in filteredLeaderOptions"
            :key="String(opt.value)"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  PROJECT_CATEGORY_OPTIONS,
  PROJECT_STATUS_OPTIONS,
  PROJECT_TYPE_OPTIONS,
} from '@bizOps/constants/projectEnums'
import { Document } from '@element-plus/icons-vue'

import { computed, reactive, ref, watch } from 'vue'

import PageHead from '@/components/PageHead.vue'

import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { useProjectMenu } from './utils/useProjectMenu'

export interface ProjectSearchForm {
  projectQuery: string
  projectType?: number | null
  projectCategory?: number | null
  projectStatus?: number | null
  projectLeaderId?: string | number | null
}

const userStore = useUserStore()

/** 项目状态：推进中 */
const PROJECT_STATUS_IN_PROGRESS = 1

const projectMenu = useProjectMenu()
const lockedType = computed(() => projectMenu.value?.projectType)
const menuName = computed(() => projectMenu.value?.name ?? '')
const headTitle = computed(() => menuName.value || '项目列表')
const headDesc = computed(() =>
  lockedType.value ? '市场开拓项目的申报、审批与台账跟踪' : undefined
)

const tab = ref<string | number>('all')

const searchForm = reactive<ProjectSearchForm>({
  projectQuery: '',
  projectType: lockedType.value ?? null,
  projectCategory: null,
  projectStatus: PROJECT_STATUS_IN_PROGRESS,
  projectLeaderId: null,
})

/** userList 为部门树，下拉只取叶子用户；同人多部门按 value 去重 */
const flattenUserOptions = (
  nodes: any[]
): { label: string; value: string | number }[] => {
  const result: { label: string; value: string | number }[] = []
  const seen = new Set<string>()
  const walk = (list: any[]) => {
    list.forEach((node) => {
      if (Array.isArray(node.children) && node.children.length > 0) {
        walk(node.children)
        return
      }
      if (node?.value == null || !node?.label) return
      const key = String(node.value)
      if (seen.has(key)) return
      seen.add(key)
      result.push({
        label: node.label,
        value: node.value,
      })
    })
  }
  walk(nodes || [])
  return result
}

const leaderOptions = computed(() =>
  flattenUserOptions(userStore.userList as any[])
)

const leaderKeyword = ref('')

const filteredLeaderOptions = computed(() => {
  const keyword = leaderKeyword.value.trim()
  if (!keyword) return leaderOptions.value
  return leaderOptions.value.filter((opt) =>
    String(opt.label).includes(keyword)
  )
})

const filterLeader = (query: string) => {
  leaderKeyword.value = query
}

const onLeaderVisibleChange = (visible: boolean) => {
  if (!visible) {
    leaderKeyword.value = ''
  }
}

const projectTypeOptions = computed(() => PROJECT_TYPE_OPTIONS)
const projectCategoryOptions = computed(() => PROJECT_CATEGORY_OPTIONS)
const projectStatusOptions = computed(() => PROJECT_STATUS_OPTIONS)

const emitSearch = () => {
  eventbus.$emit('searchProject', { ...searchForm })
}

const onTabChange = (val: string | number | boolean | undefined) => {
  if (val === 'all' || val === undefined) {
    searchForm.projectType = null
  } else {
    searchForm.projectType = val as number
  }
}

const reset = () => {
  tab.value = 'all'
  searchForm.projectQuery = ''
  searchForm.projectType = lockedType.value ?? null
  searchForm.projectCategory = null
  searchForm.projectStatus = PROJECT_STATUS_IN_PROGRESS
  searchForm.projectLeaderId = null
}

const createProject = () => {
  eventbus.$emit('openCreateProjectDialog', { mode: 'create' })
}

const openDraftDialog = () => {
  eventbus.$emit('openProjectDraftDialog')
}

const openImportDialog = () => {
  eventbus.$emit('openImportProjectDialog')
}

watch(
  () => ({ ...searchForm }),
  () => {
    emitSearch()
  },
  { deep: true }
)
</script>

<style lang="scss" scoped>
.page-card {
  background: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-radius: 10px;
  padding: 16px 18px;
  flex-shrink: 0;
}

.type-switch {
  margin-top: 12px;
}

.filters .row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
  align-items: center;
  justify-content: space-between;
}

.fields {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.btn-icon {
  margin-right: 4px;
}
</style>
