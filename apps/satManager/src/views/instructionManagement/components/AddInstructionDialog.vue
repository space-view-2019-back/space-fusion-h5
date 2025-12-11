<template>
  <div class="add-instruction-container">
    <el-dialog
      v-model="visible"
      title="添加指令"
      :width="dialogWidth"
      destroy-on-close
      @close="closeDialog"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="添加方式" prop="addType">
          <el-radio-group v-model="form.addType">
            <el-radio label="single" border>单个添加</el-radio>
            <el-radio label="batch" border>批量添加</el-radio>
          </el-radio-group>
        </el-form-item>
        <!-- 单个添加 -->
        <template v-if="form.addType === 'single'">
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
              <el-option label="间接指令" :value="2" />
              <el-option label="程控指令块" :value="3" />
              <el-option label="程控数据块" :value="4" />
            </el-select>
          </el-form-item>
          <el-form-item label="指令代号" prop="code">
            <el-input v-model.trim="form.code" placeholder="请输入指令代号" />
          </el-form-item>
          <el-form-item label="星上代号">
            <el-input
              v-model.trim="form.fileCode"
              placeholder="请输入星上代号"
            />
          </el-form-item>
          <el-form-item label="指令名称" prop="name">
            <el-input v-model.trim="form.name" placeholder="请输入指令名称" />
          </el-form-item>
          <el-form-item label="指令内容" prop="content">
            <el-input v-model.trim="form.content" type="textarea" :rows="4" />
          </el-form-item>
          <el-form-item label="校对人" prop="verifyId">
            <el-select
              v-model="form.verifyId"
              placeholder="请选择校对人"
              filterable
            >
              <el-option
                v-for="item in userList"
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
                v-for="item in userList"
                :key="item.id"
                :label="item.label"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </template>
        <!-- 批量添加 -->
        <template v-if="form.addType === 'batch'">
          <el-form-item label="下载模板">
            <el-button plain :icon="Download" @click="getExcelTemplate">
              指令批量导入模板
            </el-button>
          </el-form-item>
          <el-form-item label="文件上传" prop="fileList">
            <el-upload
              drag
              :limit="1"
              :auto-upload="false"
              accept=".xlsx"
              :before-upload="beforeUploadFile"
              :on-change="onFileChange"
              :on-remove="onFileRemove"
              :file-list="upload.fileList"
            >
              <el-icon class="el-icon--upload"><Upload /></el-icon>
              <div class="el-upload__text">
                将文件拖到此处，或
                <em>点击上传</em>
              </div>
            </el-upload>
          </el-form-item>
        </template>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="visible = false">取 消</el-button>
          <el-button type="primary" :loading="loading" @click="confirmAddIns">
            确 定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { Download, Upload } from '@element-plus/icons-vue'

import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue'

import { storeToRefs } from 'pinia'

import type { FormInstance, FormRules, UploadUserFile } from 'element-plus'
import { ElMessage } from 'element-plus'

import { SaveInsDTO, SaveInsDTOTypeEnum } from '@/api/generated/sat-basic'
import { useAppStore, useInstructionManagementStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { instructionApi } from '@/utils/generatedRequest'

import { getInsContentErrorMsg } from '../hooks/useInstructionUtils'
import type { ApplyUser, InstructionGroup } from '../types'

const appStore = useAppStore()
const instructionManagementStore = useInstructionManagementStore()
const satelliteId = computed(() => appStore.satellite?.id)

const formRef = ref<FormInstance>()
const visible = ref(false)
const loading = ref(false)

const userList = ref<ApplyUser[]>([])
const activeGroupId = computed(() => instructionManagementStore.activeGroupId)
const groupList = computed(() => instructionManagementStore.groupList)

const form = reactive({
  addType: 'single',
  groupId: '',
  type: undefined as SaveInsDTOTypeEnum | undefined,
  code: '',
  fileCode: '',
  name: '',
  content: '',
  fileList: [] as any[],
  verifyId: '',
  applyInfoMap: [] as string[],
})

const upload = reactive({
  fileList: [] as UploadUserFile[],
})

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
  addType: [{ required: true, message: '请选择添加方式', trigger: 'change' }],
  groupId: [{ required: true, message: '请选择指令分组', trigger: 'change' }],
  type: [{ required: true, message: '请选择指令类型', trigger: 'change' }],
  code: [{ required: true, message: '请输入指令代号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入指令名称', trigger: 'blur' }],
  content: [
    { required: true, validator: checkInsContent, trigger: ['blur', 'change'] },
  ],
  fileList: [{ required: true, message: '文件不能为空', trigger: 'change' }],
  verifyId: [{ required: true, message: '请选择校对人', trigger: 'change' }],
  applyInfoMap: [
    { required: true, message: '请选择审批人', trigger: 'change' },
  ],
})

const dialogWidth = computed(() => {
  return form.addType === 'batch' ? '55%' : '35%'
})

/**
 * 确认添加指令
 */
const confirmAddIns = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    if (form.addType === 'single') {
      loading.value = true
      try {
        const applyInfoList = form.applyInfoMap.map((id) => {
          const currentUser = userList.value.find((user) => user.id === id)
          return {
            id,
            user: currentUser?.label || '',
          }
        })

        const params = {
          ...form,
          satelliteId: satelliteId.value!,
          applyInfoList,
        } as SaveInsDTO

        const response =
          await instructionApi.instructionControllerSaveOrUpdate(params)
        if (response.data.status) {
          ElMessage.success('添加成功')
          visible.value = false
          // 操作完成之后，刷新校对审批消息数目
          eventbus.$emit('updateCheckOrApproveCount')
          // 更新表格
          eventbus.$emit('updateGroupByAddIns', form.groupId)
          // 重置表单
          resetForm()
        }
      } catch (error) {
        console.error('添加指令失败:', error)
      } finally {
        loading.value = false
      }
    } else {
      // 批量添加逻辑
      await handleAddBatchIns()
    }
  })
}

/**
 * 批量添加指令
 */
const handleAddBatchIns = async () => {
  // 这里简化实现，实际项目中需要根据后端接口完善
  ElMessage.info('批量添加功能需要根据实际后端接口完善')
}

/**
 * 获取 Excel 模板
 */
const getExcelTemplate = async () => {
  // if (!satelliteId.value) return
  // try {
  //   const response = await instructionApi.exportExcel(satelliteId.value)
  //   // 导出模板（简化实现）
  //   // 实际项目中需要根据响应格式进行处理
  //   ElMessage.success('模板下载功能需要根据实际后端接口完善')
  // } catch (error) {
  //   console.error('获取模板失败:', error)
  // }
}

/**
 * 文件状态改变时的钩子
 */
const onFileChange = (file: any) => {
  formRef.value?.clearValidate()
  upload.fileList = [file.raw]
  form.fileList = [file.raw]
}

/**
 * 文件删除时触发
 */
const onFileRemove = () => {
  upload.fileList = []
  form.fileList = []
}

/**
 * 上传文件之前的钩子
 */
const beforeUploadFile = (file: File) => {
  const extension = file.name.substring(file.name.lastIndexOf('.') + 1)
  const fileSize = file.size / 1024 / 1024
  if (extension !== 'xlsx') {
    ElMessage.warning('只能上传后缀是.xlsx的文件')
    return false
  }
  if (fileSize > 20) {
    ElMessage.warning('文件大小不得超过20M')
    return false
  }
  return true
}

/**
 * 重置表单
 */
const resetForm = () => {
  form.addType = 'single'
  form.groupId = ''
  form.type = undefined
  form.code = ''
  form.fileCode = ''
  form.name = ''
  form.content = ''
  form.fileList = []
  form.verifyId = ''
  form.applyInfoMap = []
  nextTick(() => {
    formRef.value?.clearValidate()
  })
}

/**
 * 关闭对话框
 */
const closeDialog = () => {
  loading.value = false
  onFileRemove()
}

/**
 * 打开添加指令对话框
 */
const handleAddInstruction = (users: any) => {
  userList.value = users['1'] || []
  form.applyInfoMap = (users['3'] || []).map((e: ApplyUser) => e.id)
  form.groupId = activeGroupId.value
  visible.value = true
}

onMounted(() => {
  eventbus.$on('addInstruction', handleAddInstruction)
})

onUnmounted(() => {
  eventbus.$off('addInstruction')
})
</script>

<style scoped lang="scss">
:deep(.el-dialog) {
  min-width: 632px;

  .el-dialog__body {
    max-height: calc(80vh - 56px - 62px - 20px);
    padding: 10px 20px;
    overflow-y: auto;

    .el-form {
      .el-form-item {
        margin-bottom: 12px !important;

        .el-textarea {
          padding: 4px 0;
        }

        .el-form-item__error {
          padding-top: 0;
          font-size: 12px;
        }
      }
    }
  }

  .el-radio {
    margin-right: 10px;
  }

  .el-select {
    width: 320px;

    .el-input {
      width: 100%;
    }
  }

  .el-input {
    width: 320px;
  }

  .el-textarea {
    width: 60%;
  }

  .dialog-footer {
    position: relative;
  }
}
</style>
