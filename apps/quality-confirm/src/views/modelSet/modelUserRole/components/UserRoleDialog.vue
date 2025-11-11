<template>
  <Dialog
    v-model:visible="dialogFormVisible"
    width="600"
    :title="getMode"
    destroy-on-close
    :close-on-click-modal="false"
  >
    <div class="dialog-body">
      <Form
        :model="form"
        ref="ruleFormRef"
        :rules="rules"
        :label-width="120"
        label-position="left"
      >
        <CustomFormItem
          prop="userId"
          v-model="form.userId"
          form-type="userSelectSearch"
          label="人员选择"
          userDialogTitle="人员"
          required
          :options="userStore.userList"
          inputFullWidth
          :userNicknameMap="userStore.idNicknameMap"
          @update:model-value="handleUserChange"
        />
        <FormItem label="型号：" prop="modelId">
          <SelectV2
            v-model="form.modelId"
            placeholder="请选择型号"
            clearable
            filterable
            :options="modelList"
          />
        </FormItem>
        <FormItem label="角色：" prop="roleId">
          <SelectV2
            v-model="form.roleId"
            placeholder="请选择角色"
            clearable
            filterable
            :options="roleList"
          />
        </FormItem>
      </Form>
    </div>
    <template #footer>
      <Button
        @click="dialogFormVisible = false"
        type="primary"
        link
        style="margin-left: auto"
      >
        取消
      </Button>
      <Button
        type="primary"
        :loading="loading"
        @click="handleConfirm(ruleFormRef)"
      >
        确定
      </Button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import {
  createModelUserRoleApi,
  updateModelUserRoleApi,
} from '@quality/api/wave/modelUserRole'
import eventbus from '@quality/utils/eventbus'
import { cloneDeep } from 'lodash-es'

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
} from 'vue'

import { ElMessage, FormInstance, FormRules } from 'element-plus'

import {
  Button,
  CustomFormItem,
  Dialog,
  Form,
  FormItem,
  Input,
  SelectV2,
} from '@monorepo/ui'

defineProps<{
  modelList: any[]
  roleList: any[]
  userStore: any
}>()

const mode = ref<'create' | 'modify'>('create')

const getMode = computed(() => {
  if (mode.value === 'create') {
    return '新增用户型号角色关联'
  } else {
    return '编辑用户型号角色关联'
  }
})

const dialogFormVisible = ref(false)
const ruleFormRef = ref<FormInstance>()

const rules = reactive<FormRules>({
  userId: [
    {
      required: true,
      message: '请选择用户',
      trigger: ['blur', 'change'],
    },
  ],
  modelId: [
    {
      required: true,
      message: '请选择型号',
      trigger: ['blur', 'change'],
    },
  ],
  roleId: [
    {
      required: true,
      message: '请选择角色',
      trigger: ['blur', 'change'],
    },
  ],
})

const handleUserChange = (value: any) => {
  setTimeout(() => {
    ruleFormRef.value?.validateField('userId')
  }, 100)
}

/**
 * 表单数据
 */
const baseForm = {
  id: undefined,
  userId: '',
  modelId: '',
  roleId: '',
}
const form = ref<any>(cloneDeep(baseForm))

/**
 * 创建或编辑关联
 */
const loading = ref(false)
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (valid) {
      loading.value = true
      try {
        if (mode.value === 'create') {
          const { status } = await createModelUserRoleApi({
            userId: form.value.userId,
            modelId: form.value.modelId,
            roleId: form.value.roleId,
          })
          if (!status) return
          ElMessage.success('创建成功')
          form.value = cloneDeep(baseForm)
        } else if (mode.value === 'modify') {
          const { status } = await updateModelUserRoleApi({
            id: form.value.id,
            userId: form.value.userId,
            modelId: form.value.modelId,
            roleId: form.value.roleId,
          })
          if (!status) return
          ElMessage.success('修改成功')
        }
        eventbus.$emit('queryModelUserRoleTable', null)
        dialogFormVisible.value = false
        form.value = cloneDeep(baseForm)
      } finally {
        loading.value = false
      }
    } else {
      console.log('error submit!', fields)
    }
  })
}

onMounted(() => {
  eventbus.$on('openModelUserRoleDialog', async (data: any) => {
    if (data.mode === 'create') {
      form.value = cloneDeep(baseForm)
      mode.value = 'create'
    } else {
      mode.value = 'modify'
      form.value = { ...data.row }
    }
    // 加载下拉列表
    setTimeout(() => {
      nextTick(() => {
        ruleFormRef.value?.clearValidate()
      })
    }, 0)
    dialogFormVisible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('openModelUserRoleDialog')
})
</script>

<style lang="scss" scoped>
:deep(.el-dialog__body) {
  height: calc(70vh - 120px);
  max-height: 480px;
  overflow-y: auto;
  padding: 32px 16px 20px;
}
</style>
