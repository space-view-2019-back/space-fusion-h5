<template>
  <Dialog
    v-model:visible="dialogFormVisible"
    width="1600"
    :title="mode === 'create' ? '创建收款计划' : '编辑收款计划'"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="dialog-body">
      <Form
        :model="form"
        ref="ruleFormRef"
        :rules="rules"
        :label-width="140"
        label-position="left"
      >
        <FormItem label="计划名称" prop="schemeName" class="!w-[480px]">
          <Input
            v-model="form.schemeName"
            placeholder="请输入计划名称"
            clearable
            maxlength="100"
          />
        </FormItem>
        <Button type="primary" @click="handleAddRow" class="mb-2">
          添加节点
        </Button>
        <div class="h-[calc(80vh-280px)]">
          <vxe-table height="100%" border show-overflow :data="tableData">
            <vxe-column type="seq" width="70" />
            <vxe-column field="contractNodeId">
              <template #header>
                <span class="mr-2 text-(--error-color)">*</span>
                <span>节点选择</span>
              </template>
              <template #default="{ row }">
                <Cascader
                  v-model="row.contractNodeId"
                  placeholder="请选择节点"
                  clearable
                  filterable
                  style="width: 100%"
                  :options="planCascader"
                  :teleported="true"
                  :show-all-levels="false"
                  :popper-options="{ strategy: 'fixed' }"
                  @change="handlePlanChange($event, row)"
                />
              </template>
            </vxe-column>
            <vxe-column field="projectNumber" title="项目编号" />
            <vxe-column field="contractNumber" title="合同编号" />
            <vxe-column field="nodeName" title="节点名称" />
            <vxe-column field="plannedDate" title="计划时间" />
            <vxe-column field="nodeAmount" title="节点金额(万)" />
            <vxe-column title="操作" width="120">
              <template #default="{ rowIndex }">
                <Button type="danger" @click="handleDeleteRow(rowIndex)" link>
                  <svg-icon
                    icon-class="remove"
                    size="22"
                    color="var(--error-color)"
                  />
                </Button>
              </template>
            </vxe-column>
          </vxe-table>
        </div>
      </Form>
    </div>

    <!-- 审批信息对话框 -->
    <Dialog
      v-model:visible="approvalInfoDialogVisible"
      title="审批信息"
      width="800px"
      class="approval-info-dialog"
      :close-on-click-modal="false"
    >
      <div class="max-h-[calc(60vh)] overflow-y-auto pl-6">
        <Form ref="approvalInfoFormRef" :model="configList">
          <template v-for="(item, index) in configList" :key="item.id">
            <CustomFormItem
              showType="dialog"
              form-type=""
              :prop="item.required ? `${index}.value` : ''"
              :label="item.nodeName"
              :rules="
                item.required
                  ? [
                      {
                        required: true,
                        message: '请选择',
                        validator: getValidator(item),
                      },
                    ]
                  : []
              "
            >
              <UserSelectSearch
                :disabled="
                  !(
                    item.nodeType == NodeType.APPROVER_SINGLE ||
                    item.nodeType == NodeType.APPROVER_MULTIPLE ||
                    item.nodeType == NodeType.CC_USER
                  )
                "
                v-model="item.value"
                :options="userStore.userList"
                :inputFull="true"
                :userDialogTitle="item.nodeName"
                :Base="{ userNicknameMap: userStore.idNicknameMap }"
                @update:model-value="validateField(item, index)"
              />
            </CustomFormItem>
          </template>
        </Form>
      </div>
      <template #footer>
        <Button
          type="primary"
          :loading="approvalInfoLoading"
          @click="handleConfirmApprovalInfo(approvalInfoFormRef)"
        >
          确定
        </Button>
      </template>
    </Dialog>

    <template #footer>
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
        {{ mode === 'create' ? '创建' : '保存' }}
      </Button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { selectListApi } from '@bizOps/api/contract'
import { VueSelectVO } from '@bizOps/api/model'
import { getPlanSelectApi } from '@bizOps/api/project'
import {
  createReceivableSchemeApi,
  editReceivableSchemeApi,
} from '@bizOps/api/receivableScheme'
import { getTemplateConfigApi } from '@common/api/space-cloud-office-platform/documentManage'
import { useAppStore, useUserStore } from '@common/store'
import { NodeType } from '@oa/views/H5/enum'
import { cloneDeep } from 'lodash-es'

import {
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  shallowRef,
  watch,
} from 'vue'

import { ElMessage, FormInstance, FormRules } from 'element-plus'

import {
  Button,
  Cascader,
  CustomFormItem,
  Dialog,
  Form,
  FormItem,
  Input,
  UserSelectSearch,
} from '@monorepo/ui'
import { recursiveTree } from '@monorepo/utils'

import eventbus from '@/utils/eventbus'

const mode = ref<'create' | 'edit'>('create')

const appStore = useAppStore()
const userStore = useUserStore()

const dialogFormVisible = ref(false)
const ruleFormRef = ref<FormInstance>()
const rules = reactive<FormRules>({
  schemeName: [
    {
      required: true,
      message: '请输入名称',
      trigger: ['blur', 'change'],
    },
  ],
})

// 在 script 部分
const getValidator = (item: any) => {
  return (rule: unknown, value: unknown, callback: (error?: Error) => void) => {
    // @ts-ignore
    if (
      item.nodeType === NodeType.APPROVER_MULTIPLE ||
      item.nodeType === NodeType.CC_USER
    ) {
      if (Array.isArray(item.value) && item.value?.length) {
        callback()
      } else {
        callback(new Error('请选择'))
      }
    } else {
      if (item.value) {
        callback()
      } else {
        callback(new Error('请选择'))
      }
    }
  }
}
const approvalInfoFormRef = ref<FormInstance>()

const validateField = (item: any, index: number) => {
  setTimeout(() => {
    approvalInfoFormRef.value?.validateField(
      item.required ? `${index}.value` : ''
    )
  }, 50)
}

/**
 * 表单基础数据
 */
const baseForm: any = {
  id: '',
  schemeName: '',
}

const tableData = ref<any[]>([])

const handleAddRow = () => {
  tableData.value.push({
    contractNodeId: [],
    projectNumber: '',
    contractNumber: '',
    nodeName: '',
    plannedDate: '',
    nodeAmount: null,
  })
}

const userMap = shallowRef<Record<string, any>>({})
watch(
  () => userStore.userList,
  (newVal) => {
    const _userMap: Record<string, any> = {}
    recursiveTree(newVal as any, (item: any) => {
      _userMap[item.value] = item
    })
    userMap.value = _userMap
    console.log(userMap.value)
  }
)

const handleDeleteRow = (rowIndex: number) => {
  if (tableData.value.length <= 1) {
    ElMessage.warning('至少需要保留一行')
    return
  }
  tableData.value.splice(rowIndex, 1)
}

/**
 * 获取项目列表
 */
const projectList = ref<VueSelectVO[]>([])
const getProjectList = async () => {
  const { status, info } = await getPlanSelectApi()
  if (status) {
    projectList.value = info
  }
}

const planCascader = ref<any[]>([])

const getPlanCascader = async () => {
  const { status, info } = await selectListApi()
  if (status) {
    planCascader.value = info
  }
}

const handlePlanChange = (event: any, row: any) => {
  if (event) {
    // 级联路径：[项目value, 合同节点value, 收款节点value]
    // 第二层 key 才是合同ID，value 仅作级联选项值
    const [projectId, contractOptionValue, contractNodeId] = event

    const project: any = planCascader.value.find(
      (item: any) => item.value === projectId
    )
    const contract: any = project?.children?.find(
      (item: any) => item.value === contractOptionValue
    )
    const node: any = contract?.children?.find(
      (item: any) => item.value === contractNodeId
    )
    if (node) {
      row.projectNumber = project.label
      row.projectId = projectId

      row.contractNumber = contract.label
      // 第二层 key 为合同ID
      row.contractId = contract.key

      row.nodeName = node.label
      row.plannedDate = node.key
      row.nodeAmount = node.key1
      row.contractNodeId = contractNodeId
      nextTick(() => {
        ruleFormRef.value?.validateField('contractNodeId')
      })
    }
  } else {
    row.projectNumber = ''
    row.projectId = ''

    row.contractNumber = ''
    row.contractId = ''

    row.nodeName = ''
    row.plannedDate = ''
    row.nodeAmount = null
    row.contractNodeId = []
  }
}

const form = ref<any>(cloneDeep(baseForm))

const approvalInfoDialogVisible = ref(false)
const configList = ref<any[]>([])
const getTemplateConfigData = async () => {
  const { status, info } = await getTemplateConfigApi({
    templateType: 5,
    subTemplateType: 503,
    systemId: appStore.systemId,
    loginId: userStore.userInfo!.userId,
  })
  if (status) {
    configList.value = info.map((item: any) => {
      const isMultiple =
        item.nodeType === NodeType.APPROVER_MULTIPLE ||
        item.nodeType === NodeType.CC_USER
      const newItem = {
        ...item,
        value: isMultiple ? [] : '',
      }
      if (item.handleInfos.length > 0) {
        const _handleInfos = item.handleInfos.map((e: any) => e.id)
        newItem.value =
          _handleInfos.length > 1
            ? _handleInfos
            : isMultiple
              ? _handleInfos
              : _handleInfos[0]
      }
      return newItem
    })
  }
}

/**
 * 创建或编辑项目
 */
let cloneForm: any = null
let originalFormData: any = null // 保存原始数据用于对比
const loading = ref(false)
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (valid) {
      cloneForm = cloneDeep(form.value)

      if (tableData.value.length === 0) {
        ElMessage.error('请添加行')
        return
      }
      const isSuccess = transformForm(cloneForm)
      if (!isSuccess) {
        return
      }

      loading.value = true
      try {
        if (mode.value === 'create') {
          approvalInfoDialogVisible.value = true
          await getTemplateConfigData()
        } else if (mode.value === 'edit') {
          // 编辑的时候，如果没有修改任何信息，直接关闭弹窗
          const hasChanges = checkFormChanges()
          if (!hasChanges) {
            ElMessage.info('未检测到任何修改')
            dialogFormVisible.value = false
            return
          }

          approvalInfoDialogVisible.value = true
          await getTemplateConfigData()
        }
      } catch (error) {
        console.error('操作失败:', error)
      } finally {
        loading.value = false
      }
    } else {
      console.log('表单验证失败:', fields)
    }
  })
}

/**
 * 检查表单是否有变化
 */
const checkFormChanges = () => {
  // 如果是删除节点，直接返回true
  if (isDeleteNode.value) return true
  if (!originalFormData) return true

  if (form.value.schemeName !== originalFormData.schemeName) {
    return true
  }

  // 比较表格数据
  if (tableData.value.length !== originalFormData.tableData.length) {
    return true
  }

  for (let i = 0; i < tableData.value.length; i++) {
    const currentNode = tableData.value[i]
    const originalNode = originalFormData.tableData[i]
    // 比较节点ID（级联选择器的值，需要转换为字符串比较）
    if (currentNode.contractNodeId !== originalNode.contractNodeId) {
      return true
    }
  }

  return false
}

const transformForm = (cloneForm: any) => {
  cloneForm.contractNodes = []
  const nodeIdList: string[] = []
  let isSuccess = true
  tableData.value.forEach((node: any, index: number) => {
    if (!isSuccess) return
    if (!node.contractNodeId || node.contractNodeId.length === 0) {
      ElMessage.error(`第【${index + 1}】行：请选择节点`)
      isSuccess = false
      return
    }

    if (Array.isArray(node.contractNodeId)) {
      node.contractNodeId = node.contractNodeId[node.contractNodeId.length - 1]
    }

    if (nodeIdList.includes(node.contractNodeId)) {
      ElMessage.error(`节点ID不能重复，第【${index + 1}】行存在重复`)
      isSuccess = false
    }
    nodeIdList.push(node.contractNodeId)
    cloneForm.contractNodes.push({
      id: node.id || void 0,
      projectId: node.projectId,
      contractId: node.contractId,
      contractNodeId: node.contractNodeId,
    })
  })
  return isSuccess
}

const approvalInfoLoading = ref(false)
const handleConfirmApprovalInfo = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid) => {
    if (valid) {
      approvalInfoLoading.value = true
      console.log(configList.value, 'configList.value')
      configList.value.forEach((item: any) => {
        item.handleInfos = Array.isArray(item.value)
          ? item.value.map((e: string) => {
              return {
                id: e,
              }
            })
          : [{ id: item.value }]
      })
      cloneForm.nodeVos = configList.value
      console.log(cloneForm, 'cloneForm')
      try {
        mode.value === 'create' && delete cloneForm.id
        const { status } =
          mode.value === 'create'
            ? await createReceivableSchemeApi(cloneForm)
            : await editReceivableSchemeApi(cloneForm)
        if (status) {
          ElMessage.success(mode.value === 'create' ? '创建成功' : '编辑成功')
          form.value = cloneDeep(baseForm)
          dialogFormVisible.value = false
          approvalInfoDialogVisible.value = false
          // 刷新表格
          mode.value === 'create'
            ? eventbus.$emit('searchReceivableScheme')
            : eventbus.$emit('queryTable')
        }
      } finally {
        approvalInfoLoading.value = false
      }
    }
  })
}

const isDeleteNode = ref(false)
onMounted(() => {
  eventbus.$on('openCreateReceivableSchemeDialog', async (data: any) => {
    mode.value = data.mode
    isDeleteNode.value = data.isDeleteNode
    await getProjectList()
    getPlanCascader()

    if (data.mode === 'create') {
      form.value = cloneDeep(baseForm)
      tableData.value = []
      tableData.value.push({
        contractNodeId: [],
        projectNumber: '',
        contractNumber: '',
        nodeName: '',
        plannedDate: '',
        nodeAmount: null,
      })
    } else if (data.row && data.mode === 'edit') {
      // 对于编辑模式，加载完整的方案详情
      form.value = {
        id: data.row.id,
        schemeName: data.row.schemeName,
      }

      // 加载项目对应的计划级联数据
      console.log(data.row.contractNodes, 'data.row.contractNodes')

      // 回填节点数据
      tableData.value = data.row.contractNodes || []

      // 如果没有节点，添加一个空行
      if (tableData.value.length === 0) {
        tableData.value.push({
          contractNodeId: [],
          projectNumber: '',
          contractNumber: '',
          nodeName: '',
          plannedDate: '',
          nodeAmount: null,
        })
      }

      // 保存原始数据用于后续对比
      originalFormData = {
        ...cloneDeep(form.value),
        tableData: cloneDeep(tableData.value),
      }
    }

    setTimeout(() => {
      nextTick(() => {
        ruleFormRef.value?.clearValidate()
      })
    }, 0)
    dialogFormVisible.value = true
    console.log('form.value', form.value)
  })
})

onBeforeUnmount(() => {
  eventbus.$off('openCreateReceivableSchemeDialog')
})
</script>

<style lang="scss" scoped>
.dialog-body {
  .form-row {
    display: flex;
    gap: 20px;

    .form-col {
      flex: 1;
    }
  }
}

:deep(.el-dialog) {
  margin-top: 10vh;
}

:deep(.el-dialog__body) {
  height: calc(80vh - 120px);
  overflow-y: auto;
  padding: 20px;
}

:deep(.vxe-table--body-wrapper) {
  scrollbar-width: thin !important;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}
:deep(.projectLeaderId-form-item) {
  padding-top: 0 !important;
  margin-left: 10px;
  .el-form-item__content {
    & > div {
      width: calc(100% - 10px) !important;
    }
  }
  .el-form-item__error {
    margin-left: 10px !important;
  }
}

.approval-info-dialog {
  :deep(.el-dialog__body) {
    height: auto;
    max-height: calc(60vh - 120px);
    min-height: 300px;
    overflow-y: auto;
    padding: 20px;
  }
}
</style>
