<template>
  <Dialog
    v-model:visible="dialogFormVisible"
    width="1500"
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
            <div class="form-col">
              <FormItem label="所属项目" prop="projectId">
                <SelectV2
                  v-model="form.projectId"
                  placeholder="请选择所属项目"
                  clearable
                  filterable
                  multiple
                  collapse-tags
                  collapse-tags-tooltip
                  :max-collapse-tags="3"
                  style="width: 100%"
                  :options="projectList"
                  @change="handleBasicProjectChange"
                />
              </FormItem>
            </div>
            <div class="form-col">
              <FormItem label="项目合同类型" prop="contractNature">
                <SelectV2
                  v-model="form.contractNature"
                  placeholder="请选择项目合同类型"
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
              <FormItem label="合同税率" prop="taxRate">
                <Input
                  :model-value="form.taxRate"
                  style="width: 100%"
                  placeholder="自动计算"
                  disabled
                />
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
                showType="search"
                form-type="userSelectSearch"
                label="合同经办人"
                label-width="130px"
                inputFullWidth
                userDialogTitle="合同经办人"
                required
                prop="contractHandlerId"
                :options="userStore.userList"
                :userNicknameMap="userStore.idNicknameMap"
                @update:model-value="handleContractHandlerIdUpdate"
              />
            </div>
          </div>
        </div>
        <!-- 合同标的列表 -->
        <div class="form-section">
          <div
            v-for="(subject, subjectIndex) in form.subjectList"
            :key="subjectIndex"
            class="contract-subject-item"
          >
            <div class="subject-header">
              <h4 class="!text-(--primary-color)">
                合同标的 {{ subjectIndex + 1 }}
              </h4>
              <Button
                type="danger"
                @click="removeContractSubject(subjectIndex)"
                link
                :disabled="form.subjectList.length <= 1"
              >
                <svg-icon
                  icon-class="remove"
                  size="22"
                  color="var(--error-color)"
                />
              </Button>
            </div>

            <div class="subject-form">
              <div class="form-row">
                <div class="form-col">
                  <FormItem
                    :label="`合同标的描述`"
                    :prop="`subjectList.${subjectIndex}.subjectContent`"
                    :rules="[
                      {
                        required: true,
                        validator: (_: any, value: any, callback: any) => {
                          if (!value || value.trim() === '') {
                            callback(new Error('合同标的描述不能为空'))
                          } else if (value.length > 100) {
                            callback(
                              new Error('合同标的描述长度应为1~100个字符')
                            )
                          } else {
                            callback()
                          }
                        },
                        trigger: ['blur', 'change'],
                      },
                    ]"
                  >
                    <Input
                      v-model="subject.subjectContent"
                      type="textarea"
                      :rows="1"
                      maxlength="100"
                      show-word-limit
                      placeholder="请输入合同标的描述"
                    />
                  </FormItem>
                </div>
              </div>

              <div class="form-row">
                <div class="form-col">
                  <FormItem
                    :label="`合同标的数量`"
                    :prop="`subjectList.${subjectIndex}.quantity`"
                    :rules="[
                      {
                        required: true,
                        validator: (_: any, value: any, callback: any) => {
                          if (!value || value <= 0) {
                            callback(new Error('合同标的数量必须大于0'))
                          } else {
                            callback()
                          }
                        },
                        trigger: ['blur', 'change'],
                      },
                    ]"
                  >
                    <InputNumber
                      v-model="subject.quantity"
                      :min="0"
                      style="width: 100%"
                      placeholder="请输入合同标的数量"
                    />
                  </FormItem>
                </div>
                <div class="form-col">
                  <FormItem
                    :label="`合同标的税率(%)`"
                    :prop="`subjectList.${subjectIndex}.taxRate`"
                    :rules="[
                      {
                        required: true,
                        validator: (_: any, value: any, callback: any) => {
                          if (!value || value <= 0) {
                            callback(new Error('合同标的税率必须大于0'))
                          } else {
                            callback()
                          }
                        },
                        trigger: ['blur', 'change'],
                      },
                    ]"
                  >
                    <InputNumber
                      v-model="subject.taxRate"
                      :min="0"
                      :max="100"
                      :precision="2"
                      style="width: 100%"
                      placeholder="请输入税率"
                    />
                  </FormItem>
                </div>
              </div>

              <div class="form-row">
                <div class="form-col">
                  <FormItem
                    :label="`所属项目`"
                    :prop="`subjectList.${subjectIndex}.projectId`"
                    :rules="[
                      {
                        required: true,
                        message: '请选择所属项目',
                        trigger: ['blur', 'change'],
                      },
                    ]"
                  >
                    <SelectV2
                      v-model="subject.projectId"
                      placeholder="请选择项目"
                      clearable
                      filterable
                      style="width: 100%"
                      :options="projectList"
                      @change="handleSubjectProjectChange($event, subjectIndex)"
                    />
                  </FormItem>
                </div>
                <div class="form-col">
                  <FormItem
                    label="含税单价(万)"
                    :prop="`subjectList.${subjectIndex}.taxAmount`"
                    :rules="[
                      {
                        required: true,
                        validator: (_: any, value: any, callback: any) => {
                          if (value <= 0.000001) {
                            callback(
                              new Error('合同标的含税单价必须大于0.000001')
                            )
                          } else {
                            callback()
                          }
                        },
                        trigger: ['blur', 'change'],
                      },
                    ]"
                  >
                    <InputNumber
                      v-model="subject.taxAmount"
                      :min="0"
                      :precision="6"
                      style="width: 100%"
                      placeholder="请输入含税单价"
                    />
                  </FormItem>
                </div>
              </div>

              <!-- 合同节点表格 -->
              <div class="subject-nodes">
                <div class="section-header">
                  <div class="section-header__left">
                    <h4>{{ nodeSectionTitle }}</h4>
                    <span class="node-amount-sum">
                      节点含税金额合计：￥{{
                        getSubjectNodeTaxAmountSum(subject)
                      }}
                      万
                    </span>
                  </div>
                  <Button
                    type="info"
                    plain
                    @click="addContractNode(subjectIndex)"
                  >
                    添加节点
                  </Button>
                </div>

                <vxe-table
                  min-height="48px"
                  border
                  show-overflow
                  :edit-config="editConfig"
                  :data="subject.subjectNodeList"
                  :key="`${subjectIndex}-${form.systemNode ? 'systemNode' : 'noSystemNode'}`"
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
                        :options="getPlanCascaderForSubject(subject.projectId)"
                        :teleported="true"
                        :popper-options="{ strategy: 'fixed' }"
                        @change="
                          handlePlanChange($event, row, subject.projectId)
                        "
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
                  <vxe-column field="taxNodeAmount">
                    <template #header>
                      <span class="mr-2 text-(--error-color)">*</span>
                      <span>节点含税金额（万）</span>
                    </template>
                    <template #default="{ row }">
                      <InputNumber
                        v-model="row.taxNodeAmount"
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
                  <vxe-column field="confirmUserId">
                    <template #header>
                      <span class="mr-2 text-(--error-color)">*</span>
                      <span>{{ nodeConfirmUserLabel }}</span>
                    </template>
                    <template #default="{ row, rowIndex }">
                      <CustomFormItem
                        :key="`${subjectIndex}-${rowIndex}-${row.confirmUserId}`"
                        v-model="row.confirmUserId"
                        form-type="userSelectSearch"
                        showType="search"
                        label=""
                        label-width="0"
                        inputFullWidth
                        :userDialogTitle="nodeConfirmUserLabel"
                        prop="confirmUserId"
                        class="confirmUserId-form-item"
                        :options="userStore.userList"
                        :userNicknameMap="userStore.idNicknameMap"
                      />
                    </template>
                  </vxe-column>
                  <vxe-column title="操作" width="120">
                    <template #default="{ rowIndex }">
                      <Button
                        type="danger"
                        @click="removeContractNode(subjectIndex, rowIndex)"
                        link
                        :disabled="subject.subjectNodeList.length <= 1"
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
            </div>
          </div>
          <div class="flex w-full justify-end px-4">
            <Button
              :icon="Plus"
              type="primary"
              plain
              @click="addContractSubject"
            >
              添加合同标的
            </Button>
          </div>
        </div>
      </Form>
    </div>

    <template #footer>
      <div class="flex w-full justify-between">
        <div>
          <Button
            @click="handleSaveDraft"
            :loading="draftLoading"
            type="warning"
            link
          >
            存为草稿
          </Button>
        </div>
        <div>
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
        </div>
      </div>
    </template>

    <NodeChangeApplyDialog
      v-model="nodeChangeApplyVisible"
      :contract-nature="form.contractNature"
      :loading="loading"
      @confirm="handleNodeChangeApplyConfirm"
    />
  </Dialog>
</template>

<script lang="ts" setup>
import {
  ContractCreateRequest,
  ContractFormData,
  ContractNatureEnum,
  ContractNode,
  ContractSubject,
  createContractApi,
} from '@bizOps/api/contract'
import { contractPlanListApi, VueSelectVO } from '@bizOps/api/model'
import { getPlanSelectApi } from '@bizOps/api/project'
import { useUserStore } from '@common/store'
import { Delete, Plus } from '@element-plus/icons-vue'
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
  Cascader,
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

import eventbus from '@/utils/eventbus'

import NodeChangeApplyDialog from './NodeChangeApplyDialog.vue'
import {
  batchDeleteLocalContractDraft,
  saveLocalContractDraft,
} from './utils/contractDraftStorage'

const mode = ref<'create' | 'edit'>('create')

const userStore = useUserStore()

const getTitle = computed(() => {
  switch (mode.value) {
    case 'create':
      return '创建合同'
    case 'edit':
      return '编辑合同'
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
  contractNature: [
    {
      required: true,
      message: '请选择项目合同类型',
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
      required: false,
      message: '请输入采购方式',
      trigger: ['blur', 'change'],
    },
    {
      max: 100,
      message: '采购方式不能超过100个字符',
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
  subjectList: [
    {
      type: 'array',
      required: true,
      min: 1,
      message: '请至少添加一个合同标的',
      trigger: ['blur', 'change'],
    },
  ],
})

const options = ref<any[]>([
  { value: ContractNatureEnum.RECEIVABLE, label: '项目收款合同' },
  { value: ContractNatureEnum.EXPENDITURE, label: '项目付款合同' },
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
  subjectList: [],
  contractNature: ContractNatureEnum.RECEIVABLE,
  signingDate: '',
  procurementMethod: '',
  projectId: [],
  contractHandlerId: '',
  systemNode: false,
  taxRate: '',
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

/** 按项目合同类型展示节点文案：项目收款合同→收款节点，项目付款合同→付款节点 */
const nodeSectionTitle = computed(() => {
  return form.value.contractNature === ContractNatureEnum.RECEIVABLE
    ? '收款节点'
    : '付款节点'
})

const nodeConfirmUserLabel = computed(() => {
  return `${nodeSectionTitle.value}确认人`
})

/** 单个合同标的内所有节点的含税金额合计（万） */
const getSubjectNodeTaxAmountSum = (subject: ContractSubject) => {
  const total = (subject.subjectNodeList || []).reduce(
    (sum, node) => sum + (Number(node.taxNodeAmount) || 0),
    0
  )
  return Number(total.toFixed(6))
}

// 存储每个项目对应的计划级联数据
const projectPlanCascaderMap = ref<Record<string, any[]>>({})

/** 按合同标的所属项目并集，同步到基本信息「所属项目」 */
const syncBasicProjectIdsFromSubjects = () => {
  const projectIds = new Set<string>()
  form.value.subjectList.forEach((subject) => {
    if (subject.projectId) {
      projectIds.add(String(subject.projectId))
    }
  })
  const nextIds = Array.from(projectIds)
  const currentIds = (form.value.projectId || []).map(String)
  const same =
    nextIds.length === currentIds.length &&
    nextIds.every((id) => currentIds.includes(id))
  if (!same) {
    form.value.projectId = nextIds
  }
}

/**
 * 监听合同标的列表变化，自动计算总含税金额、税率，并汇总所属项目
 */
watch(
  () => form.value.subjectList,
  (subjects) => {
    // 计算总含税金额（所有合同标的的所有节点的金额总和）
    let total = 0
    subjects.forEach((subject) => {
      if (subject.subjectNodeList) {
        subject.subjectNodeList.forEach((node) => {
          total += node.taxNodeAmount || 0
        })
      }
    })
    form.value.totalAmountIncludingTax = Number(total.toFixed(6))

    // 汇总所属项目（所有合同标的的项目并集）
    syncBasicProjectIdsFromSubjects()

    // 计算税率显示值（所有合同标的的税率，用分号隔开，如果都一样则只显示一个）
    const taxRates: number[] = []
    subjects.forEach((subject) => {
      if (subject.taxRate !== null && subject.taxRate !== undefined) {
        taxRates.push(subject.taxRate)
      }
    })
    if (taxRates.length === 0) {
      form.value.taxRate = ''
    } else if ([...new Set(taxRates)].length === 1) {
      // 所有税率都一样，只显示一个
      const rate = taxRates[0]
      // 如果是整数，显示整数；否则保留小数
      form.value.taxRate =
        rate % 1 === 0 ? rate.toString() + '%' : rate.toFixed(2) + '%'
    } else {
      form.value.taxRate = taxRates
        .map((rate) => rate.toString() + '%')
        .join('; ')
    }

    // 计算总未税金额（每个节点根据其所属合同标的的税率计算）
    let totalExcludingTax = 0
    subjects.forEach((subject) => {
      if (subject.subjectNodeList) {
        const taxRate = subject.taxRate || 0
        subject.subjectNodeList.forEach((node) => {
          const amount = node.taxNodeAmount || 0
          // 根据税率计算未税金额
          const excludingTax = amount / (1 + taxRate / 100)
          totalExcludingTax += excludingTax
        })
      }
    })
    form.value.totalAmountExcludingTax = Number(totalExcludingTax.toFixed(6))
  },
  { deep: true }
)

const handleContractHandlerIdUpdate = () => {
  // 重新校验
  setTimeout(() => {
    ruleFormRef.value?.validateField('contractHandlerId')
  }, 100)
}

/**
 * 读取科研生产计划变化时，所属项目的options发生了变化，所以之前的选择要置空
 */
const handleIsReadScientificPlanChange = async () => {
  form.value.projectId = []
  form.value.subjectList.forEach((subject) => {
    subject.projectId = ''
    // 如果读取科研生产计划为否，怎删除nodeId字段
    if (!form.value.systemNode) {
      subject.subjectNodeList.forEach((node) => {
        delete node.nodeId
      })
    }
  })
  await getProjectList()
  // 清空项目计划级联数据
  projectPlanCascaderMap.value = {}
}

/**
 * 获取指定项目的计划级联数据
 */
const getPlanCascaderForSubject = (projectId: string) => {
  if (!projectId) return []
  if (projectPlanCascaderMap.value[projectId]) {
    return projectPlanCascaderMap.value[projectId]
  }
  return []
}

/**
 * 加载项目对应的计划数据
 */
const loadProjectPlan = async (projectId: string) => {
  if (!projectId || projectPlanCascaderMap.value[projectId]) {
    return
  }
  // const { status, info } = await contractPlanListApi('CONTRACT', [projectId])
  // if (status && info && info[projectId]) {
  //   const children = info[projectId]
  //   projectPlanCascaderMap.value[projectId] = children.map((e: any) => ({
  //     label: e.planContent,
  //     value: e.id,
  //     ...e,
  //   }))
  // } else {
  //   projectPlanCascaderMap.value[projectId] = []
  // }
}

/**
 * 合同标的的项目变化时
 */
const handleSubjectProjectChange = async (
  projectId: string,
  subjectIndex: number
) => {
  if (!form.value.systemNode) {
    return
  }
  // 如果是读取科研生产计划，那么节点的选择是需要重新选的，节点内容也要刷新
  if (projectId) {
    await loadProjectPlan(projectId)
  }
  const subject = form.value.subjectList[subjectIndex]
  if (subject.subjectNodeList) {
    subject.subjectNodeList.forEach((node) => {
      if (form.value.systemNode) {
        node.nodeId = ''
      } else {
        delete node.nodeId
      }
      node.nodeName = ''
      node.plannedDate = ''
      node.taxNodeAmount = 0
      node.actualCompletionDate = ''
      node.confirmUserId = ''
    })
  }
}

/** 基本信息仅选 1 个项目时的唯一项目 ID */
const getSingleBasicProjectId = () => {
  const ids = form.value.projectId || []
  return ids.length === 1 ? ids[0] : ''
}

/**
 * 新增标的时的所属项目默认值：
 * - 基本信息仅 1 个项目 → 用该项目
 * - 基本信息有多个项目 → 参考上一个标的的所属项目
 */
const getDefaultSubjectProjectId = () => {
  const singleId = getSingleBasicProjectId()
  if (singleId) return singleId

  const subjects = form.value.subjectList
  if (subjects.length > 0) {
    return subjects[subjects.length - 1].projectId || ''
  }
  return ''
}

/** 将唯一所属项目回填到所有合同标的 */
const applySingleProjectToSubjects = async () => {
  const defaultId = getSingleBasicProjectId()
  if (!defaultId) return

  for (let i = 0; i < form.value.subjectList.length; i++) {
    const subject = form.value.subjectList[i]
    if (subject.projectId === defaultId) continue
    subject.projectId = defaultId
    await handleSubjectProjectChange(defaultId, i)
  }
}

/**
 * 基本信息所属项目变化：仅选 1 个项目时，默认回填到现有标的
 */
const handleBasicProjectChange = async (projectIds: string[] = []) => {
  form.value.projectId = projectIds || []
  if (form.value.projectId.length === 1) {
    await applySingleProjectToSubjects()
  }
}

const handlePlanChange = (event: any, row: any, projectId?: string) => {
  if (event && projectId) {
    const cascader = getPlanCascaderForSubject(projectId)
    const node: any = cascader.find((item: any) => item.value === event)
    if (node) {
      row.nodeName = node.planContent
      row.plannedDate = node.endDate
      row.responsiblePersonId = node.responsiblePersonId
    }
  }
}

/**
 * 添加合同标的
 */
const addContractSubject = () => {
  const defaultProjectId = getDefaultSubjectProjectId()
  const newSubject: ContractSubject = {
    subjectContent: '',
    quantity: 0,
    taxRate: 0,
    taxAmount: 0, // 含税单价
    // contractSubjectBudgetSubjectId: '', // 预算科目
    projectId: defaultProjectId,
    subjectNodeList: [],
  }
  form.value.subjectList.push(newSubject)
  const subjectIndex = form.value.subjectList.length - 1
  // 为新合同标的添加一个节点
  addContractNodeToSubject(subjectIndex)
  if (defaultProjectId) {
    handleSubjectProjectChange(defaultProjectId, subjectIndex)
  }
}

/**
 * 删除合同标的
 */
const removeContractSubject = (index: number) => {
  if (form.value.subjectList.length <= 1) {
    ElMessage.warning('至少需要保留一个合同标的')
    return
  }
  form.value.subjectList.splice(index, 1)
}

/**
 * 添加合同节点到指定合同标的
 */
const addContractNodeToSubject = (subjectIndex: number) => {
  const subject = form.value.subjectList[subjectIndex]
  if (!subject.subjectNodeList) {
    subject.subjectNodeList = []
  }
  const newNode: ContractNode = {
    nodeId: '',
    nodeName: '',
    plannedDate: '',
    taxNodeAmount: 0,
    actualCompletionDate: '',
    confirmUserId: '',
  }
  subject.subjectNodeList.push(newNode)
}

/**
 * 添加合同节点（用于模板中的按钮）
 */
const addContractNode = (subjectIndex: number) => {
  addContractNodeToSubject(subjectIndex)
}

/**
 * 删除合同节点
 */
const removeContractNode = (subjectIndex: number, nodeIndex: number) => {
  const subject = form.value.subjectList[subjectIndex]
  if (subject.subjectNodeList.length <= 1) {
    ElMessage.warning(`至少需要保留一个${nodeSectionTitle.value}`)
    return
  }
  subject.subjectNodeList.splice(nodeIndex, 1)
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

  // 校验合同标的列表
  if (!cloneForm.subjectList || cloneForm.subjectList.length === 0) {
    ElMessage.error('请至少添加一个合同标的')
    return false
  }

  delete cloneForm.projectId
  delete cloneForm.systemNode
  delete cloneForm.taxRate
  delete cloneForm.totalAmountExcludingTax
  delete cloneForm.totalAmountIncludingTax

  cloneForm.subjectList.forEach((subject: any, subjectIndex: number) => {
    if (!isSuccess) return

    // 校验合同节点列表
    if (!subject.subjectNodeList || subject.subjectNodeList.length === 0) {
      ElMessage.error(
        `合同标的【${subjectIndex + 1}】：请至少添加一个${nodeSectionTitle.value}`
      )
      isSuccess = false
      return
    }

    // 校验每个节点
    subject.subjectNodeList.forEach((node: any, nodeIndex: number) => {
      if (!isSuccess) return

      // 校验节点选择（当启用系统节点时）
      if (form.value.systemNode && !node.nodeId) {
        ElMessage.error(
          `合同标的【${subjectIndex + 1}】节点【${nodeIndex + 1}】：请选择节点`
        )
        isSuccess = false
        return
      }

      // 校验节点名称
      if (
        !node.nodeName ||
        node.nodeName.trim() === '' ||
        node.nodeName.length > 200
      ) {
        ElMessage.error(
          `合同标的【${subjectIndex + 1}】节点【${nodeIndex + 1}】：节点名称长度应为1~200个字符`
        )
        isSuccess = false
        return
      }

      // 校验计划时间
      if (!node.plannedDate) {
        ElMessage.error(
          `合同标的【${subjectIndex + 1}】节点【${nodeIndex + 1}】：请选择计划时间`
        )
        isSuccess = false
        return
      }

      // 校验节点金额（含税）
      if (!node.taxNodeAmount || node.taxNodeAmount <= 0.000001) {
        ElMessage.error(
          `合同标的【${subjectIndex + 1}】节点【${nodeIndex + 1}】：节点含税金额必须大于0.000001`
        )
        isSuccess = false
        return
      }

      // 校验节点确认人
      if (!node.confirmUserId) {
        ElMessage.error(
          `合同标的【${subjectIndex + 1}】节点【${nodeIndex + 1}】：请选择${nodeConfirmUserLabel.value}`
        )
        isSuccess = false
        return
      }
    })
  })

  return isSuccess
}

/**
 * 创建或编辑合同
 */
const loading = ref(false)
const draftLoading = ref(false)
const currentDraftId = ref<string>()

const deleteDraftAfterCreate = () => {
  const draftId = currentDraftId.value
  if (!draftId) return

  batchDeleteLocalContractDraft([draftId])
  currentDraftId.value = undefined
}

const handleSaveDraft = async () => {
  const contractName = (form.value.contractName || '').trim()
  if (!contractName) {
    ElMessage.warning('请先填写合同名称')
    return
  }

  if (contractName.length > 200) {
    ElMessage.warning('合同名称不能超过200个字符')
    return
  }

  draftLoading.value = true
  try {
    const draftId = saveLocalContractDraft({
      id: currentDraftId.value,
      contractName,
      contractData: JSON.stringify(form.value),
      // 新建草稿标为手动；已有草稿（含导入）保留原 sourceType
      sourceType: currentDraftId.value ? undefined : 'manual',
    })
    currentDraftId.value = draftId
    ElMessage.success('草稿保存成功')
    dialogFormVisible.value = false
  } catch (error) {
    console.error('草稿保存失败:', error)
    ElMessage.error('草稿保存失败')
  } finally {
    draftLoading.value = false
  }
}

const nodeChangeApplyVisible = ref(false)
/** 编辑保存时，待提交的表单快照（节点变更申请确认后使用） */
const pendingSaveForm = ref<any>(null)
/** 打开编辑时的节点快照，用于判断是否真的改过节点 */
const originalNodesSnapshot = ref('')

/** 仅对比计划时间：只有计划时间变更才触发节点变更申请弹窗 */
const pickNodePlannedDateFields = (node: any) => ({
  id: node?.id || '',
  plannedDate: node?.plannedDate || '',
})

/** 生成当前合同下所有节点计划时间快照 */
const buildNodesSnapshot = (subjectList: ContractSubject[] = []) => {
  return JSON.stringify(
    (subjectList || []).map((subject) =>
      (subject.subjectNodeList || []).map(pickNodePlannedDateFields)
    )
  )
}

/** 节点计划时间是否发生变更 */
const hasNodePlannedDateChanged = () => {
  return (
    buildNodesSnapshot(form.value.subjectList) !== originalNodesSnapshot.value
  )
}

const submitContractSave = async (cloneForm: any) => {
  loading.value = true
  try {
    const { status } = await createContractApi(
      cloneForm as ContractCreateRequest
    )
    if (status) {
      if (mode.value === 'create') {
        try {
          deleteDraftAfterCreate()
        } catch (error) {
          console.error('创建成功后删除草稿失败:', error)
        }
        ElMessage.success('创建成功')
        form.value = cloneDeep(baseForm)
      } else {
        ElMessage.success('保存成功')
      }
      nodeChangeApplyVisible.value = false
      pendingSaveForm.value = null
      dialogFormVisible.value = false
      eventbus.$emit('queryTable')
    }
  } catch (error) {
    console.error('操作失败:', error)
  } finally {
    loading.value = false
  }
}

const handleNodeChangeApplyConfirm = async () => {
  if (!pendingSaveForm.value) return
  await submitContractSave(pendingSaveForm.value)
}

const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (valid) {
      const cloneForm: any = cloneDeep(form.value)

      // 校验合同标的列表
      if (!cloneForm.subjectList || cloneForm.subjectList.length === 0) {
        ElMessage.error('请至少添加一个合同标的')
        return
      }

      const isSuccess = transformForm(cloneForm)
      if (!isSuccess) {
        return
      }

      // 仅当节点计划时间变更时，才弹出节点变更申请
      if (mode.value === 'edit' && hasNodePlannedDateChanged()) {
        pendingSaveForm.value = cloneForm
        nodeChangeApplyVisible.value = true
        return
      }

      await submitContractSave(cloneForm)
    } else {
      console.log('表单验证失败:', fields)
    }
  })
}

onMounted(() => {
  eventbus.$on('openCreateContractDialog', async (data: any) => {
    mode.value = data.mode
    currentDraftId.value = undefined
    await getProjectList()

    originalNodesSnapshot.value = ''
    if (data.mode === 'create') {
      form.value = cloneDeep(baseForm)
      // 从草稿进入创建：回填草稿中的表单数据
      if (data.row) {
        form.value = {
          ...cloneDeep(baseForm),
          ...data.row,
        }
        delete (form.value as any).id
        if (data.draftId) {
          currentDraftId.value = data.draftId
        }
      }
      form.value.subjectList.forEach((subject, index) => {
        if (!subject.subjectNodeList || subject.subjectNodeList.length === 0) {
          addContractNodeToSubject(index)
        }
        if (subject.projectId) {
          loadProjectPlan(subject.projectId)
        }
      })
      // 创建模式下，确保至少有一个合同标的
      if (form.value.subjectList.length === 0) {
        addContractSubject()
      }
      syncBasicProjectIdsFromSubjects()
      if (form.value.projectId?.length === 1) {
        await applySingleProjectToSubjects()
      }
    } else {
      // 编辑模式，加载完整的合同详情
      form.value = data.row

      // 兼容旧数据：如果有 contractSubject 和 contractNodes，转换为新格式
      if (!form.value.subjectList) {
        form.value.subjectList = [
          {
            subjectContent: '',
            quantity: 0,
            taxRate: 0,
            taxAmount: 0,
            projectId: '',
            subjectNodeList: form.value.contractNodes || [],
          },
        ]
      }

      // 确保每个合同标的至少有一个节点
      form.value.subjectList.forEach((subject, index) => {
        if (!subject.subjectNodeList || subject.subjectNodeList.length === 0) {
          addContractNodeToSubject(index)
        }
        // 加载项目对应的计划数据
        if (subject.projectId) {
          loadProjectPlan(subject.projectId)
        }
      })

      // 如果没有合同标的，添加一个
      if (form.value.subjectList.length === 0) {
        addContractSubject()
      }

      syncBasicProjectIdsFromSubjects()

      // 初始化完成后记录节点快照（含自动补齐后的节点）
      originalNodesSnapshot.value = buildNodesSnapshot(form.value.subjectList)
    }

    setTimeout(() => {
      nextTick(async () => {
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
@use '../../styles/formLabelAlign.scss';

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

  .contract-subject-item {
    margin: 0 16px 12px;
    padding: 16px;
    border: 2px solid var(--form-border);
    border-radius: 4px;

    .subject-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--form-border);

      h4 {
        margin: 0;
        font-size: 14px;
        font-weight: 600;
        color: var(--text-primary);
      }
    }

    .subject-form {
      .subject-nodes {
        margin-top: 16px;
        padding-top: 16px;
        border-top: 1px solid var(--form-border);

        .section-header {
          margin-bottom: 12px;

          &__left {
            display: flex;
            align-items: center;
            gap: 16px;
            flex-wrap: wrap;
          }

          h4 {
            margin: 0;
            font-size: 14px;
            font-weight: 600;
            color: var(--text-primary);
          }

          .node-amount-sum {
            font-size: 13px;
            color: var(--primary-color);
            font-weight: 500;
          }
        }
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

:deep(.confirmUserId-form-item) {
  margin-bottom: 0 !important;
  .el-form-item__label {
    display: none !important;
  }
}
</style>
