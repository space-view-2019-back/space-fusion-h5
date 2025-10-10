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
                  maxlength="100"
                />
              </FormItem>
            </div>
            <div class="form-col">
              <FormItem label="合同编号" prop="contractNumber">
                <Input
                  v-model="form.contractNumber"
                  placeholder="请输入合同编号"
                  clearable
                  maxlength="50"
                />
              </FormItem>
            </div>
          </div>

          <div class="form-row">
            <div class="form-col">
              <FormItem label="对方单位" prop="counterpartyUnit">
                <Input
                  v-model="form.counterpartyUnit"
                  placeholder="请输入对方单位名称"
                  clearable
                  maxlength="100"
                />
              </FormItem>
            </div>
            <div class="form-col">
              <FormItem label="项目名称" prop="projectName">
                <Input
                  v-model="form.projectName"
                  placeholder="请输入项目名称"
                  clearable
                  maxlength="200"
                />
              </FormItem>
            </div>
          </div>

          <div class="form-row">
            <div class="form-col">
              <FormItem label="合同性质" prop="contractNature">
                <SelectV2
                  v-model="form.contractNature"
                  placeholder="请选择合同性质"
                  clearable
                  style="width: 100%"
                  :options="options"
                />
              </FormItem>
            </div>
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
          </div>

          <div class="form-row">
            <div class="form-col">
              <FormItem label="总含税金额" prop="totalAmountIncludingTax">
                <InputNumber
                  v-model="form.totalAmountIncludingTax"
                  :min="0"
                  :precision="6"
                  style="width: 100%"
                  placeholder="请输入总含税金额"
                >
                  <template #prefix>
                    <span>￥</span>
                  </template>
                  <template #suffix>万元</template>
                </InputNumber>
              </FormItem>
            </div>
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
                label-width="100px"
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
            prop="isReadScientificPlan"
            v-if="form.contractNature === ContractNatureEnum.RECEIVABLE"
            label-width="160px"
          >
            <Switch
              v-model="form.isReadScientificPlan"
              :active-value="true"
              :inactive-value="false"
            />
          </FormItem>
        </div>
        <!-- 读取科研生成计划 -->
        <div
          v-if="
            form.contractNature === ContractNatureEnum.RECEIVABLE &&
            form.isReadScientificPlan
          "
        >
          读取科研生成计划API生成合同节点信息List
        </div>
        <!-- 不读取科研生成计划 -->
        <div class="form-section" v-else>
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
                <div class="form-row">
                  <div class="form-col">
                    <FormItem
                      :label="`节点名称`"
                      :prop="`contractNodes.${index}.nodeName`"
                      :rules="[
                        {
                          required: true,
                          message: '请输入节点名称',
                          trigger: 'blur',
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
                          trigger: 'blur',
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
                      :label="`节点含税金额`"
                      :prop="`contractNodes.${index}.nodeAmountIncludingTax`"
                      :rules="[
                        {
                          required: true,
                          message: '请输入节点含税金额',
                          trigger: 'blur',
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
                    <FormItem :label="`有效节点含税金额`">
                      <InputNumber
                        v-model="node.validNodeAmountIncludingTax"
                        :min="0"
                        :precision="6"
                        style="width: 100%"
                        placeholder="请输入有效节点含税金额"
                      >
                        <template #prefix>
                          <span>￥</span>
                        </template>
                        <template #suffix>万元</template>
                      </InputNumber>
                    </FormItem>
                  </div>
                  <div class="form-col">
                    <FormItem :label="`付款日期`">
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
                    <FormItem :label="`完成节点发票`">
                      <Checkbox v-model="node.completeNodeInvoice">
                        已完成节点发票
                      </Checkbox>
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
} from 'vue'

import { ElMessage, FormInstance, FormRules } from 'element-plus'

import {
  Button,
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

import {
  ContractCreateRequest,
  ContractFormData,
  ContractNatureEnum,
  ContractNode,
  ContractUpdateRequest,
  createContractApi,
  getContractDetailApi,
  updateContractApi,
} from '@/api/contract'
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

const dialogFormVisible = ref(false)
const ruleFormRef = ref<FormInstance>()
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
  totalAmountIncludingTax: [
    {
      required: true,
      message: '请输入总含税金额',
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
      message: '请输入项目名称',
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
  taxRate: 0,
  contractSubject: '',
  contractNature: ContractNatureEnum.RECEIVABLE,
  signingDate: '',
  procurementMethod: '',
  projectName: '',
  contractHandlerId: 0,
  contractNodes: [],
  isReadScientificPlan: false,
}

const form = ref<ContractFormData>(cloneDeep(baseForm))

const handleContractHandlerIdUpdate = () => {
  // 重新校验
  setTimeout(() => {
    ruleFormRef.value?.validateField('contractHandlerId')
  }, 100)
}

/**
 * 添加合同节点
 */
const addContractNode = () => {
  const newNode: ContractNode = {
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
 * 创建或编辑合同
 */
const loading = ref(false)
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (valid) {
      if (form.value.contractNodes.length === 0) {
        ElMessage.error('请添加合同节点')
        return
      }

      loading.value = true
      try {
        if (mode.value === 'create') {
          const { status } = await createContractApi(
            form.value as ContractCreateRequest
          )
          if (status) {
            ElMessage.success('创建成功')
            form.value = cloneDeep(baseForm)
            dialogFormVisible.value = false
          }
        } else if (mode.value === 'edit') {
          const { status } = await updateContractApi(
            form.value as ContractUpdateRequest
          )
          if (status) {
            ElMessage.success('保存成功')
            dialogFormVisible.value = false
          }
        }
        eventbus.$emit('queryTable')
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
      nextTick(() => {
        ruleFormRef.value?.clearValidate()
      })
    }, 0)
    dialogFormVisible.value = true
    console.log('form.value', form.value)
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
