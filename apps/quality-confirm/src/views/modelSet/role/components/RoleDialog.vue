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
        :label-width="100"
        label-position="left"
      >
        <FormItem label="角色名称：" prop="roleName">
          <Input
            v-model="form.roleName"
            clearable
            maxlength="100"
            placeholder="请输入角色名称"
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
  checkRoleNameUniqueApi,
  createRoleApi,
  updateRoleApi,
} from '@quality/api/wave/role'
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

import { Button, Dialog, Form, FormItem, Input } from '@monorepo/ui'

const mode = ref<'create' | 'modify'>('create')

const getMode = computed(() => {
  if (mode.value === 'create') {
    return '新增角色'
  } else {
    return '编辑角色'
  }
})

const dialogFormVisible = ref(false)
const ruleFormRef = ref<FormInstance>()

// 自定义验证规则：校验角色名称唯一性
const validateRoleName = async (_: any, value: any, callback: any) => {
  if (!value || !value.trim()) {
    callback(new Error('请输入角色名称'))
    return
  }
  if (value.trim().length < 1 || value.trim().length > 100) {
    callback(new Error('角色名称长度应在1-100字符之间'))
    return
  }
  // 校验唯一性
  try {
    const { status, info } = await checkRoleNameUniqueApi(
      value.trim(),
      form.value.id
    )
    if (status) {
      if (info === false) {
        callback(new Error('角色名称已存在'))
      } else {
        callback()
      }
    } else {
      callback()
    }
  } catch {
    callback()
  }
}

const rules = reactive<FormRules>({
  roleName: [
    {
      required: true,
      message: '请输入角色名称',
      trigger: ['blur'],
    },
    {
      validator: validateRoleName as any,
      trigger: ['blur', 'change'],
    },
  ],
})

/**
 * 表单数据
 */
const baseForm = {
  id: undefined,
  roleName: '',
}
const form = ref<any>(cloneDeep(baseForm))

/**
 * 创建或编辑角色
 */
const loading = ref(false)
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (valid) {
      loading.value = true
      try {
        if (mode.value === 'create') {
          const { status } = await createRoleApi({
            roleName: form.value.roleName.trim(),
          })
          if (!status) return
          ElMessage.success('创建成功')
          form.value = cloneDeep(baseForm)
        } else if (mode.value === 'modify') {
          const { status } = await updateRoleApi({
            id: form.value.id,
            roleName: form.value.roleName.trim(),
          })
          if (!status) return
          ElMessage.success('修改成功')
        }
        eventbus.$emit('queryRoleTable', null)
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
  eventbus.$on('openRoleDialog', (data: any) => {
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
  eventbus.$off('openRoleDialog')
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
