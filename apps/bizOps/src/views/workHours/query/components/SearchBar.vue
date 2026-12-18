<template>
  <div class="page-card filters">
    <PageHead title="工时查询" :desc="headDesc">
      <template #actions>
        <el-button @click="handleDownloadTemplate">
          <el-icon class="btn-icon"><Download /></el-icon>
          下载导出模板
        </el-button>
        <el-button type="primary" @click="emitExport">导出</el-button>
      </template>
    </PageHead>

    <div class="row">
      <div class="fields">
        <el-date-picker
          v-model="form.dateRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :clearable="true"
          style="width: 240px; flex: none"
          title="不选工时上报时间时按近一年（最近 12 个统计周期）统计"
        />

        <el-select
          v-model="form.projectCodes"
          multiple
          filterable
          :clearable="groupBy === 'overview'"
          placeholder="项目"
          style="width: 240px"
        >
          <el-option
            v-for="opt in projectOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>

        <el-select
          v-model="form.depts"
          multiple
          filterable
          collapse-tags
          collapse-tags-tooltip
          :max-collapse-tags="2"
          clearable
          placeholder="部门/项目办"
          style="width: 220px"
        >
          <el-option
            v-for="opt in deptOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>

        <el-input
          v-if="showName"
          v-model="form.name"
          clearable
          placeholder="姓名"
          style="width: 160px"
          @keyup.enter="emitSearch"
        />

        <el-segmented
          v-model="groupBy"
          :options="groupOptions"
          class="group-switch"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Download } from '@element-plus/icons-vue'

import { computed, reactive, ref, watch } from 'vue'

import PageHead from '@/components/PageHead.vue'

import type { WorkHoursGroupBy } from '../../types'
import { downloadTemplateFile } from '../../utils'

export interface WorkHoursSearchForm {
  dateRange: [string, string] | null
  projectCodes: string[]
  depts: string[]
  name: string
}

interface SelectOption {
  label: string
  value: string
}

/** 统计维度：总览 / 按人 / 按部门 */
export type WorkHoursView = 'overview' | WorkHoursGroupBy

const props = defineProps<{
  projectOptions: SelectOption[]
  deptOptions: SelectOption[]
  summaryText?: string
  showName: boolean
}>()

const emit = defineEmits<{
  (e: 'search', form: WorkHoursSearchForm): void
  (e: 'export'): void
  (e: 'group-change', groupBy: WorkHoursGroupBy): void
}>()

const groupOptions = [
  { label: '总览', value: 'overview' },
  { label: '按人', value: 'person' },
  { label: '按部门', value: 'dept' },
]

const groupBy = ref<WorkHoursView>('overview')

const headDesc = computed(() =>
  props.summaryText
    ? `按工时上报时间、项目与部门检索工时明细 · ${props.summaryText}`
    : '按工时上报时间、项目与部门检索工时明细'
)

const form = reactive<WorkHoursSearchForm>({
  dateRange: null,
  projectCodes: [],
  depts: [],
  name: '',
})

watch(groupBy, (value) => {
  if (value !== 'person') form.name = ''
  emit('group-change', value)
})

watch(
  () => form.projectCodes,
  (codes) => {
    if (
      groupBy.value !== 'overview' &&
      !codes.length &&
      props.projectOptions.length
    ) {
      form.projectCodes = [props.projectOptions[0].value]
    }
  },
  { deep: true }
)

watch(
  () => props.projectOptions,
  (options) => {
    if (!form.projectCodes.length && options.length) {
      form.projectCodes = [options[0].value]
    }
  },
  { deep: true, immediate: true }
)

const emitSearch = () => {
  emit('search', { ...form })
}

const emitExport = () => {
  emit('export')
}

const handleDownloadTemplate = () => {
  downloadTemplateFile()
}

watch(
  () => ({ ...form }),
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
  border-radius: 8px;
  padding: 14px 18px 16px;
  flex-shrink: 0;
}

.row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-top: 12px;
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

.group-switch {
  flex-shrink: 0;
}

/* 区间输入框文字左对齐，与其他筛选项保持一致 */
:deep(.el-range-input) {
  text-align: left;
}

/* 多选标签保持单行，超出部分隐藏，控件不被纵向撑高 */
:deep(.el-select__selection) {
  flex-wrap: nowrap;
  overflow: hidden;
}
</style>
