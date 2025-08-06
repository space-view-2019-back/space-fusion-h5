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
        :clearable="false"
        :label-position="disabled ? '' : 'top'"
        :input-full-width="true"
      />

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
        :clearable="false"
        :label-position="disabled ? '' : 'top'"
        :input-full-width="true"
      />

      <CustomFormItem
        v-model="form.planContent"
        showType="dialog"
        prop="planContent"
        type="textarea"
        form-type="input"
        label="计划内容"
        placeholder="请输入计划内容"
        :autosize="{ minRows: 4, maxRows: 12 }"
        show-word-limit
        :isMobile="isMobile"
        :disabled="disabled"
        required
        :clearable="false"
        label-position="top"
        :input-full-width="true"
      />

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

      <CustomFormItem
        v-model="form.responsiblePersonId"
        showType="dialog"
        prop="responsiblePersonId"
        form-type="userSelect"
        label="责任人"
        :options="Base.userSelect"
        placeholder="请选择责任人"
        :user-nickname-map="Base.userNicknameMap"
        :isMobile="isMobile"
        :disabled="disabled"
        required
        @update:selected-users="handleSelectedUsersUpdate"
        :input-full-width="true"
      />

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
        :label-position="disabled ? '' : 'top'"
        :input-full-width="true"
      />

      <CustomFormItem
        v-model="form.completionFormat"
        showType="dialog"
        prop="completionFormat"
        form-type="select"
        :options="CompletionFormatOptions"
        select-type="select"
        filterable
        label="完成形式"
        labelInfo=""
        placeholder="请输入完成形式"
        :isMobile="isMobile"
        :disabled="disabled"
        :label-position="disabled ? '' : 'top'"
        :input-full-width="true"
      />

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
        :input-full-width="true"
      />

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
        :input-full-width="true"
      />

      <CustomFormItem
        v-model="form.completionApproveId"
        showType="dialog"
        prop="completionApproveId"
        form-type="userSelect"
        label="完成校对人"
        :options="Base.userSelect"
        placeholder="请选择完成校对人"
        :user-nickname-map="Base.userNicknameMap"
        :isMobile="isMobile"
        :disabled="disabled"
        userDialogTitle="完成校对人"
        required
        :input-full-width="true"
      />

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
    </Form>
  </div>
</template>

<script setup lang="ts">
import {
  GetTemplateConfigRES,
  SaveInfoApiData,
} from '@planManage/api/contract/types'
import { CompletionFormatOptions } from '@planManage/enums/index'
import { NodeType } from '@planManage/enums/index'
import { useAppStore } from '@planManage/store/modules/app'
import { useBaseStore } from '@planManage/store/modules/baseManage'
import { useElementSize } from '@vueuse/core'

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
} from '@monorepo/ui'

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
const markDomRef = ref<HTMLElement>()
const { width: markWidth } = useElementSize(markDomRef)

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
    { required: true, message: '请选择责任部门', trigger: 'change' },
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
