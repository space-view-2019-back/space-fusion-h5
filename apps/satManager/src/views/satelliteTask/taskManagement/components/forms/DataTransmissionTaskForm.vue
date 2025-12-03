<template>
  <el-form
    ref="formRef"
    :model="formData"
    :rules="rules"
    label-width="140px"
    :disabled="showType === 'detail'"
  >
    <el-form-item label="卫星型号" prop="satelliteId">
      <Select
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
      </Select>
    </el-form-item>

    <el-form-item label="地面站" prop="stationId">
      <Select
        v-model="formData.stationId"
        placeholder="请选择地面站"
        style="width: 100%"
      >
        <SelectOption
          v-for="item in stationList"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </Select>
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

    <el-form-item label="最低仰角(°)" prop="minElevation">
      <el-input v-model="formData.minElevation" placeholder="请输入最低仰角" />
    </el-form-item>

    <el-form-item label="最高仰角(°)" prop="maxElevation">
      <el-input v-model="formData.maxElevation" placeholder="请输入最高仰角" />
    </el-form-item>

    <el-form-item label="任务描述" prop="description">
      <el-input
        v-model="formData.description"
        type="textarea"
        :rows="3"
        placeholder="请输入任务描述"
      />
    </el-form-item>

    <el-form-item label="数传码速率(Mbps)" prop="codeRate">
      <Select
        v-model="formData.codeRate"
        filterable
        allow-create
        default-first-option
        placeholder="请输入数值"
        style="width: 100%"
      >
        <SelectOption
          v-for="item in codeRateOptions"
          :key="item.id"
          :label="item.label"
          :value="item.id"
        />
      </Select>
    </el-form-item>

    <el-form-item label="指定测控圈次" prop="isNeedTelemetryPlan">
      <el-switch v-model="formData.isNeedTelemetryPlan" />
    </el-form-item>

    <el-form-item
      v-if="formData.isNeedTelemetryPlan"
      label="测控圈次"
      prop="telemetryPlanId"
    >
      <Select
        v-model="formData.telemetryPlanId"
        placeholder="请选择测控圈次"
        style="width: 100%"
      >
        <SelectOption
          v-for="item in telemetryPlanList"
          :key="item.id"
          :label="item.code"
          :value="item.id"
        />
      </Select>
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
      <Select
        v-model="formData.instructionTemplateId"
        placeholder="请选择任务模板"
        style="width: 100%"
      >
        <SelectOption
          v-for="item in instructionTemplateList"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </Select>
    </el-form-item>

    <el-form-item v-if="showType !== 'detail'">
      <div class="flex w-full justify-end">
        <el-button @click="handleCancel" size="small">取消</el-button>
        <el-button type="primary" @click="handleSubmit" size="small">
          提交
        </el-button>
      </div>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  Dialog,
  Form,
  FormItem,
  Input,
  Select,
  SelectOption,
  Switch,
} from '@monorepo/ui'

import { dataTransmissionTaskApi } from '@/utils/generatedRequest'

const props = defineProps<{
  data: any
  showType: 'add' | 'edit' | 'detail'
  satelliteList: any[]
}>()

const emit = defineEmits(['success', 'cancel'])

const formRef = ref()
const stationList = ref<any[]>([])
const telemetryPlanList = ref<any[]>([])
const instructionTemplateList = ref<any[]>([])
const codeRateOptions = ref<any[]>([])
const formData = reactive({
  id: '',
  satelliteId: '',
  stationId: '',
  scheduledStartTime: '',
  scheduledEndTime: '',
  actualStartTime: '',
  actualEndTime: '',
  minElevation: '',
  maxElevation: '',
  description: '',
  codeRate: '',
  isNeedTelemetryPlan: false,
  telemetryPlanId: '',
  isNeedInstruction: false,
  instructionTemplateId: '',
})

const rules = {
  satelliteId: [
    { required: true, message: '请选择卫星型号', trigger: 'change' },
  ],
  stationId: [{ required: true, message: '请选择地面站', trigger: 'change' }],
  scheduledStartTime: [
    { required: true, message: '请选择预计开始时间', trigger: 'change' },
  ],
  scheduledEndTime: [
    { required: true, message: '请选择预计结束时间', trigger: 'change' },
  ],
  minElevation: [
    { required: true, message: '请输入最低仰角', trigger: 'blur' },
  ],
  maxElevation: [
    { required: true, message: '请输入最高仰角', trigger: 'blur' },
  ],
  description: [{ required: true, message: '请输入任务描述', trigger: 'blur' }],
  codeRate: [
    { required: true, message: '请输入数传码速率', trigger: 'change' },
  ],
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
      res =
        await dataTransmissionTaskApi.dataTransmissionTaskControllerSaveBatch({
          dataTransmissionTasks: [formData],
        })
    } else {
      res = await dataTransmissionTaskApi.dataTransmissionTaskControllerUpdate({
        dataTransmissionTask: formData,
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

const getCaretakerOptions = async () => {}

onMounted(() => {
  // 获取卫星运管人员
  getCaretakerOptions()
})
</script>
