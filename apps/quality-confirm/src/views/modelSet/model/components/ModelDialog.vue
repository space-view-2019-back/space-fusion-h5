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
        <FormItem label="型号编码：" prop="modelCode">
          <Input
            v-model="form.modelCode"
            clearable
            maxlength="50"
            placeholder="请输入型号编码"
          />
        </FormItem>
        <FormItem label="型号名称：" prop="modelName">
          <Input
            v-model="form.modelName"
            clearable
            maxlength="100"
            placeholder="请输入型号名称"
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
        size="small"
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
  checkModelCodeUniqueApi,
  createModelApi,
  deleteModelApi,
  updateModelApi,
} from '@quality/api/wave/mode'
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

import { Button, Dialog, Form, FormItem, Input, Popconfirm } from '@monorepo/ui'

const mode = ref<'create' | 'modify'>('create')

const getMode = computed(() => {
  if (mode.value === 'create') {
    return '新增型号'
  } else {
    return '编辑型号'
  }
})

const dialogFormVisible = ref(false)
const ruleFormRef = ref<FormInstance>()

// 自定义验证规则：校验型号编码唯一性
const validateModelCode = async (_: any, value: any, callback: any) => {
  if (!value || !value.trim()) {
    callback(new Error('请输入型号编码'))
    return
  }
  if (value.trim().length < 1 || value.trim().length > 50) {
    callback(new Error('型号编码长度应在1-50字符之间'))
    return
  }
  // 校验唯一性
  try {
    const { status, info } = await checkModelCodeUniqueApi(
      value.trim(),
      form.value.id
    )
    if (status) {
      if (info === false) {
        callback(new Error('型号编码已存在'))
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
  modelCode: [
    {
      required: true,
      message: '请输入型号编码',
      trigger: ['blur'],
    },
    {
      validator: validateModelCode as any,
      trigger: ['blur', 'change'],
    },
  ],
  modelName: [
    {
      required: true,
      message: '请输入型号名称',
      trigger: ['blur', 'change'],
    },
    {
      validator: (_: any, value: any, callback: any) => {
        if (!value || !value.trim()) {
          callback(new Error('请输入型号名称'))
        } else if (value.trim().length < 1 || value.trim().length > 100) {
          callback(new Error('型号名称长度应在1-100字符之间'))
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
  modelCode: '',
  modelName: '',
}
const form = ref<any>(cloneDeep(baseForm))

/**
 * 创建或编辑型号
 */
const loading = ref(false)
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (valid) {
      loading.value = true
      try {
        if (mode.value === 'create') {
          const { status } = await createModelApi({
            modelCode: form.value.modelCode.trim(),
            modelName: form.value.modelName.trim(),
          })
          if (!status) return
          ElMessage.success('创建成功')
          form.value = cloneDeep(baseForm)
        } else if (mode.value === 'modify') {
          const { status } = await updateModelApi({
            id: form.value.id,
            modelCode: form.value.modelCode.trim(),
            modelName: form.value.modelName.trim(),
          })
          if (!status) return
          ElMessage.success('修改成功')
        }
        eventbus.$emit('queryModelTable', null)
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
  eventbus.$on('openModelDialog', (data: any) => {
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
  eventbus.$off('openModelDialog')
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
