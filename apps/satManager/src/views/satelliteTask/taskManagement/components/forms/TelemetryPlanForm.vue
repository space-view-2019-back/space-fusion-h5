<template>
  <Form
    ref="formRef"
    :model="formData"
    :rules="rules"
    label-width="120px"
    :disabled="showType === 'detail'"
  >
    <FormItem label="卫星型号" prop="satelliteId">
      <Select
        v-model="formData.satelliteId"
        placeholder="请选择卫星型号"
        style="width: 100%"
        :disabled="true"
      >
        <SelectOption
          v-for="item in satelliteList"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </Select>
    </FormItem>

    <FormItem label="圈次代号" prop="code" v-if="showType === 'edit'">
      <el-input
        v-model="formData.code"
        placeholder="请输入圈次代号"
        :disabled="showType === 'edit'"
      />
    </FormItem>

    <FormItem label="数据上注圈次" prop="uploadFlag">
      <el-switch v-model="formData.uploadFlag" />
    </FormItem>

    <FormItem label="遥测接收地面站" prop="receiveStationId">
      <el-select
        v-model="formData.receiveStationId"
        placeholder="请选择遥测接收地面站"
        style="width: 100%"
      >
        <el-option
          v-for="item in stationList"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </el-select>
    </FormItem>

    <FormItem label="指令发送地面站" prop="sendStationId">
      <el-select
        v-model="formData.sendStationId"
        placeholder="请选择指令发送地面站"
        style="width: 100%"
      >
        <el-option
          v-for="item in stationList"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </el-select>
    </FormItem>

    <FormItem label="预计开始时间" prop="scheduledStartTime">
      <DatePicker
        v-model="formData.scheduledStartTime"
        type="datetime"
        placeholder="选择开始时间"
        style="width: 100%"
        format="YYYY-MM-DD HH:mm:ss"
        value-format="YYYY-MM-DD HH:mm:ss"
      />
    </FormItem>

    <FormItem label="预计结束时间" prop="scheduledEndTime">
      <DatePicker
        v-model="formData.scheduledEndTime"
        type="datetime"
        placeholder="选择结束时间"
        style="width: 100%"
        format="YYYY-MM-DD HH:mm:ss"
        value-format="YYYY-MM-DD HH:mm:ss"
      />
    </FormItem>

    <FormItem label="时长(min)" prop="scheduledDuration">
      <el-input v-model="formData.scheduledDuration" disabled />
    </FormItem>

    <FormItem
      v-if="showType === 'edit'"
      label="实际开始时间"
      prop="actualStartTime"
    >
      <DatePicker
        v-model="formData.actualStartTime"
        type="datetime"
        placeholder="选择开始时间"
        style="width: 100%"
        format="YYYY-MM-DD HH:mm:ss"
        value-format="YYYY-MM-DD HH:mm:ss"
      />
    </FormItem>

    <FormItem
      v-if="showType === 'edit'"
      label="实际结束时间"
      prop="actualEndTime"
    >
      <DatePicker
        v-model="formData.actualEndTime"
        type="datetime"
        placeholder="选择结束时间"
        style="width: 100%"
        format="YYYY-MM-DD HH:mm:ss"
        value-format="YYYY-MM-DD HH:mm:ss"
      />
    </FormItem>

    <FormItem label="最低仰角(°)" prop="minElevation">
      <el-input v-model="formData.minElevation" placeholder="请输入最低仰角" />
    </FormItem>

    <FormItem label="最高仰角(°)" prop="maxElevation">
      <el-input v-model="formData.maxElevation" placeholder="请输入最高仰角" />
    </FormItem>

    <FormItem label="值班人员" prop="caretakerUserId">
      <el-select
        v-model="formData.caretakerUserId"
        placeholder="请选择值班人员"
        style="width: 100%"
      >
        <el-option
          v-for="item in caretakerList"
          :key="item.id"
          :label="item.nickname"
          :value="item.id"
        />
      </el-select>
    </FormItem>

    <FormItem v-if="showType !== 'detail'">
      <div class="flex w-full justify-end">
        <el-button @click="handleCancel" size="small">取消</el-button>
        <el-button type="primary" @click="handleSubmit" size="small">
          提交
        </el-button>
      </div>
    </FormItem>
  </Form>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'

import { computed, reactive, ref, watch } from 'vue'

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

import { telemetryPlanApi } from '@/utils/generatedRequest'

const props = defineProps<{
  data: any
  showType: 'add' | 'edit' | 'detail'
}>()

const app = useAppStore()

const emit = defineEmits(['success', 'cancel'])

const formRef = ref()
const stationList = ref<any[]>([])
const caretakerList = ref<any[]>([])
const formData = reactive({
  id: '',
  code: '',
  satelliteId: '',
  receiveStationId: '',
  sendStationId: '',
  scheduledStartTime: '',
  scheduledEndTime: '',
  scheduledDuration: '',
  actualStartTime: '',
  actualEndTime: '',
  minElevation: '',
  maxElevation: '',
  caretakerUserId: '',
  uploadFlag: false,
})

const rules = {
  code: [{ required: true, message: '请输入圈次代号', trigger: 'blur' }],
  satelliteId: [
    { required: true, message: '请选择卫星型号', trigger: 'change' },
  ],
  receiveStationId: [
    { required: true, message: '请选择遥测接收地面站', trigger: 'change' },
  ],
  sendStationId: [
    { required: true, message: '请选择指令发送地面站', trigger: 'change' },
  ],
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
  caretakerUserId: [
    { required: true, message: '请选择值班人员', trigger: 'change' },
  ],
}

// 监听props.data变化，初始化表单数据
watch(
  () => props.data,
  (newVal) => {
    if (newVal) {
      Object.keys(formData).forEach((key) => {
        if (newVal[key as keyof typeof newVal] !== undefined) {
          ;(formData as any)[key] = newVal[key as keyof typeof newVal]
        }
      })
    }
  },
  { immediate: true, deep: true }
)

// 监听开始时间和结束时间变化，计算时长
watch(
  [() => formData.scheduledStartTime, () => formData.scheduledEndTime],
  () => {
    if (formData.scheduledStartTime && formData.scheduledEndTime) {
      const timeEnd = new Date(formData.scheduledEndTime).getTime()
      const timeStart = new Date(formData.scheduledStartTime).getTime()
      formData.scheduledDuration = ((timeEnd - timeStart) / 60000).toFixed(2)
    } else {
      formData.scheduledDuration = ''
    }
  }
)

const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    let res
    if (props.showType === 'add') {
      const submitData: any = {
        telemetryPlans: [
          {
            ...formData,
            taskType: 1,
          },
        ],
      }
      res = await telemetryPlanApi.telemetryPlanControllerSaveBatch(submitData)
    } else {
      const submitData: any = {
        telemetryPlan: {
          ...formData,
          taskType: 1,
        },
      }
      res = await telemetryPlanApi.telemetryPlanControllerUpdate(submitData)
    }

    if (res?.data?.status) {
      ElMessage.success(props.showType === 'add' ? '创建成功' : '更新成功')
      emit('success')
    } else {
      ElMessage.error(res?.data?.msg || '操作失败')
    }
  } catch (error) {
    console.error('表单验证失败', error)
  }
}

const satelliteList = computed(() => {
  const result = Object.values(app.satelliteGroup)
    .map((group: any) => {
      return group.map((item: any) => {
        return {
          value: item.id,
          label: item.cnName,
        }
      })
    })
    .flat()
  return result
})

const handleCancel = () => {
  emit('cancel')
}
</script>
