<template>
  <Dialog
    v-model:visible="visible"
    title="维护信息"
    width="800px"
    @close="handleClose"
  >
    <div class="form-container">
      <Form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="140px"
        label-position="left"
      >
        <FormItem label="维护结束时间" prop="endTime">
          <DatePicker
            v-model="formData.endTime"
            type="datetime"
            format="yyyy-MM-dd HH:mm:ss"
            value-format="yyyy-MM-dd HH:mm:ss"
            placeholder="请选择维护结束时间"
          />
        </FormItem>
      </Form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <Button @click="handleClose">取消</Button>
        <Button type="primary" :loading="loading" @click="handleSubmit">
          确定
        </Button>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  DatePicker,
  Dialog,
  Form,
  FormItem,
} from '../../../../../packages/ui'
import { maintenanceApi } from '../../../api/sat-basic/System'
import eventbus from '../../../utils/eventbus'

// 表单数据接口
interface SystemFormData {
  id: string
  endTime: string
}

const visible = ref(false)
const loading = ref(false)
const formRef = ref()

// 表单数据
const formData = reactive<SystemFormData>({
  id: '',
  endTime: '',
})

// 表单验证规则
const formRules = {
  endTime: [
    {
      required: true,
      message: '请选择维护结束时间',
      trigger: ['blur', 'change'],
    },
  ],
}

// 重置表单
const resetForm = () => {
  formData.id = ''
  formData.endTime = ''
  nextTick(() => {
    formRef.value?.clearValidate()
  })
}

// 关闭弹窗
const handleClose = () => {
  visible.value = false
  resetForm()
}

// 提交表单
const handleSubmit = async () => {
  try {
    const valid = await formRef.value?.validate()
    if (!valid) return

    loading.value = true
    const { id, endTime } = formData

    const { status } = await maintenanceApi(id, endTime)
    if (status) {
      ElMessage.success('维护成功')
      // 关闭弹窗并刷新列表
      handleClose()
      eventbus.$emit('refreshSystemList')
    }
  } finally {
    loading.value = false
  }
}

// 监听添加或编辑事件
onMounted(() => {
  eventbus.$on('openMaintenanceDialog', (id: string) => {
    if (id) {
      // 编辑模式
      formData.id = id
      formData.endTime = ''
    }
    visible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('openMaintenanceDialog')
})
</script>

<style scoped lang="scss">
.form-container {
  height: 280px;
  overflow-y: auto;
  padding: 8px;
}

.dialog-footer {
  text-align: right;
}

.svg-input-container {
  width: 100%;
}

.svg-preview {
  margin-top: 10px;
  padding: 10px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  background-color: #fafafa;
}

.preview-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.svg-content {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60px;
}

.svg-content :deep(svg) {
  max-width: 60px;
  max-height: 60px;
}
</style>
