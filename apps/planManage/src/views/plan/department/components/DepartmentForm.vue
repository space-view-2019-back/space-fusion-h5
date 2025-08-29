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
      require-asterisk-position="left"
      class="h-full"
      :scrollToError="true"
      :scroll-into-view-options="{
        block: 'center',
        behavior: 'smooth',
      }"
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
            v-model="form.projectInfo"
            showType="dialog"
            prop="projectInfo"
            form-type="input"
            label="所属项目"
            placeholder="请输入所属项目"
            :isMobile="isMobile"
            :disabled="disabled"
            required
            :clearable="false"
            label-position="top"
            :inputFullWidth="true"
          />
        </div>
        <div :class="fromClass">
          <CustomFormItem
            v-model="form.responsibleDepartmentId"
            showType="dialog"
            prop="responsibleDepartmentId"
            form-type="select"
            select-type="selectV2"
            label="所属部门"
            placeholder="请选择所属部门"
            :showSelectBorder="true"
            collapse-tags
            collapse-tags-tooltip
            :show-all-levels="false"
            :max-collapse-tags="999"
            :checkStrictly="true"
            filterable
            :options="Base.deptList"
            :disabled="disabled"
            :label-position="'top'"
            :inputFullWidth="true"
            :isMobile="isMobile"
            :props="{
              value: 'id',
              label: 'deptName',
              children: 'children',
              checkStrictly: true,
            }"
          />
        </div>
        <div :class="fromClass">
          <CustomFormItem
            v-model="form.planLevel"
            showType="dialog"
            prop="planLevel"
            form-type="select"
            :showSelectBorder="true"
            label="计划类型"
            :options="[
              {
                label: '公司级',
                value: '1',
              },
              {
                label: '部门级',
                value: '2',
              },
            ]"
            placeholder="请选择计划类型"
            :isMobile="isMobile"
            :disabled="disabled"
            required
            :clearable="false"
            label-position="top"
            :inputFullWidth="true"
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
            :inputFullWidth="true"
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
            required
            :inputFullWidth="true"
            label-position="top"
          >
            <UserSelectSearch
              v-model="form.responsiblePersonId"
              :options="Base.userSelect"
              user-dialog-title="责任人"
              :Base="Base"
              :inputFull="true"
              :left-border-radius="true"
              :isMobile="isMobile"
              :class="
                disabled ? '!bg-(--form-label)' : '!bg-(--user-select-bg)'
              "
              :disabled="disabled"
            />
          </CustomFormItem>
        </div>
        <div :class="fromClass">
          <CustomFormItem
            v-model="form.responsibleDepartmentId"
            showType="dialog"
            prop="responsibleDepartmentId"
            form-type="select"
            select-type="selectV2"
            label="责任部门"
            placeholder="请选择责任部门"
            collapse-tags
            collapse-tags-tooltip
            :show-all-levels="false"
            :max-collapse-tags="999"
            :checkStrictly="true"
            filterable
            required
            :options="Base.deptList"
            :disabled="disabled"
            :label-position="'top'"
            :inputFullWidth="true"
            :showSelectBorder="true"
            :isMobile="isMobile"
            :props="{
              value: 'id',
              label: 'deptName',
              children: 'children',
              checkStrictly: true,
            }"
          />
        </div>
        <div :class="fromClass">
          <CustomFormItem
            v-model="form.planLabel"
            showType="dialog"
            prop="planLabel"
            form-type="select"
            label="计划标签"
            :options="[
              {
                label: '专业室',
                value: '1',
              },
              {
                label: '项目组',
                value: '2',
              },
            ]"
            placeholder="请选择计划标签"
            :isMobile="isMobile"
            :disabled="disabled"
            required
            :showSelectBorder="true"
            :clearable="false"
            label-position="top"
            :inputFullWidth="true"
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
            :user-nickname-map="Base.userNicknameMap"
            :isMobile="isMobile"
            :disabled="disabled"
            required
            :inputFullWidth="true"
            label-position="top"
          >
            <UserSelectSearch
              v-model="form.completionApproveId"
              :options="Base.userSelect"
              user-dialog-title="完成校对人"
              :Base="Base"
              :inputFull="true"
              :isMobile="isMobile"
              :left-border-radius="true"
              :class="
                disabled ? '!bg-(--form-label)' : '!bg-(--user-select-bg)'
              "
              :disabled="disabled"
            />
          </CustomFormItem>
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
            required
            label-position="top"
            :inputFullWidth="true"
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
            :inputFullWidth="true"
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
import { GetTemplateConfigRES } from '@planManage/api/contract/types'
import { CompletionFormat, CompletionFormatTag } from '@planManage/enums'
import { NodeType } from '@planManage/enums/index'
import { formatOverTime } from '@planManage/hooks'
import { useAppStore, useBaseStore } from '@planManage/store'

import { computed, defineExpose, ref, watch } from 'vue'

import { FormInstance } from 'element-plus'

import { CustomFormItem, Form, UserSelectSearch } from '@monorepo/ui'

const appStore = useAppStore()

const Base = useBaseStore()
const minWidth = 300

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

const formRef = ref<FormInstance>()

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

const rules = ref({
  projectInfo: [
    { required: true, message: '请输入所属项目', trigger: ['change', 'blur'] },
  ],
  responsiblePersonId: [
    { required: true, message: '请选择责任人', trigger: ['change', 'blur'] },
  ],
  completionFormat: [
    { required: true, message: '请输入完成形式', trigger: ['change', 'blur'] },
  ],
  startDate: [
    {
      required: true,
      message: '请选择计划开始时间',
      trigger: ['change', 'blur'],
    },
  ],
  endDate: [
    {
      required: true,
      message: '请选择计划结束时间',
      trigger: ['change', 'blur'],
    },
  ],
  completionApproveId: [
    {
      required: true,
      message: '请选择完成校对人',
      trigger: ['change', 'blur'],
    },
  ],
  planContent: [
    { required: true, message: '请输入计划内容', trigger: ['change', 'blur'] },
  ],
  developmentStage: [
    { required: true, message: '请输入研制阶段', trigger: ['change', 'blur'] },
  ],
  inputConditions: [
    { required: true, message: '请输入输入条件', trigger: ['change', 'blur'] },
  ],
})

// 判断是否超出结束时间
const isOverEndTime = ref(false)
const overEndTime = ref('')

const getSystemTime = async () => {
  const res = await getSystemTimeApi()
  const systemTime = res.info as string

  let completeEndDate: number

  if (props.form.completeEndDate) {
    completeEndDate = new Date(props.form.completeEndDate).getTime() / 1000
  } else {
    completeEndDate = Number(systemTime)
  }

  const endDate = new Date(props.form.endDate).getTime() / 1000

  if (Number(completeEndDate) > endDate) {
    isOverEndTime.value = true
    const overSeconds = Number(completeEndDate) - endDate
    overEndTime.value = formatOverTime(overSeconds)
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
