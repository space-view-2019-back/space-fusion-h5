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
        :label-width="140"
        label-position="left"
      >
        <FormItem label="型号角色绑定：" prop="modelRoleId">
          <SelectV2
            v-model="form.modelRoleId"
            placeholder="请选择型号角色绑定"
            clearable
            filterable
            :options="modelRoleList"
          />
        </FormItem>
        <CustomFormItem
          prop="userId"
          v-model="form.userId"
          form-type="userSelectSearch"
          label="用户选择"
          userDialogTitle="用户"
          required
          :options="userStore.userList"
          inputFullWidth
          :userNicknameMap="userStore.idNicknameMap"
          @update:model-value="handleUserChange"
        />
      </Form>
    </div>
    <template #footer>
      <Button
        @click="dialogFormVisible = false"
        type="primary"
        link
        style="margin-left: auto"
        size="small"
      >
        取消
      </Button>
      <Button
        type="primary"
        :loading="loading"
        @click="handleConfirm(ruleFormRef)"
        size="small"
      >
        确定
      </Button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import {
  saveModelRoleUserApi,
  updateModelRoleUserApi,
} from '@quality/api/wave/modelRoleUser'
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
  SelectV2,
} from '@monorepo/ui'

defineProps<{
  modelRoleList: any[]
  userStore: any
}>()

const mode = ref<'create' | 'modify'>('create')

const getMode = computed(() => {
  if (mode.value === 'create') {
    return '新增型号角色用户'
  } else {
    return '编辑型号角色用户'
  }
})

const dialogFormVisible = ref(false)
const ruleFormRef = ref<FormInstance>()

const rules = reactive<FormRules>({
  modelRoleId: [
    {
      required: true,
      message: '请选择型号角色绑定',
      trigger: ['blur', 'change'],
    },
  ],
  userId: [
    {
      required: true,
      message: '请选择用户',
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
  modelRoleId: '',
  userId: '',
}
const form = ref<any>(cloneDeep(baseForm))

/**
 * 创建或编辑型号角色用户
 */
const loading = ref(false)
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (valid) {
      loading.value = true
      try {
        if (mode.value === 'create') {
          const { status } = await saveModelRoleUserApi(
            form.value.modelRoleId,
            form.value.userId
          )
          if (!status) return
          ElMessage.success('创建成功')
          form.value = cloneDeep(baseForm)
        } else if (mode.value === 'modify') {
          const { status } = await updateModelRoleUserApi(
            form.value.id,
            form.value.modelRoleId,
            form.value.userId
          )
          if (!status) return
          ElMessage.success('修改成功')
        }
        eventbus.$emit('queryModelRoleUserTable', null)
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
  eventbus.$on('openModelRoleUserDialog', async (data: any) => {
    if (data.mode === 'create') {
      form.value = cloneDeep(baseForm)
      mode.value = 'create'
    } else {
      mode.value = 'modify'
      form.value = { ...data.row }
    }
    setTimeout(() => {
      nextTick(() => {
        ruleFormRef.value?.clearValidate()
      })
    }, 0)
    dialogFormVisible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('openModelRoleUserDialog')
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
