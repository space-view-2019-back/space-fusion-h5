<template>
  <div class="edit-instruction-container">
    <el-dialog v-model="visible" title="编辑指令" width="632px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="指令分组" prop="groupId">
          <el-select
            v-model="form.groupId"
            placeholder="请选择指令分组"
            filterable
          >
            <el-option
              v-for="item in groupList"
              :key="item.id"
              :label="item.groupInfo"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="指令类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择指令类型">
            <el-option label="直接指令" :value="1" />
            <el-option label="间接指令" :value="2" />
            <el-option label="程控指令块" :value="3" />
            <el-option label="程控数据块" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="指令代号" prop="code">
          <el-input v-model="form.code" placeholder="请输入指令代号" />
        </el-form-item>
        <el-form-item label="星上代号">
          <el-input v-model="form.fileCode" placeholder="请输入星上代号" />
        </el-form-item>
        <el-form-item label="指令名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入指令名称" />
        </el-form-item>
        <el-form-item label="指令内容" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="6" />
        </el-form-item>
        <el-form-item label="校对人" prop="verifyId">
          <el-select
            v-model="form.verifyId"
            placeholder="请选择校对人"
            filterable
            multiple
          >
            <el-option
              v-for="item in verifyOptions"
              :key="item.id"
              :label="item.label"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="主任设计师" prop="applyInfoMap">
          <el-select
            v-model="form.applyInfoMap"
            placeholder="请选择主任设计师"
            filterable
            multiple
          >
            <el-option
              v-for="item in applyOptions"
              :key="item.id"
              :label="item.label"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <div class="footer-left">
            <el-popconfirm
              v-if="
                !form.isDisable && [2, 4, 5].includes(form.status as number)
              "
              title="是否确认删除？"
              @confirm="removeIns(form.id)"
            >
              <template #reference>
                <el-button type="danger" size="small">删 除</el-button>
              </template>
            </el-popconfirm>
          </div>
          <el-button size="small" @click="visible = false">取 消</el-button>
          <el-button
            v-if="!form.isDisable && [2, 4, 5].includes(form.status as number)"
            type="primary"
            size="small"
            :loading="loading"
            @click="confirmEditIns"
          >
            确 定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'

import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'

import { SaveInsDTO } from '@/api/generated/sat-basic'
import { useAppStore, useInstructionManagementStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { instructionApi } from '@/utils/generatedRequest'

import { getInsContentErrorMsg } from '../hooks/useInstructionUtils'
import {
  type ApplyUser,
  type Instruction,
  type InstructionGroup,
} from '../types'

const appStore = useAppStore()
const instructionManagementStore = useInstructionManagementStore()
const satelliteId = computed(() => appStore.satellite?.id)

const formRef = ref<FormInstance>()
const visible = ref(false)
const loading = ref(false)

// 分组列表（需要从外部获取或使用 eventbus 同步）
const groupList = computed(() => instructionManagementStore.groupList)

const form = reactive<Partial<Instruction>>({
  id: '',
  groupId: '',
  type: undefined,
  code: '',
  fileCode: '',
  name: '',
  content: '',
  verifyId: '',
  isDisable: false,
  status: undefined,
  applyInfoMap: [],
})

const verifyOptions = ref<ApplyUser[]>([])
const applyOptions = ref<ApplyUser[]>([])

// 自定义校验指令内容
const checkInsContent = (
  _rule: any,
  value: string,
  callback: (error?: Error) => void
) => {
  const errorMsg = getInsContentErrorMsg(value)
  if (errorMsg) {
    callback(new Error(errorMsg))
  } else {
    callback()
  }
}

const rules = reactive<FormRules>({
  groupId: [{ required: true, message: '请选择指令分组', trigger: 'change' }],
  type: [{ required: true, message: '请选择指令类型', trigger: 'change' }],
  code: [{ required: true, message: '请输入指令代号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入指令名称', trigger: 'blur' }],
  content: [
    { required: true, validator: checkInsContent, trigger: ['blur', 'change'] },
  ],
  verifyId: [{ required: true, message: '请选择校对人', trigger: 'change' }],
  applyInfoMap: [
    { required: true, message: '请选择审批人', trigger: 'change' },
  ],
})

/**
 * 确认编辑指令
 */
const confirmEditIns = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    loading.value = true
    try {
      const applyInfoList = form.applyInfoMap.map((id: string) => {
        const currentUser = applyOptions.value.find((user) => user.id === id)
        return {
          id,
          user: currentUser?.label || '',
        }
      })

      const params = {
        ...form,
        satelliteId: satelliteId.value!,
        applyInfoList,
        verifyId: undefined,
      }

      const response = await instructionApi.instructionControllerSaveOrUpdate(
        params as unknown as SaveInsDTO
      )
      if (response.data.status) {
        ElMessage.success('修改成功')
        visible.value = false
        eventbus.$emit('updateInsTable')
        eventbus.$emit('updateCheckOrApproveCount')
      }
    } catch (error) {
      console.error('编辑指令失败:', error)
    } finally {
      loading.value = false
    }
  })
}

/**
 * 删除指令
 */
const removeIns = async (id?: string) => {
  if (!satelliteId.value || !id) return

  const dataList = [id]
  try {
    const response = await instructionApi.instructionControllerRemove({
      satelliteId: satelliteId.value!,
      dataList,
    })
    if (response.data.status) {
      ElMessage.success('删除成功')
      visible.value = false
      eventbus.$emit('updateInsTable', null)
      eventbus.$emit('updateCheckOrApproveCount')
    }
  } catch (error) {
    console.error('删除指令失败:', error)
  }
}

/**
 * 打开编辑对话框
 */
const handleEditInstruction = (row: Instruction, users: any) => {
  Object.assign(form, {
    ...row,
    verifyId: [],
    applyInfoMap: [],
  })

  verifyOptions.value = users['1'] || []
  if (users['1'] && users['1'].length > 0) {
    form.verifyId = users['1'].map((e: ApplyUser) => e.id)
  }

  applyOptions.value = users['3'] || []
  if (users['3'] && users['3'].length > 0) {
    form.applyInfoMap = users['3'].map((e: ApplyUser) => e.id)
  }

  visible.value = true
}

onMounted(() => {
  eventbus.$on('editInstruction', handleEditInstruction)
})

onUnmounted(() => {
  eventbus.$off('editInstruction')
})
</script>

<style scoped lang="scss">
:deep(.el-dialog) {
  .el-dialog__body {
    padding: 10px 20px;
    max-height: calc(70vh - 120px);
    overflow-y: auto;
  }

  .el-radio {
    margin-right: 10px;
  }

  .el-select {
    width: 70%;

    .el-input {
      width: 100%;
    }
  }

  .el-input {
    width: 70%;
  }

  .el-textarea {
    width: 90%;
  }

  .dialog-footer {
    position: relative;

    .footer-left {
      position: absolute;
      left: 0;

      .el-button {
        margin-right: 10px;
      }
    }
  }
}
</style>
