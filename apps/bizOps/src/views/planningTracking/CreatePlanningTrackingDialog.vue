<template>
  <Dialog
    v-model:visible="dialogFormVisible"
    width="1600"
    :title="mode === 'create' ? '创建收入计划' : '编辑收入计划'"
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
        <FormItem
          label="计划开始时间"
          prop="schemeStartDate"
          class="!w-[480px]"
        >
          <DatePicker
            v-model="form.schemeStartDate"
            type="date"
            placeholder="请选择计划开始时间"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
            @change="handleStartDateChange"
          />
        </FormItem>
        <FormItem label="计划结束时间" prop="schemeEndDate" class="!w-[480px]">
          <DatePicker
            v-model="form.schemeEndDate"
            type="date"
            placeholder="请选择计划结束时间"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </FormItem>
        <FormItem label="请选择所属项目" prop="projectId" class="!w-[480px]">
          <SelectV2
            v-model="form.projectId"
            placeholder="请选择项目"
            clearable
            filterable
            style="width: 100%"
            :options="projectList"
            @change="handleProjectNameChange"
          />
        </FormItem>
        <Button type="primary" @click="handleAddRow" class="mb-2">
          添加行
        </Button>
        <vxe-table
          height="360px"
          border
          show-overflow
          :edit-config="editConfig"
          :data="tableData"
        >
          <vxe-column type="seq" width="70" />
          <vxe-column field="nodeId">
            <template #header>
              <span class="mr-2 text-(--error-color)">*</span>
              <span>节点选择</span>
            </template>
            <template #default="{ row }">
              <SelectV2
                v-model="row.nodeId"
                placeholder="请选择节点"
                clearable
                filterable
                style="width: 100%"
                :options="planCascader"
                :teleported="true"
                :popper-options="{ strategy: 'fixed' }"
                @change="handlePlanChange($event, row)"
              />
            </template>
          </vxe-column>
          <vxe-column field="nodeName" title="节点名称" />
          <vxe-column field="plannedDate" title="计划时间" />
          <vxe-column
            field="completeEndDate"
            title="完成时间"
            :edit-render="{}"
          >
            <template #edit="{ row }">
              <DatePicker
                v-model="row.completeEndDate"
                type="date"
                placeholder="请选择完成时的结束时间"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
              />
            </template>
            <template #default="{ row }">
              <span>{{ row.completeEndDate }}</span>
            </template>
          </vxe-column>
          <vxe-column field="nodeAmount" :edit-render="{}">
            <template #header>
              <span class="mr-2 text-(--error-color)">*</span>
              <span>节点金额(万元)</span>
            </template>
            <template #edit="{ row }">
              <InputNumber
                v-model="row.nodeAmount"
                placeholder="节点金额"
                style="width: 100%"
                :min="0.01"
                :precision="6"
              >
                <template #prefix>
                  <span>￥</span>
                </template>
              </InputNumber>
            </template>
            <template #default="{ row }">
              <span>{{ row.nodeAmount }}</span>
            </template>
          </vxe-column>

          <vxe-column field="responsiblePersonId" width="120">
            <template #header>
              <span class="mr-2 text-(--error-color)">*</span>
              <span>责任人</span>
            </template>
            <template #default="{ row }">
              <Tag
                v-if="row.responsiblePersonId"
                @click="selectResponsiblePersonId(row)"
                effect="plain"
              >
                {{ userStore.idNicknameMap[row.responsiblePersonId] }}
              </Tag>
              <Tag
                v-else
                @click="selectResponsiblePersonId(row)"
                effect="plain"
              >
                请选择责任人
              </Tag>
            </template>
          </vxe-column>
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
      </Form>
    </div>

    <UserSelect
      :isMobile="false"
      v-model:visible="userSelectVisible"
      v-model:model-value="currentRow.responsiblePersonId"
      :options="userStore.userList"
    />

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
import { getTemplateConfigApi } from '@common/api/space-cloud-office-platform/documentManage'
import { useAppStore, useUserStore } from '@common/store'
import { cloneDeep } from 'lodash-es'
import { VxeTablePropTypes } from 'vxe-table'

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
  ApprovalItem,
  Button,
  Cascader,
  CustomFormItem,
  DatePicker,
  Dialog,
  Form,
  FormItem,
  Input,
  InputNumber,
  SelectV2,
  Tag,
  UserSelect,
  UserSelectSearch,
} from '@monorepo/ui'
import { findNodeFromTreeByValue, recursiveTree } from '@monorepo/utils'

import { contractPlanListApi, VueSelectVO } from '@/api/model'
import { getPlanSelectApi } from '@/api/project'
import {
  createRevenueSchemeApi,
  editRevenueSchemeApi,
} from '@/api/revenueScheme'
import eventbus from '@/utils/eventbus'

const mode = ref<'create' | 'edit'>('create')

enum NodeType {
  // 0 - 提交  表示节点类型为提交者，通常是流程的发起人。者
  SUBMITTER = 0,

  // 1 - 审批人（单选）表示节点类型为单选审批人，流程中只有一个审批人。
  APPROVER_SINGLE = 1,

  // 2 - 审批人（多选）表示节点类型为多选审批人，流程中有多个审批人。
  APPROVER_MULTIPLE = 2,

  // 3 - 审批人（默认单）表示节点类型为默认单个审批人，系统根据默认规则自动选择一个审批人。
  APPROVER_DEFAULT_SINGLE = 3,
  // 4- 抄送人（多选）表示节点类型为抄送人，无实际意义，不参与审批,追加在流程最后面
  CC_USER = 4,
}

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
  schemeStartDate: [
    {
      required: true,
      message: '请选择计划开始时间',
      trigger: ['blur', 'change'],
    },
  ],
  schemeEndDate: [
    {
      required: true,
      message: '请选择计划结束时间',
      trigger: ['blur', 'change'],
    },
    {
      validator: (rule: any, value: any, callback: any) => {
        if (!value) {
          callback()
          return
        }
        if (!form.value.schemeStartDate) {
          callback()
          return
        }
        const startDate = new Date(form.value.schemeStartDate)
        const endDate = new Date(value)
        if (endDate < startDate) {
          callback(new Error('计划结束时间必须晚于或等于计划开始时间'))
        } else {
          callback()
        }
      },
      trigger: ['blur', 'change'],
    },
  ],
  projectId: [
    {
      required: true,
      message: '请选择/填写项目名称',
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
  schemeStartDate: '',
  schemeEndDate: '',
  projectId: [],
}

const tableData = ref<any[]>([])

const handleAddRow = () => {
  tableData.value.push({
    nodeId: '',
    nodeName: '',
    plannedDate: '',
    completeEndDate: '',
    nodeAmount: null,
    responsiblePersonId: '',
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

const editConfig = ref<VxeTablePropTypes.EditConfig>({
  trigger: 'click',
  mode: 'cell',
})

const userSelectVisible = ref(false)

const currentRow = ref<any>({ responsiblePersonId: '' })
const selectResponsiblePersonId = (row: any) => {
  userSelectVisible.value = true
  currentRow.value = row
}
/**
 * 处理计划开始时间变化
 */
const handleStartDateChange = () => {
  // 当开始时间改变时，重新验证结束时间
  if (form.value.schemeEndDate) {
    nextTick(() => {
      ruleFormRef.value?.validateField('schemeEndDate')
    })
  }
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
const handleProjectNameChange = async () => {
  if (!form.value.projectId) {
    planCascader.value = []
    updateNodeId()
    return
  }
  const { status, info } = await contractPlanListApi('CONTRACT', [
    form.value.projectId,
  ])
  if (status && info) {
    const children = info[form.value.projectId]
    if (!children || children.length === 0) {
      planCascader.value = []
      updateNodeId()
      return
    }
    planCascader.value = children.map((e: any) => ({
      label: e.planContent,
      value: e.id,
      ...e,
    }))

    updateNodeId()
  } else {
    planCascader.value = []
    updateNodeId()
  }
}

const handlePlanChange = (event: any, row: any) => {
  if (event) {
    const node: any = planCascader.value.find(
      (item: any) => item.value === event
    )
    if (node) {
      row.nodeName = node.planContent
      row.plannedDate = node.endDate
      row.responsiblePersonId = node.responsiblePersonId
      nextTick(() => {
        ruleFormRef.value?.validateField('nodeId')
      })
    }
  }
}

/**
 * 级联框发生变化的时候，
 * nodeId、nodeName、plannedDate、responsiblePersonId、responsiblePersonUser都要置空
 */
const updateNodeId = () => {
  tableData.value.forEach((node) => {
    node.nodeId = node.nodeName = ''
    node.plannedDate = ''
    node.responsiblePersonId = ''
    node.responsiblePersonUser = ''
  })
}

const form = ref<any>(cloneDeep(baseForm))

const approvalInfoDialogVisible = ref(false)
const configList = ref<any[]>([])
const getTemplateConfigData = async () => {
  const { status, info } = await getTemplateConfigApi({
    templateType: 5,
    subTemplateType: 501,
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

  // 比较基本表单字段
  const formFields = ['schemeName', 'schemeStartDate', 'schemeEndDate']
  for (const field of formFields) {
    if (form.value[field] !== originalFormData[field]) {
      return true
    }
  }

  // 比较所属项目id
  if (form.value.projectId !== originalFormData.projectId) {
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
    const currentNodeId = JSON.stringify(currentNode.nodeId || [])
    const originalNodeId = JSON.stringify(originalNode.nodeId || [])
    if (currentNodeId !== originalNodeId) {
      return true
    }

    // 比较其他节点字段
    const nodeFields = [
      'nodeName',
      'plannedDate',
      'completeEndDate',
      'nodeAmount',
      'responsiblePersonId',
    ]
    for (const field of nodeFields) {
      if (currentNode[field] !== originalNode[field]) {
        return true
      }
    }
  }

  return false
}

const transformForm = (cloneForm: any) => {
  const nodeIdList: string[] = []
  let isSuccess = true
  tableData.value.forEach((node: any, index: number) => {
    if (!isSuccess) return
    if (
      !node.nodeId ||
      !node.responsiblePersonId ||
      !node.nodeAmount ||
      node.nodeAmount < 0.01
    ) {
      ElMessage.error(`第【${index + 1}】行数据存在异常值`)
      isSuccess = false
      return
    }
    node.responsiblePersonUser =
      userStore.idNicknameMap[node.responsiblePersonId]

    if (nodeIdList.includes(node.nodeId)) {
      ElMessage.error(`节点ID不能重复，第【${index + 1}】行存在重复`)
      isSuccess = false
    }
    nodeIdList.push(node.nodeId)
  })
  cloneForm.contractNodes = tableData.value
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
            ? await createRevenueSchemeApi(cloneForm)
            : await editRevenueSchemeApi(cloneForm)
        if (status) {
          ElMessage.success(mode.value === 'create' ? '创建成功' : '编辑成功')
          form.value = cloneDeep(baseForm)
          dialogFormVisible.value = false
          approvalInfoDialogVisible.value = false
          // 刷新表格
          mode.value === 'create'
            ? eventbus.$emit('searchPlanningTracking')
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
  eventbus.$on('openCreatePlanningTrackingDialog', async (data: any) => {
    mode.value = data.mode
    isDeleteNode.value = data.isDeleteNode
    await getProjectList()

    if (data.mode === 'create') {
      form.value = cloneDeep(baseForm)
      tableData.value = []
      tableData.value.push({
        nodeId: '',
        nodeName: '',
        plannedDate: '',
        completeEndDate: '',
        nodeAmount: null,
        responsiblePersonId: '',
      })
    } else if (data.row && data.mode === 'edit') {
      // 对于编辑模式，加载完整的方案详情
      form.value = {
        id: data.row.id,
        versionId: data.row.versionId,
        schemeName: data.row.schemeName,
        schemeStartDate: data.row.schemeStartDate,
        schemeEndDate: data.row.schemeEndDate,
        projectId: data.row.projectId || '',
      }

      // 加载项目对应的计划级联数据
      await handleProjectNameChange()
      console.log(data.row.contractNodes, 'data.row.contractNodes')

      // 回填节点数据
      tableData.value = data.row.contractNodes || []

      // 如果没有节点，添加一个空行
      if (tableData.value.length === 0) {
        tableData.value.push({
          nodeId: '',
          nodeName: '',
          plannedDate: '',
          completeEndDate: '',
          nodeAmount: null,
          responsiblePersonId: '',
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
  eventbus.$off('openCreatePlanningTrackingDialog')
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
