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
      :style="{
        padding: isMobile ? '0 20px' : '0 30px',
      }"
    >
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
        required
        :clearable="false"
        :input-full-width="isMobile"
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
        :input-full-width="isMobile"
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
        :input-full-width="isMobile"
      />

      <CustomFormItem
        v-model="form.responsibleDepartmentId"
        showType="dialog"
        prop="responsibleDepartmentId"
        form-type="cascader"
        label="所属部门"
        collapse-tags
        collapse-tags-tooltip
        :show-all-levels="false"
        :max-collapse-tags="999"
        :checkStrictly="true"
        placeholder="请选择所属部门"
        required
        :options="Base.deptList"
        :props="{
          value: 'id',
          label: 'deptName',
          children: 'children',
          checkStrictly: true,
        }"
      />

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
        required
        :input-full-width="isMobile"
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
        required
        :input-full-width="isMobile"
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
        :input-full-width="isMobile"
      />

      <template v-for="item in templateList" :key="item.id">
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
          :input-full-width="isMobile"
        />
      </template>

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
        required
        :input-full-width="isMobile"
      />
    </Form>
  </div>
</template>

<script setup lang="ts">
import {
  GetTemplateConfigRES,
  SaveInfoApiData,
} from '@planManage/api/contract/types'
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
} from '@monorepo/ui'

import { NodeType, PlanType } from '../../enum'

const Base = useBaseStore()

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

const rules = ref({
  modelId: [{ required: true, message: '请选择所属型号', trigger: 'change' }],
  responsiblePersonId: [
    { required: true, message: '请选择责任人', trigger: 'change' },
  ],
  completionFormat: [
    { required: true, message: '请输入完成形式', trigger: 'change' },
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
})

defineExpose({
  formRef,
})
</script>

<style scoped lang="scss"></style>
