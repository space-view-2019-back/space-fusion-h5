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
        <FormItem label="设备代号：" prop="deviceCode">
          <Input
            v-model="form.deviceCode"
            clearable
            maxlength="50"
            placeholder="请输入设备代号"
          />
        </FormItem>
        <FormItem label="设备名称：" prop="deviceName">
          <Input
            v-model="form.deviceName"
            clearable
            maxlength="100"
            placeholder="请输入设备名称"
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
  checkDeviceCodeUniqueApi,
  createDeviceApi,
  updateDeviceApi,
} from '@quality/api/wave/satelliteDevice'
import eventbus from '@quality/utils/eventbus'
import { cloneDeep, debounce } from 'lodash-es'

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
    return '新增星上设备'
  } else {
    return '编辑星上设备'
  }
})

const dialogFormVisible = ref(false)
const ruleFormRef = ref<FormInstance>()

const validateDeviceCode = async (_: any, value: any, callback: any) => {
  if (!value || !value.trim()) {
    callback(new Error('请输入设备代号'))
  }
  try {
    const { status, info } = await checkDeviceCodeUniqueApi(
      value.trim(),
      form.value.id
    )
    if (status) {
      if (!info) {
        callback(new Error('设备代号已存在'))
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
  deviceCode: [
    {
      required: true,
      message: '请输入设备代号',
      trigger: ['blur'],
    },
    {
      validator: validateDeviceCode as any,
      trigger: ['blur', 'change'],
    },
  ],
  deviceName: [
    {
      required: true,
      message: '请输入设备名称',
      trigger: ['blur', 'change'],
    },
    {
      validator: (_: any, value: any, callback: any) => {
        if (!value || !value.trim()) {
          callback(new Error('请输入设备名称'))
        } else if (value.trim().length < 1 || value.trim().length > 100) {
          callback(new Error('设备名称长度应在1-100字符之间'))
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
  deviceCode: '',
  deviceName: '',
  remark: '',
}
const form = ref<any>(cloneDeep(baseForm))

/**
 * 创建或编辑设备
 */
const loading = ref(false)
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (valid) {
      loading.value = true
      try {
        if (mode.value === 'create') {
          const { status } = await createDeviceApi({
            deviceCode: form.value.deviceCode.trim(),
            deviceName: form.value.deviceName.trim(),
            remark: form.value.remark?.trim() || '',
          })
          if (!status) return
          ElMessage.success('创建成功')
          form.value = cloneDeep(baseForm)
        } else if (mode.value === 'modify') {
          const { status } = await updateDeviceApi({
            id: form.value.id,
            deviceCode: form.value.deviceCode.trim(),
            deviceName: form.value.deviceName.trim(),
            remark: form.value.remark?.trim() || '',
          })
          if (!status) return
          ElMessage.success('修改成功')
        }
        eventbus.$emit('queryDeviceTable', null)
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
  eventbus.$on('openDeviceDialog', (data: any) => {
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
  eventbus.$off('openDeviceDialog')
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
