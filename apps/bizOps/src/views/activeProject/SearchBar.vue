<template>
  <div class="page-card filters">
    <PageHead title="在研项目" desc="跟踪在研项目的合同额、预算与回款执行">
      <template #actions>
        <el-tooltip
          v-for="action in BULK_ACTIONS"
          :key="action"
          content="请先勾选项目"
          placement="bottom"
          :disabled="selectedCount > 0"
        >
          <span class="bulk-action">
            <el-button
              :disabled="selectedCount === 0"
              @click="emit('action', action)"
            >
              {{ action }}
            </el-button>
          </span>
        </el-tooltip>
        <el-button type="primary" @click="emit('create')">项目创建</el-button>
      </template>
    </PageHead>

    <div class="row">
      <div class="fields">
        <el-input
          v-model="form.keyword"
          placeholder="搜索项目名称/用户/项目代号/责任人"
          clearable
          style="width: 280px"
          @change="emitSearch"
        />

        <el-select
          v-model="form.dept"
          placeholder="责任部门"
          clearable
          style="width: 160px"
          @change="emitSearch"
        >
          <el-option
            v-for="opt in deptOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>

        <el-select
          v-model="form.status"
          placeholder="项目状态"
          style="width: 140px"
          @change="emitSearch"
        >
          <el-option
            v-for="opt in PROJECT_STATUS_OPTIONS"
            :key="String(opt.value)"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>

        <el-button @click="reset">重置</el-button>
      </div>

      <div class="tip">每周五 09:00 自动推送周进展待办到钉钉</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PROJECT_STATUS_OPTIONS } from '@bizOps/constants/projectEnums'

import { reactive } from 'vue'

import PageHead from '@/components/PageHead.vue'

import { BULK_ACTIONS } from './bulkActions'
import type { BulkAction } from './bulkActions'
import { activeProjectDeptOptions } from './mock'

defineProps<{
  /** 表格中已勾选的项目数 */
  selectedCount: number
}>()

const emit = defineEmits<{
  search: [params: { keyword: string; dept: string; status: number | null }]
  create: []
  /** 顶部批量操作 */
  action: [action: BulkAction]
}>()

/** 推进中 */
const STATUS_IN_PROGRESS = 1

const form = reactive({
  keyword: '',
  dept: '',
  status: STATUS_IN_PROGRESS as number | null,
})

const deptOptions = activeProjectDeptOptions

const emitSearch = () => {
  emit('search', { ...form })
}

const reset = () => {
  form.keyword = ''
  form.dept = ''
  form.status = STATUS_IN_PROGRESS
  emitSearch()
}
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
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 12px;
}

.fields {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.bulk-action {
  display: inline-flex;
}

.tip {
  color: var(--text-regular);
  font-size: 12px;
}
</style>
