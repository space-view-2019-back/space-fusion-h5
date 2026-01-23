<template>
  <Dialog
    v-model:visible="visible"
    :title="`添加${currentBreadcrumb?.label ? `【${currentBreadcrumb?.label}】` : ''}授权`"
    width="800px"
    @close="handleClose"
  >
    <div class="add-member-dialog-content">
      <Form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="140px"
        label-position="left"
      >
        <FormItem label="类型">
          <RadioGroup v-model="formData.type" placeholder="请输入系统名称">
            <RadioButton :value="1">部门</RadioButton>
            <RadioButton :value="2">用户</RadioButton>
          </RadioGroup>
        </FormItem>
        <FormItem
          label="部门选择"
          v-if="formData.type === 1"
          required
          prop="deptId"
        >
          <Cascader
            style="width: 100%"
            v-model="formData.deptId"
            :options="userStore.deptList"
            filterable
            :props="{
              value: 'id',
              label: 'deptName',
              children: 'children',
              multiple: true,
              checkStrictly: true,
            }"
          />
        </FormItem>
        <CustomFormItem
          v-if="formData.type === 2"
          v-model="formData.userList"
          showType="dialog"
          prop="userList"
          form-type="userSelect"
          label="人员选择"
          placeholder="请选择人"
          required
          :options="userStore.userList"
          :userNicknameMap="userStore.idNicknameMap"
          @update:model-value="changeUserList"
        />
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

import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'

import {
  Button,
  Cascader,
  CustomFormItem,
  Dialog,
  Form,
  FormItem,
  RadioButton,
  RadioGroup,
} from '@monorepo/ui'

import TeamAPI from '../../../api/sat-basic/TeamModel'
import { AddMember } from '../../../api/sat-basic/types/TeamModelTypes'
import { useProject, useUserStore } from '../../../store'
import eventbus from '../../../utils/eventbus'

// 表单数据接口
interface SystemFormData {
  type: number
  deptId: string[]
  userList: string[]
}

const userStore = useUserStore()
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
const formRef = ref<FormInstance>()

// 表单数据
const formData = reactive<SystemFormData>({
  type: 1,
  deptId: [],
  userList: [],
})

// 表单验证规则
const formRules = {
  deptId: [
    { required: true, message: '请选择部门', trigger: ['blur', 'change'] },
  ],
  userList: [
    { required: true, message: '请选择人员', trigger: ['blur', 'change'] },
  ],
}

// 重置表单
const resetForm = () => {
  formData.type = 1
  formData.deptId = []
  formData.userList = []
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
    const dataIds: string[] = []
    if (formData.type === 1) {
      dataIds.push(...formData.deptId.map((e) => e[e.length - 1]))
    } else {
      dataIds.push(...formData.userList)
    }

    const teamId = currentBreadcrumb.value.value

    const data = {
      teamId,
      assignRangeInfo: {
        dataIds,
        user: formData.type === 2,
      },
    } as AddMember
    // 添加模式
    const { status } = await TeamAPI.addMember(data)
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

const changeUserList = (val: string[]) => {
  if (val.length > 0) {
    nextTick(() => formRef.value?.validateField('userList'))
  }
}

// 监听添加或编辑事件
onMounted(() => {
  eventbus.$on('addMemberDialog', (row: any) => {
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
  eventbus.$off('addMemberDialog')
})
</script>

<style scoped lang="scss">
:deep(.el-dialog) {
  .add-member-dialog-content {
    height: calc(70vh - 100px);
    overflow-y: auto;
    padding: 24px;
  }
  .dialog-footer {
    text-align: right;
  }
}
</style>
