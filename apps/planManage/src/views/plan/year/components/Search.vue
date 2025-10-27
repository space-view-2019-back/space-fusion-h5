<template>
  <div
    class="flex min-h-[50px] justify-between rounded-[12px] border border-(--border-dark) bg-(--fill-dark) px-[12px] py-[10px] select-none"
  >
    <div class="flex flex-1 flex-wrap items-center gap-4">
      <!-- 所属型号 -->
      <div class="projectInfo smallSelect">
        <FormLabel
          label="所属型号"
          pickerLabelTextClass=" w-[70px] !bg-(--text-white) !text-(--text-secondary)"
          pickerLabelClass="mr-[32px]"
          class=""
        >
          <SelectV2
            v-model="searchForm.modelId"
            :options="Base.modelList"
            placeholder="请选择型号"
            filterable
            clearable
            size="small"
            style="width: 160px"
          />
        </FormLabel>
      </div>

      <!-- 计划内容 -->
      <FormLabel
        label="计划内容"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <Input
          v-model="searchForm.name"
          style="width: 160px"
          size="small"
          clearable
          placeholder="请输入计划内容"
        />
      </FormLabel>

      <!-- 计划状态 -->
      <div class="smallSelect">
        <FormLabel
          label="计划状态"
          pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
          pickerLabelClass="mr-[32px]"
        >
          <SelectV2
            v-model="searchForm.statusList"
            :options="PlanStatusOptions"
            multiple
            :max-collapse-tags="1"
            collapse-tags
            style="width: 160px"
            tag-type="primary"
            size="small"
            clearable
          />
        </FormLabel>
      </div>

      <!-- 责任部门 -->
      <div class="smallSelect">
        <FormLabel
          label="责任部门"
          pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
          pickerLabelClass="mr-[32px]"
        >
          {{ console.log(Base.deptList) }}
          <SelectV2
            v-model="searchForm.dept"
            :options="Base.deptList"
            style="width: 160px"
            filterable
            size="small"
            clearable
            :props="{
              value: 'id',
              label: 'deptName',
              children: 'children',
              checkStrictly: true,
            }"
          />
        </FormLabel>
      </div>

      <!-- 责任人 -->
      <FormLabel
        label="责任人"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <UserSelectSearch
          v-model="searchForm.responsiblePersonId"
          :options="Base.userSelect"
          :Base="Base"
          :is-mobile="false"
          :show-confirm="true"
          size="small"
          :userDialogTitle="'责任人'"
          :leftBorderRadius="false"
        />
      </FormLabel>

      <!-- 计划时间 -->
      <FormLabel
        label="计划时间"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <DatePicker
          v-model="searchForm.time"
          style="width: 300px"
          size="small"
          type="daterange"
          value-format="YYYY-MM-DD"
          format="YYYY-MM-DD"
          placeholder="请输入计划时间"
          :shortcuts="shortcuts"
        />
      </FormLabel>

      <div class="h-[26px]">
        <Button link size="small" @click="handleUnfinishedNode">
          未完成节点
        </Button>
      </div>
    </div>
    <div class="flex h-[50px]">
      <CustomTag
        size="small"
        customType="info"
        class="mr-[8px] !h-[24px] cursor-pointer"
        :padding="8"
        @click="handleBatchImport"
        v-auth="['添加编辑', route]"
      >
        <span class="ml-[5px]">批量导入</span>
      </CustomTag>

      <CustomTag
        customType="info"
        @click="showContractDialog"
        class="!h-[24px] cursor-pointer"
        v-auth="['添加编辑', route]"
      >
        添加
      </CustomTag>

      <CustomTag
        customType="info"
        @click="handleExport"
        class="ml-[10px] !h-[24px] cursor-pointer"
      >
        导出
      </CustomTag>
    </div>

    <BatchImport
      v-model:visible="batchImportDialogVisible"
      :planType="TemplateTypeQuery.ANNUAL"
      @refresh="sendData"
    />
  </div>
</template>

<script setup lang="ts">
import { TemplateTypeQuery } from '@planManage/api/contract/types'
import BatchImport from '@planManage/components/BatchImport.vue'
import CustomTag from '@planManage/components/CustomTag.vue'
import { PlanStatusOptions } from '@planManage/enums'
import { getTagUserList, shortcuts } from '@planManage/hooks'
import { useBaseStore } from '@planManage/store'
import eventbus from '@planManage/utils/eventbus'

import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import {
  Button,
  DatePicker,
  FormLabel,
  Input,
  SelectV2,
  UserSelectSearch,
} from '@monorepo/ui'

const Base = useBaseStore()
const route = useRoute()

const searchForm = ref<any>({
  startDate: '',
  endDate: '',
  planContent: '',
  time: [],
  responsiblePersonId: '',
  statusList: ['NOT_STARTED', 'IN_PROGRESS', 'OVERDUE'],
})
const batchImportDialogVisible = ref(false)

const sendData = () => {
  const data = {
    planContent: searchForm.value.name,
    responsiblePersonId: searchForm.value.responsiblePersonId,
    startDate: '',
    endDate: '',
    modelId: searchForm.value.modelId,
    planType: TemplateTypeQuery.ANNUAL,
    responsibleDepartmentId: '',
    statusList: searchForm.value.statusList,
  }

  if (searchForm.value.time && searchForm.value.time.length > 0) {
    data.startDate = searchForm.value.time[0]
    data.endDate = searchForm.value.time[1]
  }

  if (searchForm.value.dept) {
    if (Array.isArray(searchForm.value.dept)) {
      data.responsibleDepartmentId =
        searchForm.value.dept[searchForm.value.dept.length - 1]
    } else {
      data.responsibleDepartmentId = searchForm.value.dept
    }
  }

  nextTick(() => {
    eventbus.$emit('searchModel', data)
  })
}

const handleBatchImport = () => {
  batchImportDialogVisible.value = true
}

const handleExport = () => {
  eventbus.$emit('exportPlan')
}

const showContractDialog = () => {
  eventbus.$emit('showContractDialog')
}

const handleUnfinishedNode = () => {
  searchForm.value.statusList = ['NOT_STARTED', 'IN_PROGRESS', 'OVERDUE']
}

onBeforeUnmount(() => {
  eventbus.$off('showExamineProcess')
  eventbus.$off('showContractDialog')
  eventbus.$off('searchModel')
})

watch(
  [() => searchForm.value],
  () => {
    sendData()
  },
  {
    deep: true,
    immediate: true,
  }
)
</script>

<style scoped lang="scss">
:deep(.projectInfo),
:deep(.smallSelect) {
  .el-select__wrapper {
    height: 26px !important;
    max-height: 26px !important;
  }
}

:deep(.picker-label) {
  .el-input__wrapper {
    background-color: var(--fill-base) !important;
  }
}

:deep(.el-date-editor) {
  height: 26px !important;

  ::placeholder {
    font-size: 12px !important;
  }
}
</style>
