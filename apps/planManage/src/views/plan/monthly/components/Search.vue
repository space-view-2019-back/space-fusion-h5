<template>
  <div
    class="flex h-[50px] items-center justify-between rounded-[12px] border border-(--border-dark) bg-(--fill-dark) px-[12px] select-none"
  >
    <div class="flex items-center gap-4">
      <FormLabel
        label="计划内容"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <Input
          v-model="searchForm.planContent"
          style="width: 160px"
          size="small"
          clearable
          placeholder="请输入计划内容"
        />
      </FormLabel>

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
        />
      </FormLabel>
    </div>
    <div class="flex h-[50px] items-center gap-4">
      <CustomTag
        customType="info"
        @click="showContractDialog"
        class="!h-[24px] cursor-pointer"
        v-auth="['添加编辑', route]"
      >
        添加
      </CustomTag>
    </div>
  </div>
</template>

<script setup lang="ts">
import { TemplateTypeQuery } from '@planManage/api/contract/types'
import CustomTag from '@planManage/components/CustomTag.vue'
import { getTagUserList } from '@planManage/hooks'
import { useBaseStore } from '@planManage/store'
import eventbus from '@planManage/utils/eventbus'

import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  DatePicker,
  FormLabel,
  Input,
  Tag,
  UserSelect,
  UserSelectSearch,
} from '@monorepo/ui'

const Base = useBaseStore()
const route = useRoute()

const searchForm = ref<any>({
  planContent: '',
  responsiblePersonId: '',
  startDate: '',
  endDate: '',
  planType: TemplateTypeQuery.ANNUAL,
})

watch(
  [() => searchForm.value],
  () => {
    const data = {
      planContent: searchForm.value.planContent,
      responsiblePersonId: searchForm.value.responsiblePersonId,
      startDate: '',
      endDate: '',
      planType: TemplateTypeQuery.MONTHLY,
    }

    if (searchForm.value.time && searchForm.value.time.length > 0) {
      data.startDate = searchForm.value.time[0]
      data.endDate = searchForm.value.time[1]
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

const showContractDialog = () => {
  eventbus.$emit('showContractDialog')
}
</script>

<style scoped lang="scss">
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
