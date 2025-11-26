<template>
  <Dialog
    v-model:visible="dialogVisible"
    :title="getTitle"
    width="600px"
    :destroy-on-close="true"
    :close-on-click-modal="false"
  >
    <div class="dialog-body">
      <Form
        ref="ruleFormRef"
        :model="form"
        :rules="rules"
        label-width="160px"
        label-position="right"
      >
        <!-- 节点选择 (仅当 systemNode 为 true 时显示) -->
        <FormItem label="节点选择" prop="nodeId" v-if="systemNode">
          <SelectV2
            v-model="form.nodeId"
            placeholder="请选择节点"
            clearable
            filterable
            style="width: 100%"
            :options="planCascader"
            :teleported="true"
            @change="handlePlanChange"
          />
        </FormItem>

        <!-- 节点名称 -->
        <FormItem label="节点名称" prop="nodeName">
          <Input
            v-model="form.nodeName"
            placeholder="请输入节点名称"
            clearable
            maxlength="100"
          />
        </FormItem>

        <!-- 计划时间 -->
        <FormItem label="计划时间" prop="plannedDate">
          <DatePicker
            v-model="form.plannedDate"
            type="date"
            placeholder="请选择计划时间"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </FormItem>

        <!-- 节点含税金额 -->
        <FormItem label="节点含税金额" prop="taxNodeAmount">
          <InputNumber
            v-model="form.taxNodeAmount"
            :min="0"
            :precision="6"
            style="width: 100%"
            placeholder="请输入节点含税金额"
          >
            <template #suffix>万</template>
          </InputNumber>
        </FormItem>

        <!-- 实际完成日期 -->
        <FormItem label="实际完成日期" prop="actualCompletionDate">
          <DatePicker
            v-model="form.actualCompletionDate"
            type="date"
            placeholder="请选择实际完成日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </FormItem>
        <CustomFormItem
          v-model="form.confirmUserId"
          showType="search"
          form-type="userSelectSearch"
          label="合同节点确认人"
          label-width="160px"
          inputFullWidth
          required
          userDialogTitle="合同节点确认人"
          prop="confirmUserId"
          :options="userStore.userList"
          :userNicknameMap="userStore.idNicknameMap"
          @update:model-value="handleConfirmUserChange"
        />
      </Form>
    </div>

    <template #footer>
      <Button @click="dialogVisible = false">取消</Button>
      <Button type="primary" @click="handleConfirm" :loading="loading">
        确定
      </Button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import {
  ContractNode,
  ContractNodeCreateRequest,
  createContractNodeApi,
} from '@bizOps/api/contract'
import { contractPlanListApi } from '@bizOps/api/model'
import { useUserStore } from '@common/store'
import { cloneDeep } from 'lodash-es'

import { computed, nextTick, reactive, ref, watch } from 'vue'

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
} from '@monorepo/ui'

interface Props {
  modelValue: boolean
  nodeData?: ContractNode
  mode?: 'create' | 'edit'
  contractId?: string
  systemNode?: boolean
  projectId?: string
  currentSubjectId?: string
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'success'): void
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'create',
  systemNode: false,
})

const emit = defineEmits<Emits>()
const userStore = useUserStore()

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const getTitle = computed(() => {
  return props.mode === 'create' ? '新增合同节点' : '编辑合同节点'
})

const ruleFormRef = ref<FormInstance>()

// 表单数据
const baseForm = {
  nodeId: '',
  nodeName: '',
  plannedDate: '',
  taxNodeAmount: 0,
  actualCompletionDate: '',
  confirmUserId: '',
}

const form = ref<any>(cloneDeep(baseForm))

// 计划级联数据
const planCascader = ref<any[]>([])

// 表单验证规则
const rules = reactive<FormRules>({
  nodeId: [
    {
      required: true,
      message: '请选择节点',
      trigger: ['blur', 'change'],
    },
  ],
  nodeName: [
    {
      required: true,
      message: '请输入节点名称',
      trigger: ['blur', 'change'],
    },
  ],
  plannedDate: [
    {
      required: true,
      message: '请选择计划日期',
      trigger: ['blur', 'change'],
    },
  ],
  taxNodeAmount: [
    {
      required: true,
      message: '请输入节点含税金额',
      trigger: ['blur', 'change'],
    },
    {
      validator: (rule: any, value: any, callback: any) => {
        if (value <= 0.000001) {
          callback(new Error('节点含税金额必须大于0'))
        } else {
          callback()
        }
      },
      trigger: ['blur', 'change'],
    },
  ],
  confirmUserId: [
    {
      required: true,
      message: '请选择合同节点确认人',
      trigger: ['blur', 'change'],
    },
  ],
})

const handleConfirmUserChange = () => {
  setTimeout(() => {
    nextTick(() => {
      ruleFormRef.value?.validateField('confirmUserId')
    })
  }, 50)
}

// 处理计划选择变化
const handlePlanChange = (event: any) => {
  if (event) {
    const node: any = planCascader.value.find(
      (item: any) => item.value === event
    )
    if (node) {
      form.value.nodeName = node.planContent
      form.value.plannedDate = node.endDate
      nextTick(() => {
        ruleFormRef.value?.validateField('nodeId')
      })
    }
  }
}

// 获取计划列表
const loadPlanCascader = async () => {
  if (!props.projectId || !props.systemNode) {
    planCascader.value = []
    return
  }

  const modelIds = [props.projectId] as string[]
  const { status, info } = await contractPlanListApi('CONTRACT', modelIds)
  if (status && info) {
    const children = info[props.projectId]
    if (children && children.length > 0) {
      planCascader.value = children.map((e: any) => ({
        label: e.planContent,
        value: e.id,
        ...e,
      }))
    } else {
      planCascader.value = []
    }
  } else {
    planCascader.value = []
  }
}

// 监听弹窗打开，初始化表单数据
watch(
  () => props.modelValue,
  async (newValue) => {
    if (newValue) {
      // 加载计划级联数据
      await loadPlanCascader()

      if (props.mode === 'edit' && props.nodeData) {
        form.value = cloneDeep(props.nodeData)
      } else {
        form.value = cloneDeep(baseForm)
        if (props.contractId) {
          form.value.contractId = props.contractId
        }
      }

      setTimeout(() => {
        nextTick(() => {
          ruleFormRef.value?.clearValidate()
        })
      }, 100)
    }
  },
  { immediate: true }
)

const loading = ref(false)

// 确认操作
const handleConfirm = async () => {
  if (!ruleFormRef.value) return

  try {
    const valid = await ruleFormRef.value.validate()
    if (!valid) return

    loading.value = true
    if (!props.systemNode) {
      delete form.value.nodeId
    }
    if (props.mode === 'create') {
      if (!props.contractId) {
        ElMessage.error('合同ID不能为空')
        loading.value = false
        return
      }

      const createData: ContractNodeCreateRequest = {
        ...form.value,
        contractId: props.contractId,
        contractSubjectId: props.currentSubjectId,
      }

      const { status } = await createContractNodeApi(createData)
      if (status) {
        ElMessage.success('新增节点成功')
        dialogVisible.value = false
        emit('success')
      }
    } else {
      if (!form.value.id) {
        ElMessage.error('节点ID不能为空')
        loading.value = false
        return
      }

      const query: any = {
        ...form.value,
        contractSubjectId: props.currentSubjectId,
      }

      const { status } = await createContractNodeApi(query)
      if (status) {
        ElMessage.success('编辑节点成功')
        dialogVisible.value = false
        emit('success')
      }
    }
  } catch (error) {
    console.error('操作失败:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.dialog-body {
  padding: 20px 0;
}
</style>
