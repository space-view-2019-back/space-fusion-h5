<template>
  <Dialog
    v-model:visible="visible"
    :title="isEditMode ? '编辑系统' : '添加系统'"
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
        <FormItem label="系统名称" prop="name">
          <Input
            v-model="formData.name"
            placeholder="请输入系统名称"
            clearable
          />
        </FormItem>

        <FormItem label="系统代号" prop="sysCode">
          <Input
            v-model="formData.sysCode"
            placeholder="请输入系统代号"
            clearable
          />
        </FormItem>

        <FormItem label="系统类型" prop="relatedType">
          <Select v-model="formData.relatedType" placeholder="请选择系统类型">
            <el-option label="与卫星无关" :value="0" />
            <el-option label="卫星相关" :value="1" />
            <el-option label="卫星分系统" :value="2" />
          </Select>
        </FormItem>

        <FormItem label="排序" prop="sort">
          <InputNumber
            v-model="formData.sort"
            placeholder="请输入排序号"
            :min="0"
            style="width: 100%"
          />
        </FormItem>

        <FormItem label="公用标志" prop="pubFlag">
          <Select v-model="formData.pubFlag" placeholder="请选择公用标志">
            <el-option label="私有" :value="0" />
            <el-option label="公用" :value="1" />
          </Select>
        </FormItem>

        <FormItem label="系统描述" prop="description">
          <Input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入系统描述"
            maxlength="500"
            show-word-limit
          />
        </FormItem>

        <FormItem label="系统图标" prop="svg">
          <div class="svg-input-container">
            <SvgUpload
              :icon="formData.svg"
              hiddenBorder
              :removeColor="false"
              @select-icon="selectIcon"
            />
          </div>
        </FormItem>
      </Form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <Button @click="handleClose">取消</Button>
        <Button type="primary" :loading="loading" @click="handleSubmit">
          {{ isEditMode ? '保存' : '添加' }}
        </Button>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { ElMessage, ElOption } from 'element-plus'

import {
  Button,
  Dialog,
  Form,
  FormItem,
  Input,
  InputNumber,
  Select,
  SvgUpload,
} from '../../../../../packages/ui'
import { assignListApi, updateSystemApi } from '../../../api/sat-basic/System'
import { useAppStore } from '../../../store'
import eventbus from '../../../utils/eventbus'

// 表单数据接口
interface SystemFormData {
  id?: string
  name: string
  svg: string
  relatedType: number
  sort: number
  description: string
  pubFlag: number
  sysCode: string
}

const visible = ref(false)
const loading = ref(false)
const isEditMode = ref(false)
const formRef = ref()

// 表单数据
const formData = reactive<SystemFormData>({
  name: '',
  svg: '',
  relatedType: 0,
  sort: 0,
  description: '',
  pubFlag: 0,
  sysCode: '',
})

// 表单验证规则
const formRules = {
  name: [
    { required: true, message: '请输入系统名称', trigger: 'blur' },
    { min: 1, max: 50, message: '系统名称长度为1-50个字符', trigger: 'blur' },
  ],
  sysCode: [
    { required: true, message: '请输入系统代号', trigger: 'blur' },
    { min: 1, max: 50, message: '系统代号长度为1-50个字符', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z0-9_-]+$/,
      message: '系统代号只能包含字母、数字、下划线和横线',
      trigger: 'blur',
    },
  ],
  relatedType: [
    { required: true, message: '请选择系统类型', trigger: 'change' },
  ],
  sort: [{ required: true, message: '请输入排序号', trigger: 'blur' }],
  pubFlag: [{ required: true, message: '请选择公用标志', trigger: 'change' }],
  description: [
    {
      required: true,
      max: 500,
      message: '描述长度不能超过500个字符',
      trigger: 'blur',
    },
  ],
  svg: [
    { required: true, message: '请选择系统图标', trigger: 'blur' },
    { max: 5000, message: 'SVG代码长度不能超过5000个字符', trigger: 'blur' },
  ],
}

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    id: 0,
    name: '',
    svg: '',
    relatedType: 0,
    sort: 0,
    description: '',
    pubFlag: 0,
    sysCode: '',
  })
  nextTick(() => {
    formRef.value?.clearValidate()
  })
}

const selectIcon = (icon: string) => {
  formData.svg = icon

  // 立即验证SVG
  nextTick(() => {
    formRef.value?.validateField('svg')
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

    if (!formData.id) {
      delete formData.id
    }

    // 添加模式
    const { status } = await updateSystemApi(formData)
    if (status) {
      ElMessage.success(isEditMode.value ? '保存成功' : '添加成功')
      updateAssignList()
      // 关闭弹窗并刷新列表
      handleClose()
      eventbus.$emit('refreshSystemList')
    }
  } finally {
    loading.value = false
  }
}

const appStore = useAppStore()

const updateAssignList = async () => {
  const { status, info } = await assignListApi()
  if (status) {
    appStore.setSystemList(info)
  }
}

// 监听添加或编辑事件
onMounted(() => {
  eventbus.$on('addOrEditSystem', (row: any) => {
    if (row) {
      // 编辑模式
      isEditMode.value = true
      Object.assign(formData, {
        id: row.id,
        name: row.name || '',
        svg: row.svg || '',
        relatedType: row.relatedType ?? 0,
        sort: row.sort ?? 0,
        description: row.description || '',
        pubFlag: row.pubFlag ?? 0,
        sysCode: row.sysCode || '',
      })
    } else {
      // 添加模式
      isEditMode.value = false
      resetForm()
    }
    visible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('addOrEditSystem')
})
</script>

<style scoped>
.form-container {
  height: calc(70vh - 100px);
  overflow-y: auto;
  padding: 8px;
}
.dialog-footer {
  text-align: right;
}

.dialog-footer .el-button {
  margin-left: 10px;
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
