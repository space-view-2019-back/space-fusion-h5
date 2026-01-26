<template>
  <div class="add-instruction-container">
    <el-dialog
      v-model="visible"
      title="添加指令"
      :width="dialogWidth"
      destroy-on-close
      :close-on-click-modal="false"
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
                :key="item.value"
                :label="item.label"
                :value="item.value"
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
                :key="item.value"
                :label="item.label"
                :value="item.value"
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
      <!-- 批量导入数据展示 -->
      <div v-if="form.addType === 'batch'" class="import-data-title">
        导入数据
      </div>
      <div v-if="showGroups" class="group-list">
        <el-button-group>
          <el-button
            v-for="(item, index) in Object.keys(groupMaps || {})"
            :key="index"
            plain
            :class="{ '--active-group': item === currentGroup }"
            class="group-list-item"
            @click="changeGroup(item)"
          >
            {{ item }}
          </el-button>
        </el-button-group>
      </div>
      <vxe-grid
        v-show="
          form.addType === 'batch' &&
          excelInfo.dataList &&
          excelInfo.dataList.length
        "
        ref="xGridRef"
        v-bind="gridOptions"
        max-height="400"
        :scroll-y="{ enabled: true, gt: 50 }"
      >
        <!-- 校对人 -->
        <template #verifyId="{ row }">
          <div class="apply-user">
            <el-tag
              v-for="item in getApplyUserList(row.verifyInfoList)"
              :key="item.id"
              type="primary"
              size="small"
              plain
              style="margin: 0 3px 3px 0px"
            >
              <span>{{ item.user }}</span>
            </el-tag>
          </div>
        </template>
        <!-- 审批人 -->
        <template #applyInfoList="{ row }">
          <div class="apply-user">
            <el-tag
              v-for="item in getApplyUserList(row.applyInfoList)"
              :key="item.id"
              type="primary"
              size="small"
              plain
              style="margin: 0 3px 3px 0px"
            >
              <span>{{ item.user }}</span>
            </el-tag>
          </div>
        </template>
      </vxe-grid>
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
import { groupBy } from 'lodash-es'
import type { VxeGridInstance, VxeGridProps } from 'vxe-table'

import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  shallowRef,
} from 'vue'

import { storeToRefs } from 'pinia'

import type { FormInstance, FormRules, UploadUserFile } from 'element-plus'
import { ElMessage } from 'element-plus'

import { SaveInsDTO, SaveInsDTOTypeEnum } from '@/api/generated/sat-basic'
import {
  useAppStore,
  useInstructionManagementStore,
  useUserStore,
} from '@/store'
import eventbus from '@/utils/eventbus'
import { instructionApi } from '@/utils/generatedRequest'
import request from '@/utils/request'

import { getInsContentErrorMsg } from '../hooks/useInstructionUtils'
import type { ApplyUser, InstructionGroup } from '../types'

const appStore = useAppStore()
const instructionManagementStore = useInstructionManagementStore()
const userStore = useUserStore()
const satelliteId = computed(() => appStore.satellite?.id)

const formRef = ref<FormInstance>()
const xGridRef = ref<VxeGridInstance>()
const visible = ref(false)
const loading = ref(false)

const userList = ref<
  {
    value: string
    label: string
  }[]
>([])
const activeGroupId = computed(() => instructionManagementStore.activeGroupId)
const groupList = computed(() => instructionManagementStore.groupList)
const idUserMaps = computed(() => userStore.idNicknameMap)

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
  if (form.addType === 'batch' && excelInfo.value.dataList?.length) {
    return '55%'
  }
  return '35%'
})

const showGroups = computed(() => {
  return (
    form.addType === 'batch' &&
    groupMaps.value &&
    Object.keys(groupMaps.value).length > 0
  )
})

// vxe-grid 表格配置
const gridOptions: any = reactive({
  loading: false,
  stripe: true,
  showOverflow: true,
  align: 'center',
  rowConfig: { isHover: true, useKey: true, height: 40 },
  checkboxConfig: {
    labelField: 'index',
  },
  columns: [
    { type: 'seq', width: 80, title: '序号' },
    { field: 'insCode', title: '指令代号' },
    { field: 'fileCode', title: '星上代号', showHeaderOverflow: true },
    {
      field: 'insType',
      title: '指令类型',
      showOverflow: true,
    },
    { field: 'insName', title: '指令名称', showOverflow: true },
    { field: 'insContent', title: '指令数据', showOverflow: true },
    {
      field: 'verifyId',
      title: '校对人',
      sortable: true,
      slots: {
        default: 'verifyId',
      },
    },
    {
      field: 'applyInfoList',
      width: 220,
      title: '审批人',
      sortable: true,
      slots: {
        default: 'applyInfoList',
      },
    },
  ],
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
        const applyInfoList = form.applyInfoMap.map((value) => {
          const currentUser = userList.value.find(
            (user) => user.value === value
          )
          return {
            value,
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
  const isEmptyTable = excelInfo.value.dataList.every((e: any) => {
    return e.insList.length === 0
  })
  if (isEmptyTable) {
    ElMessage.error('所有组均为空，请填写指令后继续')
    return
  }

  loading.value = true
  try {
    const response = await instructionApi.instructionControllerExcelBatchImport(
      excelInfo.value
    )
    if (response.data.status) {
      ElMessage.success('批量添加成功')
      visible.value = false
      onFileRemove()
      // 操作完成之后，刷新校对审批消息数目
      eventbus.$emit('updateCheckOrApproveCount')
      // 更新分组
      eventbus.$emit('updateGroupList', {
        mode: 'batchAddIns',
        groupId: null,
      })
    }
  } catch (error) {
    console.error('批量添加失败:', error)
  } finally {
    loading.value = false
  }
}

/**
 * 获取 Excel 模板
 */
const getExcelTemplate = async () => {
  try {
    const response =
      await instructionApi.instructionControllerGetExcelTemplate()
    const downloadUrl = response.data.info

    if (downloadUrl) {
      // 从 URL 中提取文件名，解码中文字符
      const urlParts = downloadUrl.split('/')
      const encodedFileName = urlParts[urlParts.length - 1]
      const fileName = decodeURIComponent(encodedFileName)

      // 创建隐藏的 a 标签进行下载
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = fileName
      link.style.display = 'none'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      ElMessage.success('模板下载成功')
    }
  } catch (error) {
    console.error('获取模板失败:', error)
  }
}

/**
 * 文件状态改变时的钩子
 */
const onFileChange = async (file: any) => {
  formRef.value?.clearValidate()
  upload.fileList = [file.raw]
  form.fileList = [file.raw]
  await uploadFile()
}

const excelInfo = ref<any>({
  dataList: [],
  satelliteId: '',
  signKey: '',
})
const groupMaps = shallowRef<any>({})
const currentGroup = ref<string>('')

const uploadFile = async () => {
  try {
    // 创建 FormData 对象
    const formData = new FormData()
    // @ts-ignore
    formData.append('file', upload.fileList[0])
    formData.append('satelliteId', satelliteId.value!)

    // 使用项目提供的 postFile 方法进行文件上传
    const data: any = await request.postFile(
      `sat-basic/instruction/exportExcel`,
      formData
    )

    // @ts-ignore - data 类型需要根据实际返回值调整
    if (data.status) {
      ElMessage.success('文件上传成功')
      excelInfo.value = data.info
      groupMaps.value = groupBy(excelInfo.value.dataList, 'groupName')
      const firstGroup = Object.keys(groupMaps.value)[0]
      changeGroup(firstGroup)
    } else {
      // 移除文件
      upload.fileList = []
      form.fileList = []
    }
  } catch (error: any) {
    console.error('文件上传失败:', error)
    // 移除文件
    upload.fileList = []
    form.fileList = []
  }
}

/**
 * 切换分组
 */
const changeGroup = (groupName: string) => {
  currentGroup.value = groupName
  if (!groupName) return
  const list = groupMaps.value[groupName][0].insList
  xGridRef.value?.reloadData(list)
}

/**
 * 获取审批/校对人员列表
 */
const getApplyUserList = (applyInfoList: any[]) => {
  if (!applyInfoList) return []
  applyInfoList.forEach((e: any) => {
    if (e.userId && idUserMaps.value[e.userId]) {
      e.user = idUserMaps.value[e.userId]
    }
  })
  return applyInfoList.filter((e: any) => e.userId && e.user)
}

/**
 * 文件删除时触发
 */
const onFileRemove = () => {
  upload.fileList = []
  form.fileList = []
  excelInfo.value = {
    dataList: [],
    satelliteId: '',
    signKey: '',
  }
  groupMaps.value = {}
  currentGroup.value = ''
  xGridRef.value?.reloadData([])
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
  form.applyInfoMap = (users['3'] || []).map((e: any) => e.value)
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
  max-width: 1032px;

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

    .apply-user {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      height: 48px;
      overflow-y: auto;
    }
  }

  .el-radio {
    margin-right: 10px;
  }

  .el-tag--info {
    color: #979797;
    background-color: #d8d8d8;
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

  .import-data-title {
    margin-left: 30px;
    font-weight: 500;
    margin-bottom: 12px;
  }

  .group-list {
    width: calc(100% - 48px);
    margin-top: 12px;
    overflow-x: auto;
    display: flex;
    flex-wrap: nowrap;

    &::-webkit-scrollbar {
      width: 8px;
      height: 8px;
      background-color: #f5f5f5;
      display: unset !important;
    }

    &::-webkit-scrollbar-track {
      border-radius: 5px;
    }

    &::-webkit-scrollbar-thumb {
      border-radius: 5px;
      background: rgba(0, 0, 0, 0.1);
    }

    .group-list-item {
      margin-bottom: 12px;
    }

    .--active-group {
      color: #fff;
      background-color: #409eff;
      border-color: #409eff;
    }
  }
}
</style>
