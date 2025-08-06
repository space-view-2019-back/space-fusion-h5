<template>
  <div
    class="flex min-h-[50px] justify-between rounded-[12px] border border-(--border-dark) bg-(--fill-dark) px-[12px] py-[10px] select-none"
  >
    <div class="flex flex-wrap items-center gap-4">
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
            v-model="searchForm.status"
            :options="PlanStatusOptions"
            style="width: 160px"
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
        <div
          class="user-select-input user relative !bg-(--fill-base)"
          @click="showLeaderSelectFun"
        >
          <span
            v-if="searchForm.leader && searchForm.leader.length > 0"
            class="flex items-center gap-2"
          >
            <span v-for="(item, index) in searchForm.leader" :key="item.name">
              <Tag
                effect="plain"
                :type="item.type"
                size="small"
                v-if="index < 2"
              >
                {{ item.name }}
              </Tag>
              <span v-if="index === 2">
                <Tag effect="plain" type="primary" size="small">
                  +{{ searchForm.leader.length - 2 }}
                </Tag>
              </span>
            </span>
          </span>
          <span v-else class="text-(--text-placeholder)">请选择责任人</span>

          <div
            class="cancel-icon transform-translate-y-1/2 absolute top-[50%] right-[10px] cursor-pointer"
            @click.stop="clearLeader"
          >
            <svg-icon
              class="top-1 scale-[1.3]"
              icon-class="cancel"
              size="11px"
              color="#8e8e8e"
            />
          </div>
        </div>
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
    </div>
    <div class="flex h-[50px] gap-4">
      <Button
        size="small"
        class="w-[64px] !rounded-[4px]"
        @click="showContractDialog"
      >
        添加
      </Button>

      <!-- <Button
        size="small"
        class="w-[64px] !rounded-[4px]"
        @click="completeDialog"
      >
        提交
      </Button> -->
    </div>
  </div>

  <UserSelect
    v-model:visible="showLeaderSelect"
    :height="500"
    class="w-0"
    :options="Base.userSelect"
    :is-mobile="false"
    :model-value="leaderId"
    :show-confirm="true"
    userDialogTitle="责任人"
    @confirm="handleLeaderConfirm"
  />
</template>

<script setup lang="ts">
import { PlanTypeNode } from '@planManage/enums/index'

import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  Cascader,
  Checkbox,
  ConfirmDialog,
  CustomFormItem,
  DatePicker,
  FormLabel,
  Input,
  Select,
  SelectOption,
  SelectV2,
  Tag,
  TreeSelect,
  UserSelect,
} from '@monorepo/ui'

import {
  GetPlanListApiData,
  getProcessNodeApi,
  saveInfoApi,
} from '@/api/contract'
import { TemplateTypeQuery } from '@/api/contract/types'
import { ProcessStatusOptions } from '@/enums'
import { PlanStatusOptions } from '@/enums'
import { getTagUserList, shortcuts } from '@/hooks'
import { useBaseStore } from '@/store/modules/baseManage'
import eventbus from '@/utils/eventbus'

const Base = useBaseStore()

const searchForm = ref({
  name: '',
  code: '',
  area: '',
  status: '',
  user: '',
  startTime: '',
  endTime: '',
  leader: [],
  dept: '',
  time: [],
  modelId: '',
})

const leaderId = ref('')
watch(
  [() => searchForm.value, () => leaderId.value],
  () => {
    const data = {
      planContent: searchForm.value.name,
      responsiblePersonId: leaderId.value,
      startTime: '',
      endTime: '',
      modelId: searchForm.value.modelId,
      planType: TemplateTypeQuery.ANNUAL,
      responsibleDepartmentId: '',
      status: searchForm.value.status,
    }

    if (searchForm.value.time && searchForm.value.time.length > 0) {
      data.startTime = searchForm.value.time[0]
      data.endTime = searchForm.value.time[1]
    }

    if (searchForm.value.dept && searchForm.value.dept.length) {
      data.responsibleDepartmentId =
        searchForm.value.dept[searchForm.value.dept.length - 1]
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

const showLeaderSelect = ref(false)
const userId = ref('')
const selectType = ref<'user' | 'leader'>('user')

const handleLeaderConfirm = (value: string) => {
  searchForm.value.leader = getTagUserList(value)
  leaderId.value = value
  showLeaderSelect.value = false
}

const showLeaderSelectFun = () => {
  selectType.value = 'leader'
  showLeaderSelect.value = true
}

const showContractDialog = () => {
  eventbus.$emit('showContractDialog')
}

const clearLeader = () => {
  searchForm.value.leader = []
  leaderId.value = ''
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

.user-select-input {
  width: 180px;
  height: 26px;
  cursor: pointer;
  border: 1px solid var(--form-border);
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px;
  padding: 0 6px;
  display: flex;
  align-items: center;

  &.user {
    .cancel-icon {
      display: none;
    }

    &:hover {
      .cancel-icon {
        display: block;

        &:hover {
          :deep(use) {
            fill: var(--text-primary);
          }
        }
      }
    }
  }
}
</style>
