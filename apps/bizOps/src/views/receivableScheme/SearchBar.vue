<template>
  <div class="search-bar">
    <el-radio-group v-model="tab" size="small" @change="onTabChange">
      <el-radio-button value="all">全部</el-radio-button>
      <el-radio-button value="RECEIVABLE">收款</el-radio-button>
      <el-radio-button value="EXPENDITURE">付款</el-radio-button>
    </el-radio-group>

    <div class="row">
      <div class="flex flex-1 items-center">
        <FormLabel
          label="收付款计划名称"
          pickerLabelTextClass="w-[120px] !bg-(--text-white) !text-(--text-secondary)"
          pickerLabelClass="mr-[32px] !w-[320px] inline-block"
        >
          <Input
            v-model="searchForm.schemeName"
            clearable
            placeholder="请输入收付款计划名称"
          />
        </FormLabel>

        <FormLabel
          label="项目"
          pickerLabelTextClass="w-[50px] !bg-(--text-white) !text-(--text-secondary)"
          pickerLabelClass="mr-[32px] !w-[280px] inline-block"
        >
          <SelectV2
            v-model="searchForm.projectId"
            :options="projectOptions"
            clearable
            filterable
            placeholder="请选择项目"
            style="width: 100%"
          />
        </FormLabel>

        <Button @click="handleReset">重置</Button>
      </div>
      <Button type="primary" :icon="Plus" @click="createReceivableScheme">
        新增收付款计划
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ContractNatureEnum } from '@bizOps/api/contract'
import { VueSelectVO } from '@bizOps/api/model'
import { getPlanSelectApi } from '@bizOps/api/project'
import { Plus } from '@element-plus/icons-vue'

import { onMounted, reactive, ref, watch } from 'vue'

import { Button, FormLabel, Input, SelectV2 } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

const emit = defineEmits(['search'])

interface SearchForm {
  schemeName?: string
  projectId?: string | number | null
  contractNature?: ContractNatureEnum | null
}

const tab = ref<string>('all')

const searchForm = reactive<SearchForm>({
  schemeName: '',
  projectId: null,
  contractNature: null,
})

const projectOptions = ref<VueSelectVO[]>([])

const loadProjects = async () => {
  try {
    const { status, info } = await getPlanSelectApi()
    if (status) {
      projectOptions.value = info || []
    }
  } catch (error) {
    console.error('获取项目下拉失败:', error)
  }
}

const handleSearch = () => {
  const params: Record<string, any> = {}

  if (searchForm.schemeName) {
    params.schemeName = searchForm.schemeName
  }
  if (searchForm.projectId) {
    params.projectId = searchForm.projectId
  }
  if (searchForm.contractNature) {
    params.contractNature = searchForm.contractNature
  }

  emit('search', params)
}

const onTabChange = (val: string | number | boolean | undefined) => {
  if (val === 'all' || val === undefined) {
    searchForm.contractNature = null
  } else {
    searchForm.contractNature = val as ContractNatureEnum
  }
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
  tab.value = 'all'
  searchForm.schemeName = ''
  searchForm.projectId = null
  searchForm.contractNature = null
  emit('search', {})
}

const createReceivableScheme = () => {
  eventbus.$emit('openCreateReceivableSchemeDialog', { mode: 'create' })
}

onMounted(() => {
  loadProjects()
})
</script>

<style lang="scss" scoped>
.search-bar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  background-color: var(--fill-dark);
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
</style>
