<template>
  <Dialog
    v-model:visible="visible"
    width="1080"
    :title="dialogTitle"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="dialog-body">
      <Form
        ref="formRef"
        :model="form"
        :rules="rules"
        :label-width="220"
        label-position="left"
      >
        <div class="form-grid">
          <FormItem label="项目名称" prop="projectName">
            <Input
              v-model="form.projectName"
              placeholder="请输入项目名称"
              clearable
              maxlength="200"
            />
          </FormItem>

          <FormItem label="项目分类" prop="projectCategory">
            <SelectV2
              v-model="form.projectCategory"
              :options="projectCategoryOptions"
              placeholder="请选择项目分类"
              clearable
            />
          </FormItem>

          <FormItem label="用户" prop="userName">
            <SelectV2
              v-model="form.userName"
              :options="userOptions"
              placeholder="请选择用户"
              clearable
            />
          </FormItem>

          <FormItem label="项目代号" prop="projectNumber">
            <Input
              v-model="form.projectNumber"
              placeholder="打开时自动生成"
              disabled
            />
          </FormItem>

          <FormItem label="责任人" prop="owner">
            <SelectV2
              v-model="form.owner"
              :options="ownerOptions"
              placeholder="请选择责任人"
              clearable
              @change="handleOwnerChange"
            />
          </FormItem>

          <FormItem label="责任部门" prop="dept">
            <Input
              v-model="form.dept"
              placeholder="选择责任人后自动带出"
              disabled
            />
          </FormItem>

          <FormItem label="合同总额(万元)" prop="contractAmount">
            <Input
              v-model="form.contractAmount"
              placeholder="请输入合同总额"
              clearable
            />
          </FormItem>

          <FormItem label="签署合同">
            <el-radio-group v-model="form.signed">
              <el-radio value="1">是</el-radio>
              <el-radio value="0">否</el-radio>
            </el-radio-group>
          </FormItem>

          <FormItem label="交付时间" prop="deliveryDate">
            <el-date-picker
              v-model="form.deliveryDate"
              type="date"
              placeholder="请选择交付时间"
              value-format="YYYY-MM-DD"
              style="width: 100%"
            />
          </FormItem>

          <FormItem label="直接成本支出上限额(万元)" prop="directCostLimit">
            <Input
              v-model="form.directCostLimit"
              placeholder="请输入直接成本支出上限额"
              clearable
            />
          </FormItem>

          <FormItem label="人工支出上限额(万元)" prop="laborCostLimit">
            <Input
              v-model="form.laborCostLimit"
              placeholder="请输入人工支出上限额"
              clearable
            />
          </FormItem>

          <FormItem label="间接分摊支出上限额(万元)" prop="indirectCostLimit">
            <Input
              v-model="form.indirectCostLimit"
              placeholder="请输入间接分摊支出上限额"
              clearable
            />
          </FormItem>

          <FormItem label="目标利润(万元)" prop="targetProfit">
            <Input
              v-model="form.targetProfit"
              placeholder="请输入目标利润"
              clearable
            />
          </FormItem>

          <div class="form-grid__blank"></div>
        </div>
      </Form>

      <p class="flow-tip">
        提交后流程：市场经营部部门负责人审批 → 抄送财务部并创建财经系统记账科目
        → 抄送科研质量部、办公室
      </p>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <Button link @click="visible = false">取消</Button>
        <Button type="primary" :loading="loading" @click="handleSubmit">
          提交
        </Button>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { PROJECT_CATEGORY_OPTIONS } from '@bizOps/constants/projectEnums'

import { computed, reactive, ref, watch } from 'vue'

import type { FormInstance, FormItemRule, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'

import { Button, Dialog, Form, FormItem, Input, SelectV2 } from '@monorepo/ui'

import { generateProjectNumber } from '@/utils/projectNumber'

import { activeProjectOwnerOptions, activeProjectUserOptions } from './mock'
import type { ActiveProjectItem } from './mock'

const props = defineProps<{
  /** 编辑中的项目，为空表示新建 */
  row?: ActiveProjectItem | null
}>()

const visible = defineModel<boolean>('visible', { default: false })

const dialogTitle = computed(() => (props.row ? '项目编辑' : '项目创建'))

const formRef = ref<FormInstance>()
const loading = ref(false)

const emptyForm = () => ({
  projectName: '',
  projectCategory: undefined as number | undefined,
  userName: '',
  dept: '',
  projectNumber: '',
  owner: '',
  contractAmount: '',
  signed: '0',
  deliveryDate: '',
  directCostLimit: '',
  laborCostLimit: '',
  indirectCostLimit: '',
  targetProfit: '',
})

const form = reactive(emptyForm())

const projectCategoryOptions = PROJECT_CATEGORY_OPTIONS
const userOptions = activeProjectUserOptions
const ownerOptions = activeProjectOwnerOptions

const required = (message: string) => ({
  required: true,
  message,
  trigger: 'blur',
})

const amountRule = (message: string): FormItemRule => ({
  required: true,
  validator: (_rule, value, callback) => {
    const text =
      value === undefined || value === null ? '' : String(value).trim()
    if (!/^\d+(\.\d+)?$/.test(text)) {
      callback(new Error(message))
      return
    }
    callback()
  },
  trigger: 'blur',
})

const rules: FormRules = {
  projectName: [required('项目名称不能为空')],
  projectCategory: [required('项目分类不能为空')],
  userName: [required('用户不能为空')],
  owner: [required('责任人不能为空')],
  contractAmount: [amountRule('请输入合同总额')],
  directCostLimit: [amountRule('请输入直接成本支出上限额')],
  laborCostLimit: [amountRule('请输入人工支出上限额')],
  indirectCostLimit: [amountRule('请输入间接分摊支出上限额')],
}

const handleOwnerChange = (owner: string) => {
  form.dept =
    activeProjectOwnerOptions.find((item) => item.value === owner)?.dept ?? ''
}

const fillForm = (row: ActiveProjectItem) => {
  Object.assign(form, {
    projectName: row.projectName,
    projectCategory: row.projectCategory,
    userName: row.userName,
    projectNumber: row.projectNumber,
    owner: row.owner,
    dept: row.dept,
    contractAmount: String(row.contractAmount),
    signed: '0',
    deliveryDate: row.deliveryDate,
    directCostLimit: '',
    laborCostLimit: '',
    indirectCostLimit: '',
    targetProfit: '',
  })
}

watch(
  () => visible.value,
  (open) => {
    if (!open) return
    if (props.row) {
      fillForm(props.row)
      return
    }
    Object.assign(form, emptyForm())
    form.projectNumber = generateProjectNumber()
  }
)

const handleSubmit = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    ElMessage.success(
      props.row
        ? '在研项目编辑成功（演示数据，尚未接入后端接口）'
        : '在研项目创建成功（演示数据，尚未接入后端接口）'
    )
    visible.value = false
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
@use '../../styles/formGrid.scss';

@use '../../styles/formLabelAlign.scss';

.dialog-body {
  /* 与设计图一致：项目代号独占一行 */
  .form-grid__blank {
    min-height: 1px;
  }
}

.flow-tip {
  margin: 4px 0 0;
  color: var(--text-regular);
  font-size: 12px;
}

.dialog-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

:deep(.el-dialog) {
  margin-top: 8vh;
}

:deep(.el-dialog__body) {
  max-height: calc(80vh - 140px);
  overflow-y: auto;
  padding: 16px 20px;
}
</style>
