<template>
  <Dialog
    v-model:visible="dialogFormVisible"
    width="800"
    :title="getMode"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="dialog-body">
      <Form
        :model="form"
        ref="ruleFormRef"
        :rules="rules"
        :label-width="140"
        label-position="left"
      >
        <FormItem label="型号分系统关联：" prop="modelSubsystemId">
          <SelectV2
            v-model="form.modelSubsystemId"
            placeholder="请先选择型号"
            clearable
            filterable
            :options="modelSubsystemList"
          />
        </FormItem>
        <FormItem label="设备：" prop="deviceId">
          <SelectV2
            v-model="form.deviceId"
            placeholder="请选择设备"
            clearable
            filterable
            :options="deviceList"
          />
        </FormItem>
        <FormItem label="数量：" prop="quantity">
          <InputNumber
            v-model="form.quantity"
            placeholder="请输入数量"
            :min="0"
            :precision="0"
            style="width: 100%"
          />
        </FormItem>
        <FormItem label="状态：" prop="status">
          <SelectV2
            v-model="form.status"
            placeholder="请选择状态"
            clearable
            :options="statusList"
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
  getModelSubsystemByModelIdApi,
  getModelSubsystemPageApi,
} from '@quality/api/wave/modelSubsystem'
import {
  createModelSubsystemDeviceApi,
  StatusEnum,
  updateModelSubsystemDeviceApi,
} from '@quality/api/wave/modelSubsystemDevice'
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
  Dialog,
  Form,
  FormItem,
  Input,
  InputNumber,
  SelectV2,
} from '@monorepo/ui'

const props = defineProps<{
  modelList: any[]
  subsystemList: any[]
  deviceList: any[]
  modelSubsystemList: any[]
}>()

const mode = ref<'create' | 'modify'>('create')

const getMode = computed(() => {
  if (mode.value === 'create') {
    return '新增型号设备关联'
  } else {
    return '编辑型号设备关联'
  }
})

const dialogFormVisible = ref(false)
const ruleFormRef = ref<FormInstance>()

const statusList = ref([
  { label: 'A类设备', value: StatusEnum.A },
  { label: 'B类设备', value: StatusEnum.B },
  { label: 'C类设备', value: StatusEnum.C },
  { label: 'D类设备', value: StatusEnum.D },
  { label: 'E类设备-A类设备组合', value: StatusEnum.E_A },
  { label: 'E类设备-B类设备组合', value: StatusEnum.E_B },
  { label: 'E类设备-C类设备组合', value: StatusEnum.E_C },
  { label: 'E类设备-D类设备组合', value: StatusEnum.E_D },
])

const rules = reactive<FormRules>({
  modelSubsystemId: [
    {
      required: true,
      message: '请选择型号分系统关联',
      trigger: ['blur', 'change'],
    },
  ],
  deviceId: [
    {
      required: true,
      message: '请选择设备',
      trigger: ['blur', 'change'],
    },
  ],
  quantity: [
    {
      validator: (_: any, value: any, callback: any) => {
        if (value !== undefined && value !== null && value < 0) {
          callback(new Error('数量不能小于0'))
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
  modelSubsystemId: undefined,
  deviceId: undefined,
  quantity: undefined,
  status: undefined,
  remark: '',
}
const form = ref<any>(cloneDeep(baseForm))

const modelSubsystemList = ref<any[]>([])
const loadModelSubsystemList = async () => {
  const { status, info } = await getModelSubsystemPageApi({
    current: 1,
    size: 9999,
  })
  if (status) {
    modelSubsystemList.value = (info.records || []).map((item: any) => ({
      label: `${item.modelName || ''} - ${item.subsystemName || ''}`,
      value: item.id,
      modelId: item.modelId,
      subsystemId: item.subsystemId,
    }))
  }
}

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
          const { status } = await createModelSubsystemDeviceApi({
            modelSubsystemId: form.value.modelSubsystemId,
            deviceId: form.value.deviceId,
            quantity: form.value.quantity,
            status: form.value.status,
            remark: form.value.remark?.trim() || '',
          })
          if (!status) return
          ElMessage.success('创建成功')
          form.value = cloneDeep(baseForm)
        } else if (mode.value === 'modify') {
          const { status } = await updateModelSubsystemDeviceApi({
            id: form.value.id,
            modelSubsystemId: form.value.modelSubsystemId,
            deviceId: form.value.deviceId,
            quantity: form.value.quantity,
            status: form.value.status,
            remark: form.value.remark?.trim() || '',
          })
          if (!status) return
          ElMessage.success('修改成功')
        }
        eventbus.$emit('queryModelSubsystemDeviceTable', null)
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
  eventbus.$on('openModelSubsystemDeviceDialog', async (data: any) => {
    if (data.mode === 'create') {
      form.value = cloneDeep(baseForm)
      mode.value = 'create'
    } else {
      mode.value = 'modify'
      form.value = { ...data.row }
    }
    loadModelSubsystemList()
    setTimeout(() => {
      nextTick(() => {
        ruleFormRef.value?.clearValidate()
      })
    }, 0)
    dialogFormVisible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('openModelSubsystemDeviceDialog')
})
</script>

<style lang="scss" scoped>
:deep(.el-dialog__body) {
  height: calc(70vh - 120px);
  overflow-y: auto;
  padding: 32px 16px 20px;
}
</style>
