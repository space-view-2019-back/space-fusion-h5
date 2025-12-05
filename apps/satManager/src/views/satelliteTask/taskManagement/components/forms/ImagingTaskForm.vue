<template>
  <el-form
    ref="formRef"
    :model="formData"
    :rules="rules"
    label-width="120px"
    :disabled="showType === 'detail'"
  >
    <el-form-item label="卫星型号" prop="satelliteId">
      <el-select
        v-model="formData.satelliteId"
        placeholder="请选择卫星型号"
        style="width: 100%"
        disabled
      >
        <SelectOption
          v-for="item in satelliteList"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </el-form-item>

    <el-form-item label="任务类型" prop="type">
      <el-select
        v-model="formData.type"
        multiple
        placeholder="请选择任务类型"
        style="width: 100%"
      >
        <el-option
          v-for="item in taskTypeOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </el-form-item>

    <el-form-item label="预计开始时间" prop="scheduledStartTime">
      <el-date-picker
        v-model="formData.scheduledStartTime"
        type="datetime"
        placeholder="选择日期时间"
        style="width: 100%"
        format="YYYY-MM-DD HH:mm:ss"
        value-format="YYYY-MM-DD HH:mm:ss"
      />
    </el-form-item>

    <el-form-item label="预计结束时间" prop="scheduledEndTime">
      <el-date-picker
        v-model="formData.scheduledEndTime"
        type="datetime"
        placeholder="选择日期时间"
        style="width: 100%"
        format="YYYY-MM-DD HH:mm:ss"
        value-format="YYYY-MM-DD HH:mm:ss"
      />
    </el-form-item>

    <el-form-item label="侧摆角" prop="rollAngle">
      <el-input v-model="formData.rollAngle" placeholder="请输入侧摆角" />
    </el-form-item>

    <el-form-item label="俯仰" prop="pitchAngle">
      <el-input v-model="formData.pitchAngle" placeholder="请输入俯仰" />
    </el-form-item>

    <el-form-item label="偏航" prop="headingAngle">
      <el-input v-model="formData.headingAngle" placeholder="请输入偏航" />
    </el-form-item>

    <el-form-item
      v-if="showType === 'edit'"
      label="实际开始时间"
      prop="actualStartTime"
    >
      <el-date-picker
        v-model="formData.actualStartTime"
        type="datetime"
        placeholder="选择日期时间"
        style="width: 100%"
        format="YYYY-MM-DD HH:mm:ss"
        value-format="YYYY-MM-DD HH:mm:ss"
      />
    </el-form-item>

    <el-form-item
      v-if="showType === 'edit'"
      label="实际结束时间"
      prop="actualEndTime"
    >
      <el-date-picker
        v-model="formData.actualEndTime"
        type="datetime"
        placeholder="选择日期时间"
        style="width: 100%"
        format="YYYY-MM-DD HH:mm:ss"
        value-format="YYYY-MM-DD HH:mm:ss"
      />
    </el-form-item>

    <el-form-item label="任务描述" prop="description">
      <el-input
        v-model="formData.description"
        type="textarea"
        :rows="3"
        placeholder="请输入任务描述"
      />
    </el-form-item>

    <el-form-item label="指定测控圈次" prop="isNeedTelemetryPlan">
      <el-switch v-model="formData.isNeedTelemetryPlan" />
    </el-form-item>

    <el-form-item
      v-if="formData.isNeedTelemetryPlan"
      label="测控圈次"
      prop="telemetryPlanId"
    >
      <el-select
        v-model="formData.telemetryPlanId"
        placeholder="请选择测控圈次"
        style="width: 100%"
      >
        <el-option
          v-for="item in telemetryPlanList"
          :key="item.id"
          :label="item.code"
          :value="item.id"
        />
      </el-select>
    </el-form-item>

    <el-form-item
      v-if="formData.isNeedTelemetryPlan"
      label="指定指令模板"
      prop="isNeedInstruction"
    >
      <el-switch v-model="formData.isNeedInstruction" />
    </el-form-item>

    <el-form-item
      v-if="formData.isNeedInstruction"
      label="指令模板"
      prop="instructionTemplateId"
    >
      <el-select
        v-model="formData.instructionTemplateId"
        placeholder="请选择指令模板"
        style="width: 100%"
      >
        <el-option
          v-for="item in instructionTemplateList"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </el-select>
    </el-form-item>

    <el-form-item v-if="showType !== 'detail'">
      <el-button type="primary" @click="handleSubmit">提交</el-button>
      <el-button @click="handleCancel">取消</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  DatePicker,
  Dialog,
  Form,
  FormItem,
  Input,
  Select,
  SelectOption,
  Switch,
} from '@monorepo/ui'

import { imagingTaskApi } from '@/utils/generatedRequest'

const props = defineProps<{
  data: any
  showType: 'add' | 'edit' | 'detail'
  satelliteList: any[]
}>()

const emit = defineEmits(['success', 'cancel'])

const formRef = ref()
const telemetryPlanList = ref<any[]>([])
const instructionTemplateList = ref<any[]>([])
const taskTypeOptions = ref([
  {
    value: '1',
    label: '周期性任务 ',
  },
  {
    value: '2',
    label: '一次性任务 ',
  },
  {
    value: '3',
    label: '应急任务 ',
  },
])
const formData = reactive({
  id: '',
  satelliteId: '',
  type: [],
  scheduledStartTime: '',
  scheduledEndTime: '',
  rollAngle: '',
  pitchAngle: '',
  headingAngle: '',
  actualStartTime: '',
  actualEndTime: '',
  description: '',
  isNeedTelemetryPlan: false,
  telemetryPlanId: '',
  isNeedInstruction: false,
  instructionTemplateId: '',
})

const rules = {
  satelliteId: [
    { required: true, message: '请选择卫星型号', trigger: 'change' },
  ],
  type: [{ required: true, message: '请选择任务类型', trigger: 'change' }],
  scheduledStartTime: [
    { required: true, message: '请选择预计开始时间', trigger: 'change' },
  ],
  scheduledEndTime: [
    { required: true, message: '请选择预计结束时间', trigger: 'change' },
  ],
  rollAngle: [{ required: true, message: '请输入侧摆角', trigger: 'blur' }],
  pitchAngle: [{ required: true, message: '请输入俯仰', trigger: 'blur' }],
  headingAngle: [{ required: true, message: '请输入偏航', trigger: 'blur' }],
  description: [{ required: true, message: '请输入任务描述', trigger: 'blur' }],
}

// 监听props.data变化，初始化表单数据
watch(
  () => props.data,
  (newVal) => {
    if (newVal) {
      Object.keys(formData).forEach((key) => {
        if (newVal[key] !== undefined) {
          formData[key] = newVal[key]
        }
      })
    }
  },
  { immediate: true, deep: true }
)

const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    let res
    if (props.showType === 'add') {
      res = await imagingTaskApi.imagingTaskControllerSaveBatch({
        imagingTasks: [formData],
      })
    } else {
      res = await imagingTaskApi.imagingTaskControllerUpdate({
        imagingTask: formData,
      })
    }

    if (res?.data?.status) {
      ElMessage.success(props.showType === 'add' ? '创建成功' : '更新成功')
      emit('success')
    } else {
      ElMessage.error(res?.data?.message || '操作失败')
    }
  } catch (error) {
    console.error('表单验证失败', error)
  }
}

const handleCancel = () => {
  emit('cancel')
}
</script>
