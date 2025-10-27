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
              <FormItem label="所属项目" prop="projectName">
                <SelectV2
                  v-if="form.systemNode"
                  v-model="form.projectName"
                  placeholder="请选择项目"
                  clearable
                  filterable
                  multiple
                  style="width: 100%"
                  :options="projectList"
                  @change="handleProjectNameChange"
                  @remove-tag="handleProjectNameChange"
                />
                <SelectV2
                  v-else
                  v-model="form.projectName"
                  placeholder="填写项目，按回车确认"
                  allow-create
                  default-first-option
                  filterable
                  multiple
                  clearable
                  style="width: 100%"
                  :options="allowCreateProjectList"
                  @change="handleProjectNameChange"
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
                <Input
                  v-model="form.procurementMethod"
                  placeholder="请输入采购方式"
                  clearable
                  maxlength="50"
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
                  <template #suffix>万元</template>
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
                  <template #suffix>万元</template>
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
            v-if="form.contractNature === ContractNatureEnum.RECEIVABLE"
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
        <!-- 不读取科研生成计划 -->
        <div class="form-section">
          <div class="section-header">
            <h3>合同节点</h3>
            <Button type="primary" @click="addContractNode">添加节点</Button>
          </div>

          <div v-if="form.contractNodes.length === 0" class="empty-nodes">
            暂无合同节点，请点击"添加节点"按钮添加
          </div>

          <div v-else class="nodes-container">
            <div
              v-for="(node, index) in form.contractNodes"
              :key="index"
              class="node-item"
            >
              <div class="node-header">
                <span class="node-title">节点 {{ index + 1 }}</span>
                <Button
                  type="danger"
                  link
                  @click="removeContractNode(index)"
                  :icon="Delete"
                  :disabled="form.contractNodes.length <= 1"
                >
                  删除
                </Button>
              </div>

              <div class="node-content">
                <div class="form-row" v-if="form.systemNode">
                  <div class="form-col">
                    <FormItem
                      label="节点选择"
                      :prop="`contractNodes.${index}.nodeId`"
                      :rules="[
                        {
                          required: true,
                          message: '请选择节点',
                          trigger: ['blur', 'change'],
                        },
                      ]"
                    >
                      <Cascader
                        v-model="node.nodeId"
                        class="w-full"
                        placeholder="请选择节点"
                        clearable
                        filterable
                        :options="planCascader"
                        @change="handlePlanChange($event, index)"
                      />
                    </FormItem>
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-col">
                    <FormItem
                      :label="`节点名称`"
                      label-width="160px"
                      :prop="`contractNodes.${index}.nodeName`"
                      :rules="[
                        {
                          required: true,
                          message: '请输入节点名称',
                          trigger: ['blur', 'change'],
                        },
                      ]"
                    >
                      <Input
                        v-model="node.nodeName"
                        placeholder="请输入节点名称"
                        clearable
                        maxlength="100"
                      />
                    </FormItem>
                  </div>
                  <div class="form-col">
                    <FormItem
                      :label="`计划日期`"
                      :prop="`contractNodes.${index}.plannedDate`"
                      :rules="[
                        {
                          required: true,
                          message: '请选择计划日期',
                          trigger: ['blur', 'change'],
                        },
                      ]"
                    >
                      <DatePicker
                        v-model="node.plannedDate"
                        type="date"
                        placeholder="请选择计划日期"
                        format="YYYY-MM-DD"
                        value-format="YYYY-MM-DD"
                        style="width: 100%"
                      />
                    </FormItem>
                  </div>
                </div>

                <div class="form-row">
                  <div class="form-col">
                    <FormItem
                      :label="`节点金额（含税）`"
                      label-width="160px"
                      :prop="`contractNodes.${index}.nodeAmountIncludingTax`"
                      :rules="[
                        {
                          required: true,
                          message: '请输入节点金额（含税）',
                          trigger: ['blur', 'change'],
                        },
                        {
                          validator: (rule: any, value: any, callback: any) => {
                            if (value <= 0.01) {
                              callback(new Error('节点含税金额必须大于0.01'))
                            } else {
                              callback()
                            }
                          },
                          trigger: ['blur', 'change'],
                        },
                      ]"
                    >
                      <InputNumber
                        v-model="node.nodeAmountIncludingTax"
                        :min="0"
                        :precision="6"
                        style="width: 100%"
                        placeholder="请输入节点含税金额"
                      >
                        <template #prefix>
                          <span>￥</span>
                        </template>
                        <template #suffix>万元</template>
                      </InputNumber>
                    </FormItem>
                  </div>
                  <div class="form-col">
                    <FormItem :label="`实际完成日期`">
                      <DatePicker
                        v-model="node.actualCompletionDate"
                        type="date"
                        placeholder="请选择实际完成日期"
                        format="YYYY-MM-DD"
                        value-format="YYYY-MM-DD"
                        style="width: 100%"
                      />
                    </FormItem>
                  </div>
                </div>

                <div class="form-row">
                  <div class="form-col">
                    <FormItem label="确认节点金额（含税）" label-width="160px">
                      <InputNumber
                        v-model="node.validNodeAmountIncludingTax"
                        :min="0"
                        :precision="6"
                        style="width: 100%"
                        placeholder="请输入确认节点金额（含税）"
                      >
                        <template #prefix>
                          <span>￥</span>
                        </template>
                        <template #suffix>万元</template>
                      </InputNumber>
                    </FormItem>
                  </div>
                  <div class="form-col">
                    <FormItem label="节点收/支时间">
                      <DatePicker
                        v-model="node.paymentDate"
                        type="date"
                        placeholder="请选择付款日期"
                        format="YYYY-MM-DD"
                        value-format="YYYY-MM-DD"
                        style="width: 100%"
                      />
                    </FormItem>
                  </div>
                </div>

                <div class="form-row">
                  <div class="form-col">
                    <FormItem
                      :label="getCompleteNodeInvoiceLabel"
                      label-width="190px"
                    >
                      <Checkbox v-model="node.completeNodeInvoice" />
                    </FormItem>
                  </div>
                </div>
              </div>
            </div>
          </div>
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
  Cascader,
  Checkbox,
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
  projectName: [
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
  projectName: [],
  contractHandlerId: '',
  contractNodes: [],
  systemNode: false,
}

const form = ref<ContractFormData>(cloneDeep(baseForm))

const getCompleteNodeInvoiceLabel = computed(() => {
  if (form.value.contractNature === ContractNatureEnum.RECEIVABLE) {
    return '节点是否已开具足额发票'
  } else {
    return '节点是否已收到足额发票'
  }
})

const getPaymentDateLabel = computed(() => {
  if (form.value.contractNature === ContractNatureEnum.RECEIVABLE) {
    return '节点已收含税金额'
  } else {
    return '节点已支含税金额'
  }
})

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

const handleIsReadScientificPlanChange = () => {
  form.value.projectName = []
  form.value.contractNodes = []
  addContractNode()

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

  ruleFormRef.value?.validateField('projectName')
}

const planCascader = ref<any[]>([])
const handleProjectNameChange = async () => {
  if (form.value.projectName.length === 0 || !form.value.systemNode) {
    planCascader.value = []
    updateNodeId()
    return
  }
  const modelIds = form.value.projectName as string[]
  const { status, info } = await contractPlanListApi('CONTRACT', modelIds)
  if (status) {
    planCascader.value = []
    if (!info || Object.keys(info).length === 0) {
      updateNodeId()
      return
    }

    projectList.value.forEach((e) => {
      if (form.value.projectName.includes(e.value!) && info[e.value!]) {
        planCascader.value.push({
          label: e.label,
          value: e.value,
          children: info[e.value!].map((v: any) => ({
            label: v.planContent,
            value: v.id,
            ...v,
          })),
        })
      }
    })
    updateNodeId()
  }
}

/**
 * 级联框发生变化的时候，要判断nodeId是否还在级联选择内，不再的话要删除
 */
const updateNodeId = () => {
  form.value.contractNodes.forEach((node) => {
    if (node.nodeId) {
      if (Array.isArray(node.nodeId)) {
        const nodeItem: any = findNodeFromTreeByValue(
          planCascader.value,
          node.nodeId
        )
        if (!nodeItem) {
          node.nodeId = [] as any
        }
      } else {
        let find = false
        recursiveTree(planCascader.value, (item: any) => {
          item.value === node.nodeId && (find = true)
        })
        if (!find) {
          node.nodeId = [] as any
        }
      }
    }
  })
}

const handlePlanChange = (event: any, index: number) => {
  if (event && event.length > 0) {
    const node: any = findNodeFromTreeByValue(planCascader.value, event)
    if (node) {
      form.value.contractNodes[index].nodeName = node.planContent
      form.value.contractNodes[index].plannedDate = node.endDate
      nextTick(() => {
        ruleFormRef.value?.validateField(
          'contractNodes.' + index + '.plannedDate'
        )
      })
    }
  }
}

/**
 * 添加合同节点
 */
const addContractNode = () => {
  const newNode: ContractNode = {
    nodeId: [],
    nodeName: '',
    plannedDate: '',
    nodeAmountIncludingTax: 0,
    actualCompletionDate: '',
    completeNodeInvoice: false,
    validNodeAmountIncludingTax: 0,
    paymentDate: '',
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

const transformForm = (cloneForm: any) => {
  if (cloneForm.systemNode) {
    const nodeList = cloneForm.projectName.map((value: string) => {
      return projectList.value.find((e) => e.value === value)
    })
    cloneForm.projectName = JSON.stringify(nodeList)
  } else {
    cloneForm.projectName = JSON.stringify(cloneForm.projectName)
  }
  const nodeIdList: string[] = []
  let isSuccess = true
  cloneForm.contractNodes.forEach((node: any, index: number) => {
    if (form.value.systemNode) {
      node.nodeId = Array.isArray(node.nodeId)
        ? node.nodeId[node.nodeId.length - 1]
        : node.nodeId
      if (nodeIdList.includes(node.nodeId)) {
        ElMessage.error(`节点ID不能重复，节点${index + 1}存在重复`)
        isSuccess = false
      }
      nodeIdList.push(node.nodeId)
    } else {
      delete node.nodeId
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

  .empty-nodes {
    text-align: center;
    padding: 40px;
    color: var(--text-regular);
    background: var(--fill-light);
    border-radius: 8px;
    border: 1px dashed var(--border-color);
  }

  .nodes-container {
    .node-item {
      border: 1px solid var(--border-color);
      border-radius: 8px;
      margin-bottom: 16px;

      .node-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        background: var(--fill-light);
        border-bottom: 1px solid var(--border-color);
        border-radius: 8px 8px 0 0;

        .node-title {
          font-weight: 500;
          color: var(--text-primary);
        }
      }

      .node-content {
        padding: 16px;
      }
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
