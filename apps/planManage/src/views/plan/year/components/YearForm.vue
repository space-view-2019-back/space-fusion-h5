<template>
  <div>
    <Form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="200px"
      label-position="left"
      v-auto-animate
      :autoItemWidth="true"
      :scrollToError="true"
      :scroll-into-view-options="{
        block: 'center',
        behavior: 'smooth',
      }"
      require-asterisk-position="left"
      class="h-full"
      :style="{
        padding: isMobile ? '0 20px ' : '0 10px 0 20px',
      }"
    >
      <div
        class="mt-[38px] mb-[16px] flex items-center border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
      >
        <span
          class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
        ></span>
        基本信息
      </div>
      <div class="flex flex-wrap justify-between pl-[8px]">
        <div :class="fromClass">
          <CustomFormItem
            v-model="form.modelId"
            prop="modelId"
            showType="dialog"
            form-type="select"
            label="所属型号"
            :options="Base.modelList"
            placeholder="请选择型号"
            :isMobile="isMobile"
            :disabled="disabled"
            filterable
            required
            :clearable="false"
            label-position="top"
            :showSelectBorder="true"
            :input-full-width="true"
            @change="handleModelIdChange"
          />
        </div>
        <div :class="fromClass">
          <CustomFormItem
            v-model="form.parentId"
            showType="dialog"
            prop="parentId"
            form-type="select"
            label="合同节点"
            :options="Base.parentNodeList"
            placeholder="请选择合同节点"
            :isMobile="isMobile"
            :disabled="disabled"
            filterable
            required
            :clearable="false"
            label-position="top"
            :showSelectBorder="true"
            :input-full-width="true"
          />
        </div>
        <div :class="fromClass">
          <CustomFormItem
            v-model="form.planContent"
            showType="dialog"
            prop="planContent"
            type="textarea"
            form-type="input"
            label="计划内容"
            placeholder="请输入计划内容"
            :autosize="{ minRows: 1, maxRows: 12 }"
            show-word-limit
            :isMobile="isMobile"
            :disabled="disabled"
            required
            :clearable="false"
            label-position="top"
            :input-full-width="true"
          />
        </div>

        <div :class="fromClass">
          <CustomFormItem
            v-model="form.responsiblePersonId"
            showType="dialog"
            prop="responsiblePersonId"
            form-type=""
            label="责任人"
            :options="Base.userSelect"
            placeholder="请选择责任人"
            :user-nickname-map="Base.userNicknameMap"
            :isMobile="isMobile"
            :disabled="disabled"
            label-position="top"
            required
            :input-full-width="true"
          >
            <UserSelectSearch
              v-model="form.responsiblePersonId"
              :options="Base.userSelect"
              :user-nickname-map="Base.userNicknameMap"
              :Base="Base"
              :userDialogTitle="`责任人`"
              :isMobile="isMobile"
              :inputFull="true"
              :leftBorderRadius="true"
              :disabled="disabled"
              :class="disabled ? '' : '!bg-(--user-select-bg)'"
              @update:selected-users="handleSelectedUsersUpdate"
            />
          </CustomFormItem>
        </div>

        <div :class="fromClass">
          <CustomFormItem
            v-model="form.responsibleDepartmentId"
            showType="dialog"
            prop="responsibleDepartmentId"
            form-type="select"
            label="责任部门"
            select-type="selectV2"
            collapse-tags
            collapse-tags-tooltip
            :show-all-levels="false"
            :max-collapse-tags="999"
            :checkStrictly="true"
            placeholder="请选择责任部门"
            filterable
            required
            :options="Base.deptList"
            :disabled="disabled"
            :props="{
              value: 'id',
              label: 'deptName',
              children: 'children',
              checkStrictly: true,
            }"
            label-position="top"
            :showSelectBorder="true"
            :input-full-width="true"
          />
        </div>

        <div :class="fromClass">
          <CustomFormItem
            v-model="form.completionFormat"
            showType="dialog"
            prop="completionFormat"
            form-type="select"
            :options="CompletionFormatOptions"
            select-type="select"
            label="完成形式"
            filterable
            allow-create
            labelInfo=""
            required
            placeholder="请输入或选择完成形式"
            :isMobile="isMobile"
            :disabled="disabled"
            label-position="top"
            :showSelectBorder="true"
            :input-full-width="true"
          />
        </div>

        <div :class="fromClass">
          <CustomFormItem
            v-model="form.inputConditions"
            showType="dialog"
            prop="inputConditions"
            form-type="input"
            label="输入条件"
            labelInfo=""
            placeholder="请输入输入条件"
            required
            :isMobile="isMobile"
            :disabled="disabled"
            label-position="top"
            :input-full-width="true"
          />
        </div>

        <div :class="fromClass">
          <CustomFormItem
            v-model="form.developmentStage"
            showType="dialog"
            prop="developmentStage"
            form-type="input"
            label="研制阶段"
            labelInfo=""
            placeholder="请输入研制阶段"
            :isMobile="isMobile"
            :disabled="disabled"
            required
            label-position="top"
            :input-full-width="true"
          />
        </div>

        <div :class="fromClass">
          <CustomFormItem
            v-model="form.completionApproveId"
            showType="dialog"
            prop="completionApproveId"
            form-type=""
            label="完成校对人"
            :options="Base.userSelect"
            placeholder="请选择完成校对人"
            :userNicknameMap="Base.userNicknameMap"
            :isMobile="isMobile"
            :disabled="disabled"
            userDialogTitle="完成校对人"
            label-position="top"
            required
            :input-full-width="true"
          >
            <UserSelectSearch
              v-model="form.completionApproveId"
              :options="Base.userSelect"
              :Base="Base"
              :userDialogTitle="`完成校对人`"
              :isMobile="isMobile"
              :inputFull="true"
              :leftBorderRadius="true"
              :disabled="disabled"
              :class="disabled ? '' : '!bg-(--user-select-bg)'"
            />
          </CustomFormItem>
        </div>

        <div :class="fromClass">
          <template v-for="item in templateList" :key="item.id">
            <div
              class="flex-1"
              :style="{ minWidth: `40%` }"
              :class="appStore.isMobile ? '!max-w-full' : '!max-w-1/2'"
              v-if="
                item.nodeType == NodeType.APPROVER_SINGLE ||
                item.nodeType == NodeType.APPROVER_MULTIPLE
              "
            >
              <CustomFormItem
                v-model="form.approveId"
                showType="dialog"
                prop="approveId"
                form-type="userSelect"
                :label="item.nodeName"
                :options="Base.userSelect"
                :placeholder="`请选择${item.nodeName}`"
                :user-nickname-map="Base.userNicknameMap"
                :isMobile="isMobile"
                :rules="
                  item.required
                    ? [
                        {
                          required: true,
                          message: '请选择',
                          validator: getValidator(item),
                        },
                      ]
                    : []
                "
                :disabled="disabled"
                required
                :input-full-width="true"
              />
            </div>
          </template>
        </div>
      </div>

      <div
        class="mt-[38px] mb-[16px] flex items-center border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
      >
        <span
          class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
        ></span>
        时间信息
      </div>

      <div class="flex flex-wrap justify-between pl-[8px]">
        <div :class="fromClass">
          <CustomFormItem
            v-model="form.startDate"
            showType="dialog"
            prop="startDate"
            form-type="datePicker"
            label="计划开始时间"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            placeholder="请选择计划开始时间"
            :isMobile="isMobile"
            :disabled="disabled"
            label-position="top"
            :input-full-width="true"
            required
          />
        </div>

        <div :class="fromClass">
          <CustomFormItem
            v-model="form.endDate"
            showType="dialog"
            prop="endDate"
            form-type="datePicker"
            label="计划结束时间"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            placeholder="请选择计划结束时间"
            :isMobile="isMobile"
            :disabled="disabled"
            required
            label-position="top"
            :input-full-width="true"
          />
        </div>

        <div :class="fromClass" v-if="form.completeStartDate">
          <CustomFormItem
            v-model="form.completeStartDate"
            showType="dialog"
            prop="completeStartDate"
            form-type="datePicker"
            label="完成开始时间"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            placeholder="请选择完成开始时间"
            :isMobile="isMobile"
            :disabled="disabled"
            required
            label-position="top"
            :inputFullWidth="true"
          />
        </div>

        <div :class="fromClass" v-if="form.completeEndDate">
          <CustomFormItem
            v-model="form.completeEndDate"
            showType="dialog"
            prop="completeEndDate"
            form-type="datePicker"
            label="完成结束时间"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            placeholder="请选择完成结束时间"
            :isMobile="isMobile"
            :disabled="disabled"
            required
            label-position="top"
            :inputFullWidth="true"
          />
        </div>
      </div>

      <div
        class="mt-[38px] mb-[16px] flex items-center border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
        v-if="
          (form.processType == 'ADJUST' || form.processType == 'COMPLETE') &&
          form.handleObj
        "
      >
        <span
          class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
        ></span>
        {{ form.processType == 'ADJUST' ? '调整信息' : '完成信息' }}
      </div>
      <div
        class="flex flex-wrap gap-[24px] pl-[8px]"
        v-if="form.processType == 'ADJUST' || form.processType == 'COMPLETE'"
      >
        <div
          :class="fromClass"
          class="!mb-0"
          v-if="form.processType == 'ADJUST'"
        >
          <CustomFormItem
            v-if="
              form.processType == 'ADJUST' &&
              form.handleObj &&
              form.handleObj.startDate
            "
            v-model="form.handleObj.startDate"
            showType="dialog"
            prop="startTime"
            form-type="datePicker"
            label="调整开始时间"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            placeholder="调整开始时间"
            :isMobile="isMobile"
            :disabled="disabled"
            required
            label-position="top"
            :inputFullWidth="true"
          />

          <!-- <CustomFormItem
            v-if="form.processType == 'COMPLETE'"
            v-model="form.startDate"
            showType="dialog"
            prop="startDate"
            form-type="datePicker"
            label="实际开始时间"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            placeholder="实际开始时间"
            :isMobile="isMobile"
            :disabled="disabled"
            required
            label-position="top"
            :inputFullWidth="true"
          /> -->
        </div>

        <div :class="fromClass" class="!mb-0">
          <CustomFormItem
            v-if="
              form.processType == 'ADJUST' &&
              form.handleObj &&
              form.handleObj.endDate
            "
            v-model="form.handleObj.endDate"
            showType="dialog"
            prop="endDate"
            form-type="datePicker"
            label="调整完成时间"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            placeholder="调整完成时间"
            :isMobile="isMobile"
            :disabled="disabled"
            required
            label-position="top"
            :inputFullWidth="true"
          />

          <CustomFormItem
            v-if="form.processType == 'COMPLETE'"
            v-model="form.endDate"
            showType="dialog"
            prop="endDate"
            form-type="datePicker"
            label="实际完成时间"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            placeholder="实际完成时间"
            :isMobile="isMobile"
            :disabled="disabled"
            required
            label-position="top"
            :inputFullWidth="true"
          />
        </div>

        <div class="mb-[10px] w-full">
          <Vditor
            v-if="form.handleObj?.description"
            :height="300"
            :theme="themeStore.theme"
            v-model="form.handleObj.description"
            :disabled="disabled"
          />
          <Vditor
            v-if="form.handleObj?.delayDesc"
            :height="300"
            :theme="themeStore.theme"
            v-model="form.handleObj.delayDesc"
            :disabled="disabled"
          />
        </div>
      </div>
      <div
        class="mt-[38px] mb-[16px] flex items-center border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
        v-if="form.id"
      >
        <span
          class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
        ></span>
        计划状态
      </div>
      <div class="flex flex-wrap justify-between pl-[8px]" v-if="form.id">
        <div :class="statusClass">
          <CustomFormItem
            v-model="form.startDate"
            showType="dialog"
            prop="startDate"
            form-type=""
            label="计划状态"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            placeholder="请选择计划状态"
            :isMobile="isMobile"
            :disabled="disabled"
            required
          >
            <div>
              <CustomTag
                :padding="16"
                class="inline-block !h-[32px]"
                :customType="
                  CompletionFormatTag[form.status as keyof CompletionFormat]
                    .type
                "
              >
                {{
                  CompletionFormatTag[form.status as keyof CompletionFormat]
                    .text
                }}
              </CustomTag>
            </div>
          </CustomFormItem>
        </div>

        <div :class="statusClass">
          <CustomFormItem
            v-model="form.startDate"
            showType="dialog"
            prop="startDate"
            form-type=""
            label="逾期时间"
            :isMobile="isMobile"
            :disabled="disabled"
          >
            <div>
              <CustomTag
                :padding="16"
                class="inline-block !h-[32px]"
                :customType="isOverEndTime ? 'warning' : 'success'"
              >
                {{ overEndTime }}
              </CustomTag>
            </div>
          </CustomFormItem>
        </div>
      </div>
    </Form>
  </div>
</template>

<script setup lang="ts">
import { getSystemTimeApi } from '@planManage/api/contract'
import { getPlanSelectList } from '@planManage/api/contract/index'
import { GetTemplateConfigRES } from '@planManage/api/contract/types'
import { TemplateTypeQuery } from '@planManage/api/contract/types'
import { CompletionFormat, CompletionFormatTag } from '@planManage/enums'
import { CompletionFormatOptions } from '@planManage/enums/index'
import { NodeType } from '@planManage/enums/index'
import { formatOverTime } from '@planManage/hooks'
import { useAppStore, useBaseStore, useThemeStore } from '@planManage/store'

import { computed, defineExpose, onMounted, ref, watch } from 'vue'

import { FormInstance } from 'element-plus'

import { CustomFormItem, Form, UserSelectSearch, Vditor } from '@monorepo/ui'

const appStore = useAppStore()

const Base = useBaseStore()
const themeStore = useThemeStore()

const props = defineProps<{
  form: any
  templateList: GetTemplateConfigRES[]
  isMobile: boolean
  disabled: boolean
}>()

const getValidator = (item: GetTemplateConfigRES) => {
  return (rule: unknown, value: unknown, callback: (error?: Error) => void) => {
    // @ts-ignore
    if (Array.isArray(item.leader) && item.leader?.length) {
      callback()
    } else {
      callback(new Error('请选择'))
    }
  }
}

const fromClass = computed(() => {
  if (props.isMobile) {
    return 'w-full'
  }

  return 'w-[calc(50%-12px)] mb-[24px]'
})

const statusClass = computed(() => {
  if (props.isMobile) {
    return 'w-full'
  }
  return 'w-[calc(50%-15px)] mb-[24px]'
})

const formRef = ref<FormInstance>()

const rules = ref({
  modelId: [{ required: true, message: '请选择所属型号', trigger: 'change' }],
  parentId: [{ required: true, message: '请选择合同节点', trigger: 'change' }],
  inputConditions: [
    { required: true, message: '请输入输入条件', trigger: 'change' },
  ],
  responsiblePersonId: [
    { required: true, message: '请选择责任人', trigger: 'change' },
  ],
  startDate: [
    { required: true, message: '请选择计划开始时间', trigger: 'change' },
  ],
  endDate: [
    { required: true, message: '请选择计划结束时间', trigger: 'change' },
  ],
  completionApproveId: [
    { required: true, message: '请选择完成校对人', trigger: 'change' },
  ],
  planContent: [
    { required: true, message: '请输入计划内容', trigger: 'change' },
  ],

  responsibleDepartmentId: [
    { required: true, message: '请选择责任部门', trigger: 'change' },
  ],
  completionFormat: [
    { required: true, message: '请选择完成形式', trigger: 'change' },
  ],

  developmentStage: [
    { required: true, message: '请输入研制阶段', trigger: 'change' },
  ],
})

const handleSelectedUsersUpdate = (users: any) => {
  if (users.length) {
    const user = users[users.length - 1]
    props.form.responsibleDepartmentId = user.key1
  }
}

// 获取合同节点
const getContractNode = async () => {
  const res = await getPlanSelectList(
    TemplateTypeQuery.CONTRACT,
    props.form.modelId
  )
  Base.setParentNodeList(res.info)
}

const handleModelIdChange = () => {
  getContractNode()
}

onMounted(() => {
  getContractNode()
})

// 判断是否超出结束时间
const isOverEndTime = ref(false)
const overEndTime = ref('')

const getSystemTime = async () => {
  if (props.form.overdueMinute) {
    isOverEndTime.value = true
    overEndTime.value = formatOverTime(props.form.overdueMinute * 60)
  } else {
    isOverEndTime.value = false
    overEndTime.value = '0分钟'
  }
}

watch(
  () => props.form.endDate,
  () => {
    getSystemTime()
  },
  {
    deep: true,
    immediate: true,
  }
)

defineExpose({
  formRef,
})
</script>

<style scoped lang="scss"></style>
