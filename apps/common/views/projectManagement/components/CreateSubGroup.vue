<template>
  <Dialog
    v-model:visible="visible"
    :title="`添加${currentBreadcrumb?.label ? `【${currentBreadcrumb?.label}】` : ''}子组`"
    width="800px"
    @close="handleClose"
  >
    <div class="create-sub-group-dialog-content">
      <Form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="140px"
        label-position="left"
      >
        <FormItem label="组名称" required prop="name">
          <Input v-model="formData.name" placeholder="请输入组名称" />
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
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
} from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog, Form, FormItem, Input } from '@monorepo/ui'

import TeamAPI from '../../../api/sat-basic/TeamModel'
import { useProject } from '../../../store'
import eventbus from '../../../utils/eventbus'

// 表单数据接口
interface SystemFormData {
  id?: string
  name: string
}

const projectStore = useProject()

const currentBreadcrumb = computed(() => {
  if (projectStore.breadcrumb.length === 0) {
    return null
  }
  return projectStore.breadcrumb[projectStore.breadcrumb.length - 1]
})

const visible = ref(false)
const loading = ref(false)
const isEditMode = ref(false)
const formRef = ref()

// 表单数据
const formData = reactive<SystemFormData>({
  name: '',
})

// 表单验证规则
const formRules = {
  // name不能为空且不能为空格
  name: [
    { required: true, message: '请输入组名称', trigger: ['blur', 'change'] },
    {
      validator: (rule: any, value: string, callback: any) => {
        if (value.trim() === '') {
          callback(new Error('组名称不能为空'))
        }
        callback()
      },
      trigger: ['blur', 'change'],
    },
  ],
}

// 重置表单
const resetForm = () => {
  formData.name = ''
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
    if (!currentBreadcrumb.value) {
      ElMessage.error('请先选择系统或项目组')
      return
    }

    loading.value = true

    const parentId = currentBreadcrumb.value.value

    // 添加模式
    const { status } = await TeamAPI.save(
      parentId,
      formData.name.trim(),
      formData.id
    )
    if (status) {
      ElMessage.success(isEditMode.value ? '保存成功' : '添加成功')
      resetForm()
      // 关闭弹窗并刷新列表
      handleClose()
      eventbus.$emit('refreshProjectMembers')
    }
  } finally {
    loading.value = false
  }
}

// 监听添加或编辑事件
onMounted(() => {
  eventbus.$on('createSubGroupDialog', (row: any) => {
    if (row) {
      // 编辑模式
      isEditMode.value = true
      Object.assign(formData, {
        type: 1,
        deptId: row.deptId,
        userList: row.userList,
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
  eventbus.$off('createSubGroupDialog')
})
</script>

<style scoped lang="scss">
:deep(.el-dialog) {
  .create-sub-group-dialog-content {
    height: calc(70vh - 100px);
    overflow-y: auto;
    padding: 24px;
  }
  .dialog-footer {
    text-align: right;
  }
}
</style>
