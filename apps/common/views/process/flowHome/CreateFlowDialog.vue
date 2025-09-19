<template>
  <Dialog
    v-model:visible="dialogFormVisible"
    width="750"
    :title="getMode"
    :close-on-click-modal="false"
  >
    <div class="dialog-body">
      <Form
        :model="form"
        ref="ruleFormRef"
        :rules="rules"
        :label-width="138"
        label-position="left"
      >
        <FormItem label="流程名称：" prop="processName">
          <Input v-model="form.processName" clearable maxlength="20" />
        </FormItem>
        <FormItem label="流程描述：" prop="description">
          <Input
            v-model="form.description"
            clearable
            type="textarea"
            maxlength="200"
            show-word-limit
          />
        </FormItem>
      </Form>
    </div>
    <template #footer>
      <Popconfirm
        v-if="Boolean(form.id)"
        title="确认删除？"
        @confirm="handleDelete"
      >
        <template #reference>
          <Button type="danger" plain :loading="delLoading">删除</Button>
        </template>
      </Popconfirm>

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
  Popconfirm,
  Switch,
} from '../../../../../packages/ui'
import { getRandomId, sleep } from '../../../../../utils'
import { processSaveBasicApi } from '../../../api/code-wave-process/process'
import { useProcessStore } from '../../../store'
import eventbus from '../../../utils/eventbus'

const processStore = useProcessStore()

const mode = ref<'create' | 'modify'>('create')

const getMode = computed(() => {
  if (mode.value === 'create') {
    return '流程创建'
  } else {
    return '编辑流程'
  }
})

const dialogFormVisible = ref(false)
const ruleFormRef = ref<FormInstance>()
const rules = reactive<FormRules>({
  processName: [
    {
      required: true,
      message: '请输入流程名称',
      trigger: ['blur', 'change'],
    },
    {
      validator: (_: any, value: any, callback: any) => {
        if (value.trim().length < 1 || value.trim().length > 20) {
          callback(new Error('1-20字之内'))
        } else {
          callback()
        }
      },
      trigger: ['blur', 'change'],
    },
  ],
})

/**
 * 型号可选
 */
const baseForm = {
  busId: '',
  busType: 0,
  processName: '',
  description: '',
}
const form = ref<any>(cloneDeep(baseForm))

/**
 * 删除流程
 */
const delLoading = ref(false)
const handleDelete = async () => {
  const processId = form.value.id
  if (!processId) return
  delLoading.value = true
  try {
    await sleep(1000)
    ElMessage.success('删除成功')
    eventbus.$emit('queryTable', null)
  } finally {
    delLoading.value = false
  }
}

/**
 * 创建或编辑流程
 */
const loading = ref(false)
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (valid) {
      loading.value = true
      try {
        if (mode.value === 'create') {
          form.value.busId = getRandomId()
          const promise = await processSaveBasicApi(form.value)
          if (!promise.status) return
          ElMessage.success('创建成功')
          form.value = cloneDeep(baseForm)
        } else if (mode.value === 'modify') {
          const promise = await processSaveBasicApi(form.value)
          if (!promise.status) return
          ElMessage.success('修改成功')
        }
        eventbus.$emit('queryTable', null)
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
  eventbus.$on('openCreateFlowDialog', (process: any) => {
    if (process.mode === 'create') {
      form.value = cloneDeep(baseForm)
      mode.value = 'create'
    } else {
      mode.value = 'modify'
      form.value = { ...process }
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
  eventbus.$off('openCreateFlowDialog')
})
</script>

<style lang="scss" scoped>
:deep(.el-dialog__body) {
  height: calc(70vh - 120px);
  overflow-y: auto;
  padding: 32px 16px 20px;
}
</style>
