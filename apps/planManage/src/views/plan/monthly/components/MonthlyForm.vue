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
        padding: isMobile ? '0 20px ' : '0 10px 0 20px',
      }"
    >
      <div class="flex w-full flex-wrap gap-x-[24px] gap-y-[12px]">
        <div
          class="flex-1"
          :style="{ minWidth: `${minWidth}px` }"
          :class="appStore.isMobile ? '!max-w-full' : '!max-w-1/2'"
          ref="markDomRef"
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
            label-position="top"
            :input-full-width="true"
          />
        </div>

        <div
          class="flex-1"
          :style="{ minWidth: `${minWidth}px`, maxWidth: `${markWidth}px` }"
          :class="appStore.isMobile ? '!max-w-full' : ''"
        >
          <CustomFormItem
            v-model="form.modelId"
            showType="dialog"
            prop="modelId"
            form-type="select"
            label="合同节点"
            :options="Base.modelList"
            placeholder="请选择合同节点"
            :isMobile="isMobile"
            :disabled="disabled"
            required
            :clearable="false"
            label-position="top"
            :input-full-width="true"
          />
        </div>

        <div
          class="flex-1"
          :style="{ minWidth: `${minWidth}px`, maxWidth: `${markWidth}px` }"
          :class="appStore.isMobile ? '!max-w-full' : ''"
        >
          <CustomFormItem
            v-model="form.parentId"
            showType="dialog"
            prop="parentId"
            form-type="select"
            label="年度节点"
            :options="Base.modelList"
            placeholder="请选择年度节点"
            :isMobile="isMobile"
            :disabled="disabled"
            required
            :clearable="false"
            label-position="top"
            :input-full-width="true"
          />
        </div>

        <div
          class="flex-1"
          :style="{ minWidth: `${minWidth}px`, maxWidth: `${markWidth}px` }"
          :class="appStore.isMobile ? '!max-w-full' : ''"
        >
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

        <div
          class="flex-1"
          :style="{ minWidth: `${minWidth}px`, maxWidth: `${markWidth}px` }"
          :class="appStore.isMobile ? '!max-w-full' : ''"
        >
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
            label-position="top"
            :input-full-width="true"
          />
        </div>

        <div
          class="flex-1"
          :style="{ minWidth: `${minWidth}px`, maxWidth: `${markWidth}px` }"
          :class="appStore.isMobile ? '!max-w-full' : ''"
        >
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

        <div
          class="flex-1"
          :style="{ minWidth: `${minWidth}px`, maxWidth: `${markWidth}px` }"
          :class="appStore.isMobile ? '!max-w-full' : ''"
        >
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
            required
            label-position="top"
            :input-full-width="true"
          />
        </div>

        <div
          class="flex-1"
          :style="{ minWidth: `${minWidth}px`, maxWidth: `${markWidth}px` }"
          :class="appStore.isMobile ? '!max-w-full' : ''"
        >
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
            label-position="top"
            :input-full-width="true"
          />
        </div>

        <div
          class="flex-1"
          :style="{ minWidth: `${minWidth}px`, maxWidth: `${markWidth}px` }"
          :class="appStore.isMobile ? '!max-w-full' : ''"
        >
          <CustomFormItem
            v-model="form.responsibleDepartmentId"
            showType="dialog"
            prop="responsibleDepartmentId"
            form-type="cascader"
            label="责任部门"
            collapse-tags
            collapse-tags-tooltip
            :show-all-levels="false"
            :max-collapse-tags="999"
            :checkStrictly="true"
            placeholder="请输入责任部门"
            required
            :options="Base.deptList"
            :props="{
              value: 'id',
              label: 'deptName',
              children: 'children',
              checkStrictly: true,
            }"
            label-position="top"
            :input-full-width="true"
          />
        </div>

        <div
          class="flex-1"
          :style="{ minWidth: `${minWidth}px`, maxWidth: `${markWidth}px` }"
          :class="appStore.isMobile ? '!max-w-full' : ''"
        >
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
            label-position="top"
            :input-full-width="true"
          />
        </div>

        <div
          class="flex-1"
          :style="{ minWidth: `${minWidth}px`, maxWidth: `${markWidth}px` }"
          :class="appStore.isMobile ? '!max-w-full' : ''"
        >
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
            :input-full-width="true"
          />
        </div>

        <div
          class="flex-1"
          :style="{ minWidth: `${minWidth}px`, maxWidth: `${markWidth}px` }"
          :class="appStore.isMobile ? '!max-w-full' : ''"
        >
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

        <template v-for="item in templateList" :key="item.id">
          <div
            class="flex-1"
            :style="{ minWidth: `${minWidth}px` }"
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
              label-position="top"
              :input-full-width="true"
            />
          </div>
        </template>

        <div
          class="flex-1"
          :style="{ minWidth: `${minWidth}px`, maxWidth: `${markWidth}px` }"
          :class="appStore.isMobile ? '!max-w-full' : ''"
        >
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
            label-position="top"
            :input-full-width="true"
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

import { useAppStore } from '@/store/modules/app'

import { NodeType, PlanType } from '../../enum'

const appStore = useAppStore()

const Base = useBaseStore()
const minWidth = 400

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

  planContent: [
    { required: true, message: '请输入计划内容', trigger: 'change' },
  ],
  developmentStage: [
    { required: true, message: '请输入研制阶段', trigger: 'change' },
  ],
  inputConditions: [
    { required: true, message: '请输入输入条件', trigger: 'change' },
  ],
  responsibleDepartmentId: [
    { required: true, message: '请选择责任部门', trigger: 'change' },
  ],
  completionApproveId: [
    { required: true, message: '请选择完成校对人', trigger: 'change' },
  ],
  parentId: [{ required: true, message: '请选择年度节点', trigger: 'change' }],
})

defineExpose({
  formRef,
})
</script>

<style scoped lang="scss"></style>
