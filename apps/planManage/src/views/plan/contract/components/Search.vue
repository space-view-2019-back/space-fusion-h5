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
          v-model="searchForm.name"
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
            class="cancel-icon absolute top-[50%] right-[10px] -translate-y-1/2 cursor-pointer"
            @click.stop="searchForm.leader = ''"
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
    @confirm="handleLeaderConfirm"
  />
</template>

<script setup lang="ts">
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
import { getTagUserList } from '@/hooks'
import { useBaseStore } from '@/store/modules/baseManage'
import eventbus from '@/utils/eventbus'

import { PlanTypeNode } from '../../enum'
import { mockData } from '../mock'

const Base = useBaseStore()

const searchForm = ref({
  name: '',
  code: '',
  area: '',
  status: '',
  user: '',
  startTime: '',
  endTime: '',
  leader: '',
  time: [],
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
      planType: TemplateTypeQuery.CONTRACT,
    }

    if (searchForm.value.time && searchForm.value.time.length > 0) {
      data.startTime = searchForm.value.time[0]
      data.endTime = searchForm.value.time[1]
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
  if (searchForm.value.leader) {
    // leaderId.value = searchForm.value.leader.map((item: any) => item.id)
    leaderId.value = searchForm.value.leader
  }
  showLeaderSelect.value = true
}

const showContractDialog = () => {
  eventbus.$emit('showContractDialog')
}

const showExamineProcess = () => {
  eventbus.$emit('showExamineProcess', mockData)
}

onBeforeUnmount(() => {
  eventbus.$off('showExamineProcess')
  eventbus.$off('showContractDialog')
  eventbus.$off('searchModel')
})

const completeDialog = async () => {
  const query = {
    planType: 'CONTRACT',
    planContent: '1231312323122312',
    startDate: '2025-07-01',
    endDate: '2025-07-30',
    responsiblePersonId: '1555462090354814979',
    responsibleDepartmentId: 0,
    completionApproveId: '1555462090354814979',
    parentId: '',
    modelId: '1944997828954509314',
    completionFormat: 'gqgqg',
    developmentStage: '',
    inputConditions: '',
    projectInfo: '',
    planLabel: '',
    planLevel: '',
    nodeVos: [
      {
        id: '3101',
        templateId: '1893907018303377431',
        nodeName: '提交人',
        nodeType: 0,
        applyType: 0,
        sequence: 1,
        required: true,
        autoApply: false,
        handleInfos: [
          {
            id: '1555462090354814979',
            nickname: '吕广强',
            avatar:
              'https://static-legacy.dingtalk.com/media/lQDPDhulkCxXv_fNBAbNBAawLXDr1AkdUzEC3-6Q5MBzAA_1030_1030.jpg',
            department: '其他（外部人员）',
            rootDeptId: '399159013',
            dingId: '01553120490421459824',
            dingUnionId: 'AwFDTSE3iPk4yPff1CXGckAiEiE',
            deptId: '912213298',
            position: '软件工程师',
            parentId: '1896395930899443729',
            buParentId: '1896395930899443729',
          },
        ],
        firstSeq: true,
      },
      {
        id: '3102',
        templateId: '1893907018303377431',
        nodeName: '审批人',
        nodeType: 3,
        applyType: 1,
        sequence: 2,
        required: true,
        autoApply: false,
        handleInfos: [
          {
            id: '1555462090354814970',
            nickname: '王欢',
            avatar:
              'https://static-legacy.dingtalk.com/media/lADPD26eSdhSdWfNAsrNAlg_600_714.jpg',
            department: '综合管理部',
            rootDeptId: '368145429',
            dingId: '012366631420944375',
            dingUnionId: 'hZVdcwCktRtcFw6aTbgkYQiEiE',
            deptId: '93956579',
            position: '软件工程师',
            parentId: '1896395930899443729',
            buParentId: '1896395930899443729',
          },
        ],
        firstSeq: false,
      },
    ],
  }
  // @ts-ignore
  const res = await saveInfoApi(query)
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

.user-select-input {
  width: 180px;
  height: 26px;
  cursor: pointer;
  border: 1px solid var(--border-dark);
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px;
  padding: 0 6px;
  display: flex;
  align-items: center;
}

.user-select-input {
  width: 180px;
  height: 26px;
  cursor: pointer;
  border: 1px solid var(--border-dark);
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
