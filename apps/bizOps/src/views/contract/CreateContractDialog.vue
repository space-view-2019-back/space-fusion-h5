<template>
  <Dialog
    v-model:visible="dialogFormVisible"
    width="1200"
    :title="getTitle"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="dialog-body">
      <Form
        :model="form"
        ref="ruleFormRef"
        :rules="rules"
        :label-width="130"
        label-position="left"
        :disabled="mode === 'view'"
      >
        <div class="form-section">
          <h3>基本信息</h3>
          <div class="form-row">
            <div class="form-col">
              <FormItem label="合同名称" prop="contractName">
                <Input
                  v-model="form.contractName"
                  placeholder="请输入合同名称"
                  clearable
                  maxlength="200"
                />
              </FormItem>
            </div>
          </div>

          <div class="form-row">
            <div class="form-col">
              <FormItem label="合同编号" prop="contractNumber">
                <Input
                  v-model="form.contractNumber"
                  placeholder="请输入合同编号"
                  clearable
                  maxlength="100"
                />
              </FormItem>
            </div>
            <div class="form-col">
              <FormItem label="对方单位" prop="counterpartyUnit">
                <Input
                  v-model="form.counterpartyUnit"
                  placeholder="请输入对方单位名称"
                  clearable
                  maxlength="200"
                />
              </FormItem>
            </div>
          </div>

          <div class="form-row">
            <div class="form-col" ref="projectNameFormItem">
              <FormItem label="所属项目" prop="projectId">
                <SelectV2
                  v-model="form.projectId"
                  placeholder="请选择项目"
                  clearable
                  filterable
                  style="width: 100%"
                  :options="projectList"
                  @change="handleProjectNameChange"
                  @remove-tag="handleProjectNameChange"
                />
              </FormItem>
            </div>
            <div class="form-col">
              <FormItem label="合同性质" prop="contractNature">
                <SelectV2
                  v-model="form.contractNature"
                  placeholder="请选择合同性质"
                  style="width: 100%"
                  :options="options"
                />
              </FormItem>
            </div>
          </div>

          <div class="form-row">
            <div class="form-col">
              <FormItem label="采购方式" prop="procurementMethod">
                <SelectV2
                  v-model="form.procurementMethod"
                  placeholder="请选择采购方式"
                  clearable
                  filterable
                  :options="procurementMethodOptions"
                />
              </FormItem>
            </div>
            <div class="form-col">
              <FormItem label="总金额(含税)" prop="totalAmountIncludingTax">
                <Input
                  :value="form.totalAmountIncludingTax"
                  style="width: 100%"
                  placeholder="自动计算"
                  disabled
                >
                  <template #prefix>
                    <span>￥</span>
                  </template>
                  <template #suffix>万</template>
                </Input>
              </FormItem>
            </div>
          </div>

          <div class="form-row">
            <div class="form-col">
              <FormItem label="税率" prop="taxRate">
                <InputNumber
                  v-model="form.taxRate"
                  :min="0"
                  :max="100"
                  :precision="0"
                  style="width: 100%"
                  placeholder="请输入税率(%)"
                >
                  <template #suffix>%</template>
                </InputNumber>
              </FormItem>
            </div>
            <div class="form-col">
              <FormItem label="总金额(未税)">
                <Input
                  :value="form.totalAmountExcludingTax"
                  style="width: 100%"
                  placeholder="自动计算"
                  disabled
                >
                  <template #prefix>
                    <span>￥</span>
                  </template>
                  <template #suffix>万</template>
                </Input>
              </FormItem>
            </div>
          </div>
          <div class="form-row">
            <div class="form-col">
              <FormItem label="签约日期" prop="signingDate">
                <DatePicker
                  v-model="form.signingDate"
                  type="date"
                  placeholder="请选择签约日期"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </FormItem>
            </div>
            <div class="form-col">
              <CustomFormItem
                v-model="form.contractHandlerId"
                showType="dialog"
                form-type="userSelectSearch"
                label="合同经办人"
                label-width="110px"
                userDialogTitle="合同经办人"
                required
                prop="contractHandlerId"
                class="contractHandlerId-form-item"
                :options="userStore.userList"
                :userNicknameMap="userStore.idNicknameMap"
                @update:model-value="handleContractHandlerIdUpdate"
              />
            </div>
          </div>

          <FormItem label="合同标的" prop="contractSubject">
            <Input
              v-model="form.contractSubject"
              type="textarea"
              :rows="3"
              maxlength="500"
              show-word-limit
              placeholder="请输入合同标的描述"
            />
          </FormItem>
          <FormItem
            label="是否读取科研生成计划"
            prop="systemNode"
            label-width="160px"
          >
            <Switch
              v-model="form.systemNode"
              :active-value="true"
              :inactive-value="false"
              @change="handleIsReadScientificPlanChange"
            />
          </FormItem>
        </div>
        <!-- 合同节点表格 -->
        <div class="form-section">
          <div class="section-header">
            <h3>合同节点</h3>
            <Button type="primary" @click="addContractNode">添加节点</Button>
          </div>

          <vxe-table
            min-height="48px"
            border
            show-overflow
            :edit-config="editConfig"
            :data="form.contractNodes"
            :key="form.systemNode ? 'systemNode' : 'noSystemNode'"
            align="center"
          >
            <vxe-column type="seq" width="70" />
            <vxe-column field="nodeId" v-if="form.systemNode">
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
            <vxe-column field="nodeName">
              <template #header>
                <span class="mr-2 text-(--error-color)">*</span>
                <span>节点名称</span>
              </template>
              <template #default="{ row }">
                <Input
                  v-model="row.nodeName"
                  placeholder="请输入节点名称"
                  clearable
                  maxlength="100"
                />
              </template>
            </vxe-column>
            <vxe-column field="plannedDate">
              <template #header>
                <span class="mr-2 text-(--error-color)">*</span>
                <span>计划时间</span>
              </template>
              <template #default="{ row }">
                <DatePicker
                  v-model="row.plannedDate"
                  type="date"
                  placeholder="请选择计划时间"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </template>
            </vxe-column>
            <vxe-column field="nodeAmountIncludingTax">
              <template #header>
                <span class="mr-2 text-(--error-color)">*</span>
                <span>节点含税金额（万）</span>
              </template>
              <template #default="{ row }">
                <InputNumber
                  v-model="row.nodeAmountIncludingTax"
                  :min="0"
                  :precision="6"
                  style="width: 100%"
                  placeholder="请输入节点含税金额"
                />
              </template>
            </vxe-column>
            <vxe-column field="actualCompletionDate" title="实际完成日期">
              <template #default="{ row }">
                <DatePicker
                  v-model="row.actualCompletionDate"
                  type="date"
                  placeholder="请选择实际完成日期"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </template>
            </vxe-column>
            <vxe-column title="操作" width="120">
              <template #default="{ rowIndex }">
                <Button
                  type="danger"
                  @click="removeContractNode(rowIndex)"
                  link
                  :disabled="form.contractNodes.length <= 1"
                >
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

    <template #footer v-if="mode !== 'view'">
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

    <template #footer v-else>
      <Button @click="dialogFormVisible = false" type="primary">关闭</Button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { useUserStore } from '@common/store'
import { Delete } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash-es'
import { VxeTablePropTypes } from 'vxe-table'

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
} from 'vue'

import { ElMessage, FormInstance, FormRules } from 'element-plus'

import {
  Button,
  CustomFormItem,
  DatePicker,
  Dialog,
  Form,
  FormItem,
  Input,
  InputNumber,
  SelectV2,
  Switch,
} from '@monorepo/ui'
import { findNodeFromTreeByValue, recursiveTree } from '@monorepo/utils'

import {
  ContractCreateRequest,
  ContractFormData,
  ContractNatureEnum,
  ContractNode,
  ContractUpdateRequest,
  createContractApi,
  updateContractApi,
} from '@/api/contract'
import { contractPlanListApi, VueSelectVO } from '@/api/model'
import { getPlanSelectApi } from '@/api/project'
import eventbus from '@/utils/eventbus'

const mode = ref<'create' | 'edit' | 'view'>('create')

const userStore = useUserStore()

const getTitle = computed(() => {
  switch (mode.value) {
    case 'create':
      return '创建合同'
    case 'edit':
      return '编辑合同'
    case 'view':
      return '查看合同'
    default:
      return '合同'
  }
})

const allowCreateProjectList = ref<any[]>([])

const dialogFormVisible = ref(false)
const ruleFormRef = ref<FormInstance>()
const projectNameFormItem = ref<HTMLElement>()
const rules = reactive<FormRules>({
  contractName: [
    {
      required: true,
      message: '请输入合同名称',
      trigger: ['blur', 'change'],
    },
    {
      max: 100,
      message: '合同名称不能超过100个字符',
      trigger: ['blur', 'change'],
    },
  ],
  contractNumber: [
    {
      required: true,
      message: '请输入合同编号',
      trigger: ['blur', 'change'],
    },
    {
      max: 50,
      message: '合同编号不能超过50个字符',
      trigger: ['blur', 'change'],
    },
  ],
  counterpartyUnit: [
    {
      required: true,
      message: '请输入对方单位',
      trigger: ['blur', 'change'],
    },
    {
      max: 100,
      message: '对方单位不能超过100个字符',
      trigger: ['blur', 'change'],
    },
  ],
  taxRate: [
    {
      required: true,
      message: '请输入税率',
      trigger: ['blur', 'change'],
    },
  ],
  contractSubject: [
    {
      required: true,
      message: '请输入合同标的',
      trigger: ['blur', 'change'],
    },
    {
      max: 500,
      message: '合同标的不能超过500个字符',
      trigger: ['blur', 'change'],
    },
  ],
  contractNature: [
    {
      required: true,
      message: '请选择合同性质',
      trigger: ['blur', 'change'],
    },
  ],
  signingDate: [
    {
      required: true,
      message: '请选择签约日期',
      trigger: ['blur', 'change'],
    },
  ],
  procurementMethod: [
    {
      required: true,
      message: '请输入采购方式',
      trigger: ['blur', 'change'],
    },
    {
      max: 100,
      message: '采购方式不能超过100个字符',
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
  contractHandlerId: [
    {
      required: true,
      message: '请选择合同经办人',
      trigger: ['blur', 'change'],
    },
  ],
})

const options = ref<any[]>([
  { value: ContractNatureEnum.RECEIVABLE, label: '收款' },
  { value: ContractNatureEnum.EXPENDITURE, label: '支出' },
])

/**
 * 表单基础数据
 */
const baseForm: ContractFormData = {
  contractName: '',
  contractNumber: '',
  counterpartyUnit: '',
  totalAmountIncludingTax: 0,
  totalAmountExcludingTax: 0,
  taxRate: 0,
  contractSubject: '',
  contractNature: ContractNatureEnum.RECEIVABLE,
  signingDate: '',
  procurementMethod: '',
  projectId: '',
  contractHandlerId: '',
  contractNodes: [],
  systemNode: false,
}

const procurementMethodOptions = ref([
  {
    label: '战略采购',
    value: '战略采购',
  },
  {
    label: '框架协议采购',
    value: '框架协议采购',
  },
  {
    label: '招标采购',
    value: '招标采购',
  },
  {
    label: '动态竞价采购',
    value: '动态竞价采购',
  },
  {
    label: '竞争性谈判采购',
    value: '竞争性谈判采购',
  },
  {
    label: '询价采购',
    value: '询价采购',
  },
  {
    label: '电子超市采购',
    value: '电子超市采购',
  },
  {
    label: '单一来源采购',
    value: '单一来源采购',
  },
  {
    label: '其他采购方式',
    value: '其他采购方式',
  },
])

const form = ref<ContractFormData>(cloneDeep(baseForm))

/**
 * 监听合同节点变化，自动计算总含税金额
 */
watch(
  () => form.value.contractNodes,
  (nodes) => {
    const total = nodes.reduce((sum, node) => {
      return sum + (node.nodeAmountIncludingTax || 0)
    }, 0)
    form.value.totalAmountIncludingTax = Number(total.toFixed(6))
  },
  { deep: true }
)

watch(
  [() => form.value.taxRate, () => form.value.totalAmountIncludingTax],
  ([taxRate, totalAmountIncludingTax]) => {
    form.value.totalAmountExcludingTax = Number(
      (totalAmountIncludingTax / (1 + taxRate / 100)).toFixed(6)
    )
  }
)

const handleContractHandlerIdUpdate = () => {
  // 重新校验
  setTimeout(() => {
    ruleFormRef.value?.validateField('contractHandlerId')
  }, 100)
}

const handleIsReadScientificPlanChange = async () => {
  form.value.projectId = ''
  form.value.contractNodes = []
  addContractNode()
  await getProjectList()

  // 触发"所属项目"字段的抖动动画
  if (projectNameFormItem.value) {
    projectNameFormItem.value.classList.add(
      'animate__animated',
      'animate__shakeX'
    )

    // 动画结束后移除类，以便下次可以再次触发
    const handleAnimationEnd = () => {
      projectNameFormItem.value?.classList.remove(
        'animate__animated',
        'animate__shakeX'
      )
      projectNameFormItem.value?.removeEventListener(
        'animationend',
        handleAnimationEnd
      )
    }
    projectNameFormItem.value.addEventListener(
      'animationend',
      handleAnimationEnd
    )
  }

  ruleFormRef.value?.validateField('projectId')
}

const planCascader = ref<any[]>([])
const handleProjectNameChange = async () => {
  if (!form.value.projectId) {
    planCascader.value = []
    updateNodeId()
    return
  }
  const modelIds = [form.value.projectId] as string[]
  const { status, info } = await contractPlanListApi('CONTRACT', modelIds)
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

/**
 * 级联框发生变化的时候，要判断nodeId是否还在级联选择内，不再的话要删除
 */
const updateNodeId = () => {
  form.value.contractNodes.forEach((node) => {
    if (form.value.systemNode) {
      node.nodeId = ''
    } else {
      delete node.nodeId
    }
    node.nodeName = ''
    node.plannedDate = ''
    node.nodeAmountIncludingTax = 0
    node.actualCompletionDate = ''
  })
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
 * 添加合同节点
 */
const addContractNode = () => {
  const newNode: ContractNode = {
    nodeId: '',
    nodeName: '',
    plannedDate: '',
    nodeAmountIncludingTax: 0,
    actualCompletionDate: '',
  }
  form.value.contractNodes.push(newNode)
}

/**
 * 删除合同节点
 */
const removeContractNode = (index: number) => {
  if (form.value.contractNodes.length <= 1) {
    ElMessage.warning('至少需要保留一个合同节点')
    return
  }
  form.value.contractNodes.splice(index, 1)
}

const editConfig = ref<VxeTablePropTypes.EditConfig>({
  trigger: 'click',
  mode: 'cell',
})

/**
 * 获取项目列表
 */
const projectList = ref<VueSelectVO[]>([])
const getProjectList = async () => {
  const isLocal = !form.value.systemNode
  const { status, info } = await getPlanSelectApi(isLocal)
  if (status) {
    projectList.value = info
  }
}

const transformForm = (cloneForm: any) => {
  let isSuccess = true
  cloneForm.contractNodes.forEach((node: any, index: number) => {
    if (!isSuccess) return

    // 校验节点选择（当启用系统节点时）
    if (form.value.systemNode && !node.nodeId) {
      ElMessage.error(`第【${index + 1}】行：请选择节点`)
      isSuccess = false
      return
    }

    // 校验节点名称
    if (!node.nodeName || node.nodeName.trim() === '') {
      ElMessage.error(`第【${index + 1}】行：请输入节点名称`)
      isSuccess = false
      return
    }

    // 校验计划时间
    if (!node.plannedDate) {
      ElMessage.error(`第【${index + 1}】行：请选择计划时间`)
      isSuccess = false
      return
    }

    // 校验节点金额（含税）
    if (!node.nodeAmountIncludingTax || node.nodeAmountIncludingTax <= 0.01) {
      ElMessage.error(`第【${index + 1}】行：节点含税金额必须大于0.01`)
      isSuccess = false
      return
    }
  })

  return isSuccess
}

/**
 * 创建或编辑合同
 */
const loading = ref(false)
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (valid) {
      const cloneForm: any = cloneDeep(form.value)
      if (cloneForm.contractNodes.length === 0) {
        ElMessage.error('请添加合同节点')
        return
      }
      const isSuccess = transformForm(cloneForm)
      if (!isSuccess) {
        return
      }

      loading.value = true
      try {
        if (mode.value === 'create') {
          const { status } = await createContractApi(
            cloneForm as ContractCreateRequest
          )
          if (status) {
            ElMessage.success('创建成功')
            form.value = cloneDeep(baseForm)
            dialogFormVisible.value = false
            eventbus.$emit('queryTable')
          }
        } else if (mode.value === 'edit') {
          const { status } = await updateContractApi(
            cloneForm as ContractUpdateRequest
          )
          if (status) {
            ElMessage.success('保存成功')
            dialogFormVisible.value = false
            eventbus.$emit('queryTable')
          }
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

onMounted(() => {
  eventbus.$on('openCreateContractDialog', async (data: any) => {
    mode.value = data.mode
    getProjectList()

    if (data.mode === 'create') {
      form.value = cloneDeep(baseForm)
      // 创建模式下，确保至少有一个合同节点
      if (form.value.contractNodes.length === 0) {
        addContractNode()
      }
    } else if (data.row) {
      if (data.mode === 'edit') {
        // 对于查看和编辑模式，加载完整的合同详情
        form.value = data.row
        // 编辑模式下，确保至少有一个合同节点
        if (form.value.contractNodes.length === 0) {
          addContractNode()
        }
      }
    }

    setTimeout(() => {
      nextTick(async () => {
        await handleProjectNameChange()
        ruleFormRef.value?.clearValidate()
      })
    }, 0)
    dialogFormVisible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('openCreateContractDialog')
})
</script>

<style lang="scss" scoped>
:deep(.el-dialog) {
  margin-top: 10vh;
}
.dialog-body {
  .form-section {
    margin-bottom: 24px;

    h3 {
      margin: 0 0 16px 0;
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      width: 100%;

      h3 {
        margin: 0;
        border: none;
        padding: 0;
      }
    }
  }

  .form-row {
    display: flex;
    gap: 20px;

    .form-col {
      flex: 1;
    }
  }
}

:deep(.el-dialog__body) {
  height: calc(80vh - 120px);
  overflow-y: auto;
  padding: 20px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.contractHandlerId-form-item) {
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
</style>
