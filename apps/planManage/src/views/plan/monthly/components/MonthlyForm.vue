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
      :scrollToError="true"
      :scroll-into-view-options="{
        block: 'center',
        behavior: 'smooth',
      }"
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
            showType="dialog"
            prop="modelId"
            form-type="select"
            label="所属型号"
            :options="Base.modelList"
            placeholder="请选择型号"
            :isMobile="isMobile"
            :disabled="disabled"
            filterable
            :clearable="false"
            label-position="top"
            :inputFullWidth="true"
            :showSelectBorder="true"
          />
        </div>

        <div :class="fromClass">
          <CustomFormItem
            v-model="form.parentId"
            showType="dialog"
            prop="parentId"
            form-type="select"
            label="年度节点"
            :options="Base.parentNodeList"
            placeholder="请选择年度节点"
            :isMobile="isMobile"
            :disabled="disabled"
            required
            :clearable="false"
            label-position="top"
            :inputFullWidth="true"
            :showSelectBorder="true"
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
              :class="disabled ? '' : '!bg-(--user-select-bg)'"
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
            :input-full-width="true"
            :showSelectBorder="true"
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
            label-position="top"
            :inputFullWidth="true"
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
            :isMobile="isMobile"
            :disabled="disabled"
            label-position="top"
            :inputFullWidth="true"
          />
        </div>
        <div :class="fromClass">
          <CustomFormItem
            v-model="form.completionFormat"
            showType="dialog"
            prop="completionFormat"
            form-type="input"
            label="完成形式"
            labelInfo=""
            placeholder="请输入完成形式"
            :isMobile="isMobile"
            :disabled="disabled"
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
              :isMobile="isMobile"
              :Base="Base"
              :inputFull="true"
              :left-border-radius="true"
              :class="disabled ? '' : '!bg-(--user-select-bg)'"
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
import { getPlanSelectList } from '@planManage/api/contract/index'
import { GetTemplateConfigRES } from '@planManage/api/contract/types'
import { CompletionFormat, CompletionFormatTag } from '@planManage/enums'
import { formatOverTime } from '@planManage/hooks'
import { useBaseStore } from '@planManage/store'

import { computed, defineExpose, onMounted, ref, watch } from 'vue'

import { FormInstance } from 'element-plus'

import { CustomFormItem, Form, UserSelectSearch } from '@monorepo/ui'

const Base = useBaseStore()

const props = defineProps<{
  form: any
  templateList: GetTemplateConfigRES[]
  isMobile: boolean
  disabled: boolean
}>()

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
  modelId: [{ required: true, message: '请选择所属型号', trigger: 'change' }],
  responsiblePersonId: [
    { required: true, message: '请选择责任人', trigger: 'change' },
  ],
  planContent: [
    { required: true, message: '请输入计划内容', trigger: 'change' },
  ],

  startDate: [
    { required: true, message: '请选择计划开始时间', trigger: 'change' },
  ],
  endDate: [
    { required: true, message: '请选择计划结束时间', trigger: 'change' },
  ],

  responsibleDepartmentId: [
    { required: true, message: '请选择责任部门', trigger: 'change' },
  ],
  completionApproveId: [
    { required: true, message: '请选择完成校对人', trigger: 'change' },
  ],
  parentId: [{ required: true, message: '请选择年度节点', trigger: 'change' }],
})

// 获取年度计划节点
const getAnnualNode = async () => {
  if (!Base.parentNodeList.length) {
    const res = await getPlanSelectList('ANNUAL')
    Base.setParentNodeList(res.info)
  }
}

onMounted(() => {
  getAnnualNode()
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

<style scoped lang="scss">
:deep(.el-form-item__label) {
  padding-bottom: 0 !important;
}

:deep(.el-form-item__content) {
  line-height: normal !important;
}
</style>
