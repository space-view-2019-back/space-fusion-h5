<template>
  <Dialog
    :title="title"
    :visible="visible"
    width="60%"
    :before-close="handleClose"
    @update:visible="(val) => emit('update:visible', val)"
    class="sat-ext-dialog"
  >
    <Form
      ref="formRef"
      :model="formData"
      :rules="rules"
      :label-width="120"
      label-position="left"
      v-auto-animate
      require-asterisk-position="left"
      :autoItemWidth="true"
      :scrollToError="true"
      :scroll-into-view-options="{
        block: 'center',
        behavior: 'smooth',
      }"
      class="dialog-body"
    >
      <div
        class="mt-[38px] mb-[16px] flex items-center border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
      >
        <span
          class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
        ></span>
        基本信息
      </div>
      <div class="flex flex-wrap justify-between pl-[8px]">
        <div :class="fromClass">
          <CustomFormItem
            label="卫星"
            prop="satelliteId"
            v-model="formData.satelliteId"
            form-type="cascader"
            showType="dialog"
            required
            placeholder="请选择卫星"
            label-position="top"
            :options="satelliteOptions"
            :input-full-width="true"
            filterable
          />
        </div>

        <div :class="fromClass">
          <CustomFormItem
            label="配置类型"
            prop="type"
            v-model="formData.type"
            form-type="select"
            showType="dialog"
            required
            placeholder="请选择配置类型"
            label-position="top"
            :options="typeOptions"
            :input-full-width="true"
          />
        </div>

        <div class="w-full mb-[24px]">
          <CustomFormItem
            label="描述"
            prop="description"
            v-model="formData.description"
            form-type="input"
            showType="dialog"
            placeholder="请输入描述信息"
            label-position="top"
            :input-full-width="true"
          />
        </div>
      </div>

      <div
        class="mt-[24px] mb-[16px] flex items-center border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
      >
        <span
          class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
        ></span>
        配置值（矩阵）
        <span class="ml-1 text-(--el-color-danger)">*</span>
      </div>
      <div class="pl-[8px]">
        <InputMatrix v-model="formData.valueJson" />
        <div
          v-if="matrixError"
          class="mt-1 text-[12px] text-(--el-color-danger)"
        >
          {{ matrixError }}
        </div>
        <!-- JSON 预览 -->
        <div class="mt-2 text-[12px] text-(--el-text-color-secondary)">
          <span class="mr-1 font-medium">JSON：</span>
          <code class="break-all font-[Consolas,monospace]">{{
            formData.valueJson || '[[0,0,0],[0,0,0],[0,0,0]]'
          }}</code>
        </div>
      </div>
    </Form>

    <template #footer>
      <span class="dialog-footer">
        <Button @click="handleClose" size="small">取 消</Button>
        <Button type="primary" @click="handleSave" size="small">确 定</Button>
      </span>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'

import { computed, nextTick, ref, watch } from 'vue'

import { Button, CustomFormItem, Dialog, Form } from '@monorepo/ui'

import InputMatrix from './InputMatrix.vue'

import type { BSatelliteExt } from '@/api/generated/sat-basic'

const appStore = useAppStore()

const props = defineProps<{
  visible: boolean
  title: string
  initData?: BSatelliteExt | null
}>()

const emit = defineEmits(['update:visible', 'save'])

const formRef = ref()
const matrixError = ref('')
const formData = ref<BSatelliteExt>({
  id: undefined,
  satelliteId: undefined,
  type: 'SUN_SENSOR_MATRIX',
  valueJson: '',
  description: '',
})

const satelliteOptions = computed(() => appStore.satelliteGroupCascader)

const typeOptions = [
  { label: '太阳敏感器矩阵', value: 'SUN_SENSOR_MATRIX' },
]

const fromClass = computed(() => {
  if (appStore.isMobile) {
    return 'w-full'
  }
  return 'w-[calc(50%-12px)] mb-[24px]'
})

const checkRequired = (rule: any, value: any, callback: any) => {
  if (!value || (typeof value === 'string' && value.trim().length === 0)) {
    callback(new Error('不能为空'))
  } else {
    callback()
  }
}

const rules = {
  satelliteId: [
    { required: true, validator: checkRequired, trigger: ['blur', 'change'] },
  ],
  type: [
    { required: true, validator: checkRequired, trigger: ['blur', 'change'] },
  ],
}

const initEdit = () => {
  formData.value = {
    id: props.initData!.id,
    satelliteId: props.initData!.satelliteId || undefined,
    type: props.initData!.type || undefined,
    valueJson: props.initData!.valueJson || '',
    description: props.initData!.description || '',
  }
  matrixError.value = ''
}

watch(
  () => props.visible,
  (val) => {
    if (val) {
      if (props.initData) {
        initEdit()
      } else {
        formData.value = {
          id: undefined,
          satelliteId: undefined,
          type: 'SUN_SENSOR_MATRIX',
          valueJson: '',
          description: '',
        }
        matrixError.value = ''
        nextTick(() => {
          formRef.value?.clearValidate()
        })
      }
    }
  }
)

const handleClose = () => {
  emit('update:visible', false)
}

const validateMatrix = (): boolean => {
  const val = formData.value.valueJson
  if (!val || val.trim().length === 0) {
    matrixError.value = '请填写矩阵配置值'
    return false
  }
  try {
    const parsed = JSON.parse(val)
    if (
      !Array.isArray(parsed) ||
      parsed.length !== 3 ||
      !parsed.every(
        (row: any) => Array.isArray(row) && row.length === 3
      )
    ) {
      matrixError.value = '矩阵必须为 3×3 格式'
      return false
    }
    matrixError.value = ''
    return true
  } catch {
    matrixError.value = '矩阵数据格式错误'
    return false
  }
}

const handleSave = () => {
  if (!validateMatrix()) return

  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      const _formData = { ...formData.value }
      // 级联选择器取最后一个值
      if (
        Array.isArray(_formData.satelliteId) &&
        _formData.satelliteId.length > 0
      ) {
        _formData.satelliteId = (
          _formData.satelliteId as unknown as string[]
        ).at(-1)
      }
      emit('save', _formData)
    }
  })
}
</script>

<style scoped lang="scss">
.sat-ext-dialog {
  overflow: hidden !important;
  :deep(.el-dialog__body) {
    height: calc(70vh - 130px);
  }
}
.dialog-body {
  height: 100%;
  width: 100%;
  padding-bottom: 30px;
  padding-left: 20px;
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

  :deep(.dialog-form-item) {
    padding-top: 0 !important;
  }
}
</style>
