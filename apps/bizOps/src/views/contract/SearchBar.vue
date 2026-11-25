<template>
  <div class="page-card filters">
    <div class="head">
      <div class="head-main">
        <span class="accent" />
        <div>
          <h2 class="title">合同管理</h2>
          <p class="desc">
            {{
              onlyFavorite
                ? '正在查看我的收藏合同'
                : '按项目与编号检索合同台账'
            }}
          </p>
        </div>
      </div>
      <div class="actions">
        <el-button
          :type="onlyFavorite ? 'warning' : 'default'"
          :plain="!onlyFavorite"
          @click="toggleFavoriteFilter"
        >
          <el-icon class="btn-icon"><Star /></el-icon>
          {{ onlyFavorite ? '全部合同' : '我的收藏' }}
        </el-button>
        <el-button @click="handleReset">重置</el-button>
        <el-button @click="openDraftDialog">
          <el-icon class="btn-icon"><Document /></el-icon>
          草稿
        </el-button>
        <el-button type="primary" :icon="Plus" @click="createContract">
          创建合同
        </el-button>
        <el-button @click="openImportDialog">导入</el-button>
      </div>
    </div>

    <div class="row">
      <div class="fields">
        <el-input
          v-model="searchForm.projectName"
          clearable
          placeholder="项目名称"
          style="width: 180px"
        />
        <el-select
          v-model="selectedDeptId"
          clearable
          filterable
          placeholder="所属部门"
          style="width: 180px"
          @change="handleDepartmentChange"
        >
          <el-option
            v-for="opt in deptOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
        <el-input
          v-model.trim="searchForm.projectNumber"
          clearable
          placeholder="项目编号"
          style="width: 160px"
        />
        <el-input
          v-model.trim="searchForm.contractNumber"
          clearable
          placeholder="合同编号"
          style="width: 160px"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ContractListRequest } from '@bizOps/api/contract'
import { Document, Plus, Star } from '@element-plus/icons-vue'

import { onMounted, reactive, ref, watch } from 'vue'

import eventbus from '@/utils/eventbus'
import { useDepartmentFilter } from './hooks/useDepartmentFilter'

const emit = defineEmits(['search'])

/** 是否仅查看我的收藏 */
const onlyFavorite = ref(false)

const searchForm = reactive<Partial<ContractListRequest>>({
  projectName: '',
  department: '',
  deptId: '',
  memberIdList: [],
  projectNumber: '',
  contractNumber: '',
})

const {
  selectedDeptId,
  deptOptions,
  handleDepartmentChange,
  resetDepartmentFilter,
  initDepartmentFilter,
} = useDepartmentFilter(searchForm)

const handleSearch = () => {
  emit('search', { ...searchForm, onlyFavorite: onlyFavorite.value })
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

const toggleFavoriteFilter = () => {
  onlyFavorite.value = !onlyFavorite.value
  handleSearch()
}

const handleReset = () => {
  resetDepartmentFilter()
  onlyFavorite.value = false
  searchForm.projectName = ''
  searchForm.projectNumber = ''
  searchForm.contractNumber = ''
  emit('search', { onlyFavorite: false })
}

onMounted(async () => {
  await initDepartmentFilter()
})

const createContract = () => {
  eventbus.$emit('openCreateContractDialog', { mode: 'create' })
}

const openDraftDialog = () => {
  eventbus.$emit('openContractDraftDialog')
}

const openImportDialog = () => {
  eventbus.$emit('openImportContractDialog')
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

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-lighter, var(--border-dark));
}

.head-main {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.accent {
  width: 3px;
  height: 28px;
  border-radius: 2px;
  background: var(--primary-color);
  flex-shrink: 0;
}

.title {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
  letter-spacing: 0.04em;
  color: var(--text-primary);
  line-height: 1.3;
}

.desc {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--text-regular);
  line-height: 1.3;
}

.row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.fields {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.btn-icon {
  margin-right: 4px;
}
</style>
