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
      <Form
        :model="form"
        ref="ruleFormRef"
        :rules="rules"
        :label-width="140"
        label-position="left"
      >
        <FormItem label="计划名称" prop="schemeName" class="!w-[480px]">
          <Input
            :disabled="mode === 'view'"
            v-model="form.schemeName"
            placeholder="请输入计划名称"
            clearable
            maxlength="100"
          />
        </FormItem>
        <FormItem label="预算类型" prop="budgetType" class="!w-[480px]">
          <RadioGroup
            v-model="form.budgetType"
            :disabled="mode === 'view' || mode === 'edit'"
          >
            <Radio :value="BudgetTypeEnum.PROJECT" label="项目" />
            <Radio :value="BudgetTypeEnum.DEPARTMENT" label="部门" />
          </RadioGroup>
        </FormItem>
        <FormItem
          v-if="form.budgetType === BudgetTypeEnum.PROJECT"
          label="请选择所属项目"
          prop="projectId"
          class="!w-[480px]"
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
      </Form>
      <!-- 配置表格 -->
      <BudgetReportingTable
        :budgetType="form.budgetType"
        ref="budgetReportingTableRef"
        :mode="mode"
        :schemeJson="form.schemeJson"
      />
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
        <Form
          ref="approvalInfoFormRef"
          :model="configList"
          :disabled="mode === 'view'"
        >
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
import { BudgetTypeEnum } from '@bizOps/api/budgetConfig'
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
  shallowRef,
  watch,
} from 'vue'

import { ElMessage, FormInstance, FormRules } from 'element-plus'

import {
  Button,
  CustomFormItem,
  Dialog,
  Form,
  FormItem,
  Input,
  Radio,
  RadioGroup,
  SelectV2,
  UserSelectSearch,
} from '@monorepo/ui'
import { recursiveTree } from '@monorepo/utils'

import eventbus from '@/utils/eventbus'

import BudgetReportingTable from './BudgetReportingTable.vue'

defineProps<{
  projectList: VueSelectVO[]
}>()

const mode = ref<'create' | 'edit' | 'view'>('create')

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
  projectId: [
    {
      required: true,
      message: '请选择/填写项目名称',
      trigger: ['blur', 'change'],
    },
  ],
  budgetType: [
    {
      required: true,
      message: '请选择预算类型',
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
  id: undefined,
  schemeName: '',
  projectId: '',
  budgetType: BudgetTypeEnum.PROJECT,
}

const form = ref<any>(cloneDeep(baseForm))

const approvalInfoDialogVisible = ref(false)
const configList = ref<any[]>([])
const getTemplateConfigData = async () => {
  const { status, info } = await getTemplateConfigApi({
    templateType: 5,
    subTemplateType: 504,
    groupKey: form.value.budgetType,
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

const budgetReportingTableRef = ref<InstanceType<typeof BudgetReportingTable>>()

/**
 * 创建或编辑项目
 */
let cloneForm: any = null
const loading = ref(false)
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (mode.value === 'view') return
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (valid) {
      cloneForm = cloneDeep(form.value)
      if (cloneForm.budgetType === BudgetTypeEnum.DEPARTMENT) {
        delete cloneForm.projectId
      }

      const jsonData = budgetReportingTableRef.value?.getJsonData()
      cloneForm.schemeJson = jsonData
      loading.value = true
      try {
        if (mode.value === 'create') {
          approvalInfoDialogVisible.value = true
          await getTemplateConfigData()
        } else if (mode.value === 'edit') {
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
          // 刷新表格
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
  eventbus.$on('openCreateBudgetReportingDialog', async (data: any) => {
    mode.value = data.mode

    if (data.mode === 'create') {
      form.value = cloneDeep(baseForm)
    } else {
      // 编辑或查看
      form.value = {
        ...data.row,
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
  eventbus.$off('openCreateBudgetReportingDialog')
})
</script>

<style lang="scss" scoped>
.dialog-body {
  display: flex;
  flex-direction: column;
  height: 100%;
}

:deep(.el-dialog__body) {
  height: calc(100vh - 120px);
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
