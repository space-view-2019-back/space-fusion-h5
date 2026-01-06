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
        <FormItem label="分系统代字：" prop="subsystemCode">
          <Input
            v-model="form.subsystemCode"
            clearable
            maxlength="50"
            placeholder="请输入分系统代字"
          />
        </FormItem>
        <FormItem label="分系统名称：" prop="subsystemName">
          <Input
            v-model="form.subsystemName"
            clearable
            maxlength="100"
            placeholder="请输入分系统名称"
          />
        </FormItem>
        <FormItem label="备注：" prop="remark">
          <Input
            v-model="form.remark"
            type="textarea"
            :rows="4"
            clearable
            maxlength="500"
            placeholder="请输入备注"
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
  checkSubsystemCodeUniqueApi,
  createSubsystemApi,
  updateSubsystemApi,
} from '@quality/api/wave/satelliteSubsystem'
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
    return '新增分系统'
  } else {
    return '编辑分系统'
  }
})

const dialogFormVisible = ref(false)
const ruleFormRef = ref<FormInstance>()

const validateSubsystemCode = async (_: any, value: any, callback: any) => {
  if (!value || !value.trim()) {
    callback(new Error('请输入分系统代字'))
  }
  try {
    const { status, info } = await checkSubsystemCodeUniqueApi(
      value.trim(),
      form.value.id
    )
    if (status) {
      if (!info) {
        callback(new Error('分系统代字已存在'))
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
  subsystemCode: [
    {
      required: true,
      message: '请输入分系统代字',
      trigger: ['blur'],
    },
    {
      validator: validateSubsystemCode as any,
      trigger: ['blur', 'change'],
    },
  ],
  subsystemName: [
    {
      required: true,
      message: '请输入分系统名称',
      trigger: ['blur', 'change'],
    },
    {
      validator: (_: any, value: any, callback: any) => {
        if (!value || !value.trim()) {
          callback(new Error('请输入分系统名称'))
        } else if (value.trim().length < 1 || value.trim().length > 100) {
          callback(new Error('分系统名称长度应在1-100字符之间'))
        } else {
          callback()
        }
      },
      trigger: ['blur', 'change'],
    },
  ],
  remark: [
    {
      validator: (_: any, value: any, callback: any) => {
        if (value && value.trim().length > 500) {
          callback(new Error('备注长度不能超过500字符'))
        } else {
          callback()
        }
      },
      trigger: ['blur', 'change'],
    },
  ],
})

/**
 * 表单数据
 */
const baseForm = {
  id: undefined,
  subsystemCode: '',
  subsystemName: '',
  remark: '',
}
const form = ref<any>(cloneDeep(baseForm))

/**
 * 创建或编辑分系统
 */
const loading = ref(false)
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (valid) {
      loading.value = true
      try {
        if (mode.value === 'create') {
          const { status } = await createSubsystemApi({
            subsystemCode: form.value.subsystemCode.trim(),
            subsystemName: form.value.subsystemName.trim(),
            remark: form.value.remark?.trim() || '',
          })
          if (!status) return
          ElMessage.success('创建成功')
          form.value = cloneDeep(baseForm)
        } else if (mode.value === 'modify') {
          const { status } = await updateSubsystemApi({
            id: form.value.id,
            subsystemCode: form.value.subsystemCode.trim(),
            subsystemName: form.value.subsystemName.trim(),
            remark: form.value.remark?.trim() || '',
          })
          if (!status) return
          ElMessage.success('修改成功')
        }
        eventbus.$emit('querySubsystemTable', null)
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
  eventbus.$on('openSubsystemDialog', (data: any) => {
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
  eventbus.$off('openSubsystemDialog')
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
