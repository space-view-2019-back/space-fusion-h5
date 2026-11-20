<template>
  <Dialog
    v-model:visible="dialogFormVisible"
    width="1600"
    :title="getTitle"
    :close-on-click-modal="false"
    fullscreen
    destroy-on-close
  >
    <div class="dialog-body">
      <section class="budget-meta">
        <div class="budget-meta__head">
          <h3 class="budget-meta__title">基础信息</h3>
          <p v-if="mode !== 'view'" class="budget-tip">
            一级科目来自模板；展开科目行可维护明细清单，支持常用明细补全。
          </p>
        </div>
        <Form
          class="budget-meta__form"
          :model="form"
          ref="ruleFormRef"
          :rules="rules"
          :label-width="120"
          label-position="left"
        >
          <FormItem label="计划名称" prop="schemeName" class="budget-meta__item">
            <Input
              :disabled="mode === 'view'"
              v-model="form.schemeName"
              placeholder="请输入计划名称"
              clearable
              maxlength="100"
            />
          </FormItem>
          <FormItem
            label="预算模板"
            prop="budgetTemplateId"
            class="budget-meta__item"
          >
            <SelectV2
              v-model="form.budgetTemplateId"
              :disabled="mode === 'view' || mode === 'edit'"
              :options="templateOptionsWithFallback"
              placeholder="请选择预算模板"
              clearable
              filterable
              style="width: 100%"
            />
          </FormItem>
          <FormItem
            label="所属项目"
            prop="projectId"
            class="budget-meta__item"
          >
            <SelectV2
              :disabled="mode === 'view' || mode === 'edit'"
              v-model="form.projectId"
              placeholder="请选择项目"
              clearable
              filterable
              style="width: 100%"
              :options="projectList"
            />
          </FormItem>
          <FormItem label="预算年度" prop="budgetYear" class="budget-meta__item">
            <InputNumber
              v-model="form.budgetYear"
              :disabled="mode === 'view' || mode === 'edit'"
              :min="2000"
              :max="2100"
              :controls="true"
              placeholder="请选择预算年度"
              style="width: 100%"
            />
          </FormItem>
        </Form>
      </section>

      <section class="budget-table-section">
        <div class="budget-table-section__head">
          <h3 class="budget-meta__title">预算明细</h3>
        </div>
        <BudgetReportingTable
          :budgetTemplateId="form.budgetTemplateId"
          :projectId="form.projectId"
          :budgetYear="form.budgetYear"
          ref="budgetReportingTableRef"
          :mode="mode"
          :schemeJson="form.schemeJson"
        />
      </section>
    </div>

    <!-- 审批信息对话框（暂不启用，创建/编辑直接保存）
    <Dialog
      v-model:visible="approvalInfoDialogVisible"
      title="审批信息"
      width="800px"
      class="approval-info-dialog"
      :close-on-click-modal="false"
    >
      ...
    </Dialog>
    -->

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
        v-if="mode === 'view'"
        @click="dialogFormVisible = false"
      >
        确定
      </Button>
      <Button
        v-else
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
import {
  createBudgetSchemeApi,
  editBudgetSchemeApi,
} from '@bizOps/api/budget-scheme'
import {
  BudgetTemplateOption,
  getBudgetTemplateOptionsApi,
} from '@bizOps/api/budget-template'
import { VueSelectVO } from '@bizOps/api/model'
import { getTemplateConfigApi } from '@common/api/space-cloud-office-platform/documentManage'
import { useAppStore, useUserStore } from '@common/store'
import { NodeType } from '@oa/views/H5/enum'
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
  CustomFormItem,
  Dialog,
  Form,
  FormItem,
  Input,
  InputNumber,
  SelectV2,
  UserSelectSearch,
} from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

import {
  mapTemplateConfigToFormList,
  MOCK_BUDGET_APPROVAL_TEMPLATE,
} from '../mock/approvalMock'
import BudgetReportingTable from './BudgetReportingTable.vue'

defineProps<{
  projectList: VueSelectVO[]
}>()

const mode = ref<'create' | 'edit' | 'view'>('create')

const appStore = useAppStore()
const userStore = useUserStore()

const dialogFormVisible = ref(false)
const ruleFormRef = ref<FormInstance>()
const templateOptions = ref<BudgetTemplateOption[]>([])
const rules = reactive<FormRules>({
  schemeName: [
    {
      required: true,
      message: '请输入名称',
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
  budgetTemplateId: [
    {
      required: true,
      message: '请选择预算模板',
      trigger: ['blur', 'change'],
    },
  ],
  budgetYear: [
    {
      required: true,
      message: '请选择预算年度',
      trigger: ['blur', 'change'],
    },
  ],
})

const getTitle = computed(() => {
  switch (mode.value) {
    case 'create':
      return '创建预算计划'
    case 'edit':
      return '编辑预算计划'
    case 'view':
      return '查看预算计划'
  }
})

const getValidator = (item: any) => {
  return (rule: unknown, value: unknown, callback: (error?: Error) => void) => {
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
  id: undefined,
  schemeName: '',
  projectId: '',
  budgetTemplateId: undefined,
  budgetYear: new Date().getFullYear(),
  schemeJson: '',
}

const form = ref<any>(cloneDeep(baseForm))

const loadTemplateOptions = async () => {
  try {
    const { status, info } = await getBudgetTemplateOptionsApi()
    if (status) {
      templateOptions.value = info || []
    }
  } catch (error) {
    console.error('获取预算模板下拉失败:', error)
  }
}

/**
 * 模板下拉里没有当前模板时（历史数据/模板已停用），
 * 用行数据里的 templateName 兜底，避免只显示 ID
 */
const templateOptionsWithFallback = computed<BudgetTemplateOption[]>(() => {
  const id = form.value.budgetTemplateId
  if (id === undefined || id === null || id === '') {
    return templateOptions.value
  }
  if (templateOptions.value.some((item) => String(item.value) === String(id))) {
    return templateOptions.value
  }
  return [
    ...templateOptions.value,
    {
      value: id,
      label: form.value.templateName || String(id),
    },
  ]
})

const approvalInfoDialogVisible = ref(false)
const configList = ref<any[]>([])
const getTemplateConfigData = async () => {
  try {
    const { status, info } = await getTemplateConfigApi({
      templateType: 5,
      subTemplateType: 504,
      // 部门预算已移除，审批模板统一走原项目预算分组
      groupKey: 0,
      systemId: appStore.systemId,
      loginId: userStore.userInfo!.userId,
    })
    if (status && Array.isArray(info) && info.length > 0) {
      configList.value = mapTemplateConfigToFormList(info)
      return
    }
  } catch (error) {
    console.warn('获取预算审批配置失败，使用模拟数据:', error)
  }
  // 未配置审批模板时，用假数据模拟（对齐合同模块 demo 流程）
  ElMessage.info('当前未配置审批模板，已使用模拟审批信息')
  configList.value = mapTemplateConfigToFormList(MOCK_BUDGET_APPROVAL_TEMPLATE)
}

const budgetReportingTableRef = ref<InstanceType<typeof BudgetReportingTable>>()

/**
 * 创建或编辑：校验通过后直接保存（审批信息弹窗暂注释）
 */
let cloneForm: any = null
const loading = ref(false)
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (mode.value === 'view') return
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (!valid) {
      console.log('表单验证失败:', fields)
      return
    }
    cloneForm = cloneDeep(form.value)
    const jsonData = budgetReportingTableRef.value?.getJsonData()
    cloneForm.schemeJson = jsonData
    // 原逻辑：先弹审批信息再保存
    // approvalInfoDialogVisible.value = true
    // await getTemplateConfigData()
    loading.value = true
    try {
      if (mode.value === 'create') delete cloneForm.id
      const { status } =
        mode.value === 'create'
          ? await createBudgetSchemeApi(cloneForm)
          : await editBudgetSchemeApi(cloneForm)
      if (status) {
        ElMessage.success(mode.value === 'create' ? '创建成功' : '编辑成功')
        form.value = cloneDeep(baseForm)
        dialogFormVisible.value = false
        mode.value === 'create'
          ? eventbus.$emit('searchBudgetReporting')
          : eventbus.$emit('queryBudgetreportingTable')
      }
    } catch (error) {
      console.error('操作失败:', error)
    } finally {
      loading.value = false
    }
  })
}

const approvalInfoLoading = ref(false)
/** 审批信息确认保存（暂不用，保留便于恢复） */
const handleConfirmApprovalInfo = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid) => {
    if (valid) {
      approvalInfoLoading.value = true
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
      try {
        mode.value === 'create' && delete cloneForm.id
        const { status } =
          mode.value === 'create'
            ? await createBudgetSchemeApi(cloneForm)
            : await editBudgetSchemeApi(cloneForm)
        if (status) {
          ElMessage.success(mode.value === 'create' ? '创建成功' : '编辑成功')
          form.value = cloneDeep(baseForm)
          dialogFormVisible.value = false
          approvalInfoDialogVisible.value = false
          mode.value === 'create'
            ? eventbus.$emit('searchBudgetReporting')
            : eventbus.$emit('queryBudgetreportingTable')
        }
      } finally {
        approvalInfoLoading.value = false
      }
    }
  })
}

onMounted(() => {
  loadTemplateOptions()
  eventbus.$on('openCreateBudgetReportingDialog', async (data: any) => {
    mode.value = data.mode

    if (data.mode === 'create') {
      form.value = cloneDeep(baseForm)
    } else {
      // 编辑或查看：回填 budgetTemplateId
      form.value = {
        ...data.row,
        budgetTemplateId: data.row?.budgetTemplateId,
      }
    }

    setTimeout(() => {
      nextTick(() => {
        ruleFormRef.value?.clearValidate()
      })
    }, 0)
    dialogFormVisible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('openCreateBudgetReportingDialog')
})
</script>

<style lang="scss" scoped>
.dialog-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
  color: var(--text-primary);
  background: var(--bg-page);
}

.budget-meta {
  flex-shrink: 0;
  padding: 16px 20px 8px;
  border: 1px solid var(--border-dark);
  border-radius: 12px;
  background: var(--fill-dark);
}

.budget-meta__head {
  display: flex;
  align-items: baseline;
  gap: 16px;
  margin-bottom: 12px;
}

.budget-meta__title {
  margin: 0;
  color: var(--text-primary);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.budget-tip {
  margin: 0;
  color: var(--text-placeholder);
  font-size: 12px;
}

.budget-meta__form {
  display: flex;
  flex-wrap: wrap;
  gap: 0 24px;
}

.budget-meta__item {
  width: 360px;
  margin-bottom: 12px;
}

.budget-table-section {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  gap: 10px;
}

.budget-table-section__head {
  flex-shrink: 0;
}

:deep(.el-dialog__body) {
  height: calc(100vh - 120px);
  overflow-y: auto;
  padding: 20px 24px;
  background: var(--bg-page);
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: var(--text-regular);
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
