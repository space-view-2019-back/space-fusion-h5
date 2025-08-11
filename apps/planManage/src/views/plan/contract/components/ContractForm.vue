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
        padding: isMobile ? '0 20px' : '0 0 0 20px',
      }"
    >
      <div
        class="mb-[16px] flex items-center border-b border-(--border-dark) pb-[52px] font-bold text-(--text-primary)"
      >
        <span
          class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
        ></span>
        基本信息
      </div>

      <div class="flex flex-wrap gap-[24px] pl-[8px]">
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
            label-position="top"
            :inputFullWidth="true"
          />
        </div>

        <div :class="fromClass">
          <CustomFormItem
            v-model="form.responsiblePersonId"
            :options="Base.userSelect"
            :user-nickname-map="Base.userNicknameMap"
            :isMobile="isMobile"
            :disabled="disabled"
            showType="dialog"
            prop="responsiblePersonId"
            form-type=""
            userDialogTitle="责任人"
            required
            label="责任人"
            label-position="top"
            placeholder="请选择责任人"
            @update:selected-users="handleSelectedUsersUpdate"
            :inputFullWidth="true"
          >
            <UserSelectSearch
              v-model="form.responsiblePersonId"
              :options="Base.userSelect"
              user-dialog-title="责任人"
              :Base="Base"
              :inputFull="true"
              :left-border-radius="true"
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
            :label-position="disabled ? '' : 'top'"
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
            v-model="form.completionFormat"
            showType="dialog"
            prop="completionFormat"
            form-type="select"
            :options="CompletionFormatOptions"
            select-type="select"
            label="完成形式"
            labelInfo=""
            clearable
            placeholder="请输入完成形式"
            :isMobile="isMobile"
            :disabled="disabled"
            :label-position="disabled ? '' : 'top'"
            :inputFullWidth="true"
          />
        </div>

        <!-- <template v-for="item in templateList" :key="item.id">
          <div class="w-1/2">
            <CustomFormItem
              v-model="form.approveId"
              showType="dialog"
              prop="approveId"
              form-type="userSelect"
              label="完成校对人"
              :options="Base.userSelect"
              placeholder="请选择完成校对人"
              :user-nickname-map="Base.userNicknameMap"
              :isMobile="isMobile"
              v-if="
                item.nodeType == NodeType.APPROVER_SINGLE ||
                item.nodeType == NodeType.APPROVER_MULTIPLE
              "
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
              :inputFullWidth="true"
            />
          </div>
        </template> -->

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
            label-position="top"
            required
            :inputFullWidth="true"
          >
            <UserSelectSearch
              v-model="form.completionApproveId"
              :options="Base.userSelect"
              user-dialog-title="完成校对人"
              :Base="Base"
              :inputFull="true"
              :left-border-radius="true"
            />
          </CustomFormItem>
        </div>
      </div>

      <div
        class="mt-[82px] mb-[16px] flex items-center border-b border-(--border-dark) pb-[52px] font-bold text-(--text-primary)"
      >
        <span
          class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
        ></span>
        时间信息
      </div>
      <div class="flex flex-wrap gap-[24px] pl-[8px]">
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
      </div>
    </Form>
  </div>
</template>

<script setup lang="ts">
import {
  GetTemplateConfigRES,
  SaveInfoApiData,
} from '@planManage/api/contract/types'
import { CompletionFormatOptions } from '@planManage/enums'
import { NodeType, PlanType } from '@planManage/enums/index'
import { useBaseStore } from '@planManage/store/modules/baseManage'
import { tryOnBeforeUnmount } from '@vueuse/core'

import {
  computed,
  defineEmits,
  defineExpose,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage, FormInstance } from 'element-plus'

import {
  BaseDialog,
  Button,
  CustomFormItem,
  Dialog,
  ExamineProcess,
  Form,
  Input,
  UserSelectSearch,
} from '@monorepo/ui'

const Base = useBaseStore()

const props = defineProps<{
  form: any
  templateList: GetTemplateConfigRES[]
  isMobile: boolean
  disabled: boolean
}>()

onMounted(() => {
  console.log(props.form, 'props.form')
})

const fromClass = computed(() => {
  if (props.isMobile) {
    return 'w-full'
  }

  return 'w-[calc(50%-12px)]'
})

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

const rules = ref({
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
    { required: true, message: '请选择所属部门', trigger: 'change' },
  ],
})

const handleSelectedUsersUpdate = (users: any) => {
  if (users.length) {
    const user = users[users.length - 1]
    props.form.responsibleDepartmentId = user.key1
  }
}

defineExpose({
  formRef,
})
</script>

<style scoped lang="scss"></style>
