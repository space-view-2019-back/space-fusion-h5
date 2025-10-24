<template>
  <div
    class="min-h-[50px] flex-wrap justify-between rounded-[12px] border border-(--border-dark) bg-(--fill-dark) px-[12px] py-[10px] select-none"
    :class="{ '!min-h-auto': appStore.isMobile, flex: !appStore.isMobile }"
    v-auto-animate
  >
    <div
      class="flex flex-1 flex-wrap items-center gap-4"
      v-if="isExpand || !appStore.isMobile"
      :class="{ 'w-full': appStore.isMobile }"
    >
      <!-- 计划状态 -->
      <div class="smallSelect" :class="appStore.isMobile ? 'w-full' : ''">
        <FormLabel
          label="计划级别"
          :pickerLabelTextClass="
            appStore.isMobile
              ? 'w-[100px] !bg-(--text-white) !text-(--text-secondary)'
              : 'w-[70px] !bg-(--text-white) !text-(--text-secondary)'
          "
          :pickerLabelClass="appStore.isMobile ? 'w-full' : 'mr-[32px]'"
        >
          <SelectV2
            v-model="searchForm.planType"
            :options="PlanTypeOptions"
            :style="{ width: appStore.isMobile ? '100%' : '160px' }"
            size="small"
            tag-type="primary"
            clearable
            placeholder="请选择计划类型"
          />
        </FormLabel>
      </div>

      <!-- 计划内容 -->
      <FormLabel
        label="计划内容"
        :pickerLabelTextClass="
          appStore.isMobile
            ? 'w-[100px] !bg-(--text-white) !text-(--text-secondary)'
            : 'w-[70px] !bg-(--text-white) !text-(--text-secondary)'
        "
        :pickerLabelClass="appStore.isMobile ? 'w-full' : 'mr-[32px]'"
      >
        <Input
          v-model="searchForm.name"
          :style="{ width: appStore.isMobile ? '100%' : '160px' }"
          size="small"
          clearable
          placeholder="请输入计划内容"
        />
      </FormLabel>

      <!-- 计划状态 -->
      <div class="smallSelect" :class="appStore.isMobile ? 'w-full' : ''">
        <FormLabel
          label="计划状态"
          :pickerLabelTextClass="
            appStore.isMobile
              ? 'w-[100px] !bg-(--text-white) !text-(--text-secondary)'
              : 'w-[70px] !bg-(--text-white) !text-(--text-secondary)'
          "
          :pickerLabelClass="appStore.isMobile ? 'w-full' : 'mr-[32px]'"
        >
          <SelectV2
            v-model="searchForm.statusList"
            :options="PlanStatusOptions"
            :style="{ width: appStore.isMobile ? '100%' : '160px' }"
            size="small"
            multiple
            :max-collapse-tags="1"
            collapse-tags
            tag-type="primary"
            clearable
            placeholder="请选择计划状态"
          />
        </FormLabel>
      </div>

      <!-- 计划时间 -->
      <FormLabel
        label="计划时间"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
        v-if="!appStore.isMobile"
      >
        <DatePicker
          v-model="searchForm.time"
          :style="{ width: appStore.isMobile ? '100%' : '300px' }"
          size="small"
          type="daterange"
          value-format="YYYY-MM-DD"
          format="YYYY-MM-DD"
          :shortcuts="shortcuts"
        />
      </FormLabel>

      <FormLabel
        v-if="appStore.isMobile"
        label="开始时间"
        pickerLabelClass="w-full"
        :pickerLabelTextClass="
          appStore.isMobile
            ? 'w-[100px]  !bg-(--text-white) !text-(--text-secondary)'
            : ''
        "
      >
        <DatePicker
          v-model="searchForm.startTime"
          type="date"
          class="mr-[10px] w-[220px]"
          style="width: 100%"
          :class="{ '!mr-0 !w-full': appStore.isMobile }"
          value-format="YYYY-MM-DD"
          format="YYYY-MM-DD"
          clearable
          pickerLabelClass="w-full"
          placeholder="请选择开始时间"
        />
      </FormLabel>

      <FormLabel
        v-if="appStore.isMobile"
        label="结束时间"
        pickerLabelClass="w-full"
        :pickerLabelTextClass="
          appStore.isMobile
            ? 'w-[100px]  !bg-(--text-white) !text-(--text-secondary)'
            : ''
        "
      >
        <DatePicker
          v-model="searchForm.endTime"
          type="date"
          class="mr-[32px] w-[220px]"
          style="width: 100%"
          :class="{ '!mr-0 !w-full': appStore.isMobile }"
          value-format="YYYY-MM-DD"
          format="YYYY-MM-DD"
          pickerLabelClass="w-full"
          clearable
          placeholder="请选择结束时间"
        />
      </FormLabel>

      <div class="h-[26px]">
        <Button link size="small" @click="handleUnfinishedNode">
          未完成节点
        </Button>
      </div>
    </div>

    <div v-if="!appStore.isMobile">
      <CustomTag
        customType="info"
        @click="handleExport"
        class="ml-[10px] !h-[24px] cursor-pointer"
      >
        导出
      </CustomTag>
    </div>

    <div
      class="flex items-center justify-end"
      :class="{ 'mt-[12px]': isExpand }"
      v-if="appStore.isMobile"
      @click="toggleExpand"
    >
      <span class="transition-all">
        <!-- <el-icon size="15"><ArrowDownBold size="40" /></el-icon> -->
        <Button
          :type="!isExpand ? 'primary' : ''"
          :class="{
            '!h-[25px] !p-[4px] !text-[12px] !leading-[25px]':
              appStore.isMobile,
          }"
          :icon="Search"
        >
          计划筛选
        </Button>
      </span>
    </div>

    <div class="flex gap-4"></div>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { TemplateTypeQuery } from '@planManage/api/contract/types'
import CustomTag from '@planManage/components/CustomTag.vue'
import { PlanStatusOptions, PlanTypeOptions } from '@planManage/enums'
import { getTagUserList, shortcuts } from '@planManage/hooks'
import { useAppStore, useBaseStore } from '@planManage/store'
import eventbus from '@planManage/utils/eventbus'

import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import {
  Button,
  DatePicker,
  FormLabel,
  Input,
  SelectV2,
  UserSelectSearch,
} from '@monorepo/ui'

const Base = useBaseStore()
const appStore = useAppStore()

const searchForm = ref<any>({
  startDate: '',
  endDate: '',
  planContent: '',
  time: [],
  responsiblePersonId: '',
  startTime: '',
  endTime: '',
  statusList: ['NOT_STARTED', 'IN_PROGRESS', 'OVERDUE'],
})

// 展开收起
const isExpand = ref(false)
onMounted(() => {
  if (appStore.isMobile) {
    isExpand.value = false
  }
})

const toggleExpand = () => {
  isExpand.value = !isExpand.value
}

watch(
  [() => searchForm.value],
  () => {
    const data = {
      planContent: searchForm.value.name,
      responsiblePersonId: searchForm.value.responsiblePersonId,
      startDate: '',
      endDate: '',
      modelId: searchForm.value.modelId,
      planType: searchForm.value.planType,
      center: true,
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

    if (appStore.isMobile) {
      data.startDate = searchForm.value.startTime
      data.endDate = searchForm.value.endTime
    }

    nextTick(() => {
      eventbus.$emit('searchModel', data)
    })
  },
  {
    deep: true,
    immediate: true,
  }
)

const handleUnfinishedNode = () => {
  searchForm.value.statusList = ['NOT_STARTED', 'IN_PROGRESS', 'OVERDUE']
}

const handleExport = () => {
  eventbus.$emit('exportPlan')
}

onBeforeUnmount(() => {
  eventbus.$off('showExamineProcess')
  eventbus.$off('showContractDialog')
  eventbus.$off('searchModel')
})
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
