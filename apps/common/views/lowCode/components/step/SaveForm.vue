<template>
  <div class="save-form">
    <div class="form-content" id="form-content">
      <Form
        ref="formRef"
        :model="formInfo"
        :rules="rules"
        v-auto-animate
        :scrollToError="true"
        :scroll-into-view-options="{
          block: 'center',
          behavior: 'smooth',
        }"
      >
        <CustomFormItem
          v-model="formInfo.formName"
          label="表单名称"
          prop="formName"
          required
          showType="dialog"
          form-type="input"
          label-position="top"
          :inputFullWidth="true"
        />

        <CustomFormItem
          v-model="formInfo.formDescription"
          label="请输入表单描述"
          prop="formDescription"
          required
          showType="dialog"
          form-type="input"
          type="textarea"
          :autosize="{ minRows: 4, maxRows: 4 }"
          :maxlength="200"
          show-word-limit
          label-position="top"
          :inputFullWidth="true"
        />

        <CustomFormItem
          v-model="formInfo.groupId"
          label="所在分组"
          prop="groupId"
          required
          filterable
          allow-create
          showType="dialog"
          form-type="select"
          :options="lowCodeStore.groupSelect"
          label-position="top"
          :inputFullWidth="true"
        />

        <CustomFormItem
          v-model="formInfo.permissionType"
          label="谁可以发起"
          prop="permissionType"
          required
          showType="dialog"
          form-type="radio"
          type="radio"
          :options="[
            { label: '全部', value: InitiatorPermissionType.ALL },
            { label: '指定人员', value: InitiatorPermissionType.SPECIFIED },
          ]"
          label-position="top"
          :inputFullWidth="true"
          @change="handleFormAdminTypeChange"
        />

        <CustomFormItem
          v-if="formInfo.permissionType === '2'"
          v-model="formInfo.userId"
          label="指定发起人员"
          prop="userId"
          :userNicknameMap="lowCodeStore.userNicknameMap"
          :options="lowCodeStore.userSelect"
          required
          showType="dialog"
          form-type="userSelectSearch"
          label-position="top"
          :inputFullWidth="true"
        />

        <CustomFormItem
          v-model="formInfo.formAdminType"
          label="表单管理员"
          prop="formAdminType"
          required
          showType="dialog"
          form-type="radio"
          type="radio"
          :options="[
            { label: '发起人', value: '1' },
            { label: '指定人员', value: '2' },
          ]"
          label-position="top"
          :inputFullWidth="true"
          @change="handleFormAdminTypeChange"
        />

        <CustomFormItem
          v-if="formInfo.formAdminType === '2'"
          v-model="formInfo.formAdminUserId"
          label="指定表单管理员"
          prop="formAdminUserId"
          :userNicknameMap="lowCodeStore.userNicknameMap"
          :options="lowCodeStore.userSelect"
          required
          showType="dialog"
          form-type="userSelectSearch"
          label-position="top"
          :inputFullWidth="true"
        />
      </Form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineExpose, reactive, ref } from 'vue'

import type { FormInstance, FormRules } from 'element-plus'

// 使用Element Plus组件，无需额外导入
import { CustomFormItem, Form } from '@monorepo/ui'

import { useLowCode } from '../../../../store/modules/lowCode'
import { InitiatorPermissionType } from '../../config/index'

// 定义表单信息接口
interface FormInfo {
  id?: string
  formName: string
  formDescription: string
  userId: string[]
  permissionType: string
  formAdminType: string
  formAdminUserId: string[]
  groupId: string
}

// 定义props
interface Props {
  formInfo: FormInfo
}

// 接收props
const props = defineProps<Props>()

const lowCodeStore = useLowCode()

const formRef = ref<FormInstance>()

// 验证props
if (!props.formInfo) {
  console.error('SaveForm组件需要接收formInfo属性')
}

const handleFormAdminTypeChange = (value: any) => {
  const formContent = document.getElementById('form-content')
  if (formContent) {
    setTimeout(() => {
      formContent.scrollTo({
        top: formContent.scrollHeight,
        behavior: 'smooth',
      })
    }, 300)
  }
}

const rules = reactive<FormRules>({
  formName: [{ required: true, message: '请输入表单名称', trigger: 'change' }],
  formDescription: [
    { required: true, message: '请输入表单描述', trigger: 'change' },
  ],
  permissionType: [
    { required: true, message: '请选择谁可以发起', trigger: 'change' },
  ],
  formAdminType: [
    { required: true, message: '请选择表单管理员', trigger: 'change' },
  ],
  formAdminUserId: [
    { required: true, message: '请选择表单管理员', trigger: 'change' },
  ],
  userId: [
    { required: true, message: '请选择指定发起人员', trigger: 'change' },
  ],
  groupId: [{ required: true, message: '请选择所在分组', trigger: 'change' }],
})

defineExpose({
  formRef,
})
</script>

<style scoped lang="scss">
.save-form {
  padding: 24px;
  padding-top: 0;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  .form-header {
    margin-bottom: 24px;
    padding-bottom: 16px;

    h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: var(--text-primary);
    }
  }
  :deep(.el-form-item) {
    &::after {
      display: none;
    }
  }

  .form-content {
    padding-bottom: 20px;
    padding-right: 10px;
    height: 60vh;
    overflow-y: auto;
    overflow-x: hidden;

    scrollbar-width: thin;
    scrollbar-color: var(--fill-darker) var(--fill-light);

    &::-webkit-scrollbar {
      width: 8px !important;
      height: 8px !important;
    }

    &::-webkit-scrollbar-track {
      background: var(--fill-light) !important;
      border-radius: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: linear-gradient(
        135deg,
        var(--fill-darker) 0%,
        var(--border-dark) 100%
      ) !important;
      border-radius: 4px;
      transition: background 0.3s ease;

      &:hover {
        background: linear-gradient(
          135deg,
          var(--text-regular) 0%,
          var(--fill-darker) 100%
        ) !important;
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .save-form {
    padding: 16px;
    margin: 0 16px;
  }
}
</style>
