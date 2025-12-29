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
        <FormItem label="型号：" prop="modelId">
          <SelectV2
            v-model="form.modelId"
            placeholder="请选择型号"
            clearable
            filterable
            :options="modelList"
          />
        </FormItem>
        <FormItem label="分系统：" prop="subsystemId">
          <SelectV2
            v-model="form.subsystemId"
            placeholder="请选择分系统"
            clearable
            filterable
            :options="subsystemList"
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
  createModelSubsystemApi,
  updateModelSubsystemApi,
} from '@quality/api/wave/modelSubsystem'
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

import { Button, Dialog, Form, FormItem, SelectV2 } from '@monorepo/ui'

import { getAllModelListApi } from '@/api/wave/mode'
import { getAllSubsystemListApi } from '@/api/wave/satelliteSubsystem'

const mode = ref<'create' | 'modify'>('create')

const getMode = computed(() => {
  if (mode.value === 'create') {
    return '新增型号分系统关联'
  } else {
    return '编辑型号分系统关联'
  }
})

const dialogFormVisible = ref(false)
const ruleFormRef = ref<FormInstance>()

const rules = reactive<FormRules>({
  modelId: [
    {
      required: true,
      message: '请选择型号',
      trigger: ['blur', 'change'],
    },
  ],
  subsystemId: [
    {
      required: true,
      message: '请选择分系统',
      trigger: ['blur', 'change'],
    },
  ],
})

/**
 * 表单数据
 */
const baseForm = {
  id: undefined,
  modelId: undefined,
  subsystemId: undefined,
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
          const { status } = await createModelSubsystemApi({
            modelId: form.value.modelId,
            subsystemId: form.value.subsystemId,
          })
          if (!status) return
          ElMessage.success('创建成功')
          form.value = cloneDeep(baseForm)
        } else if (mode.value === 'modify') {
          const { status } = await updateModelSubsystemApi({
            id: form.value.id,
            modelId: form.value.modelId,
            subsystemId: form.value.subsystemId,
          })
          if (!status) return
          ElMessage.success('修改成功')
        }
        eventbus.$emit('queryModelSubsystemTable', null)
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
  eventbus.$on('openModelSubsystemDialog', async (data: any) => {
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
  eventbus.$off('openModelSubsystemDialog')
})

/**
 * 型号列表
 */
const modelList = ref<any[]>([])
const modelLoading = ref(false)
const loadModelList = async () => {
  if (modelList.value.length > 0) return
  modelLoading.value = true
  try {
    const { status, info } = await getAllModelListApi()
    if (status) {
      modelList.value = (info || []).map((item: any) => ({
        label: item.modelName,
        value: item.id,
      }))
    }
  } finally {
    modelLoading.value = false
  }
}

/**
 * 分系统列表
 */
const subsystemList = ref<any[]>([])
const subsystemLoading = ref(false)
const loadSubsystemList = async () => {
  if (subsystemList.value.length > 0) return
  subsystemLoading.value = true
  try {
    const { status, info } = await getAllSubsystemListApi()
    if (status) {
      subsystemList.value = (info || []).map((item: any) => ({
        label: item.subsystemName,
        value: item.id,
      }))
    }
  } finally {
    subsystemLoading.value = false
  }
}

onMounted(() => {
  loadModelList()
  loadSubsystemList()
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
