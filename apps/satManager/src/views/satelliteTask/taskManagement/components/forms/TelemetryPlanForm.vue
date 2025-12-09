<template>
  <Form
    ref="formRef"
    :model="formData"
    :rules="rules"
    label-width="120px"
    :disabled="showType === 'detail'"
  >
    <FormItemTitle title="任务信息" :defaultMarginTop="false" />
    <div class="flex flex-wrap justify-between pl-[8px]">
      <div :class="fromClass">
        <CustomFormItem
          label="卫星型号"
          prop="satelliteId"
          v-model="formData.satelliteId"
          form-type="select"
          showType="dialog"
          :disabled="true"
          :options="satelliteList"
          :inputFullWidth="true"
          :showSelectBorder="true"
          label-position="top"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          label="圈次代号"
          showType="dialog"
          prop="code"
          v-model="formData.code"
          :showSelectBorder="true"
          :inputFullWidth="true"
          form-type="input"
          label-position="top"
          :disabled="showType === 'edit'"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          label="数据上注圈次"
          prop="uploadFlag"
          v-model="formData.uploadFlag"
          form-type="switch"
          :inputFullWidth="true"
          label-position="top"
          showType="dialog"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="formData.receiveStationId"
          label="遥测接收地面站"
          prop="receiveStationId"
          showType="dialog"
          filterable
          form-type="cascader"
          :props="{ label: 'name', value: 'id', children: 'stationList' }"
          :options="taskManageStore.stationList"
          :showSelectBorder="true"
          :inputFullWidth="true"
          label-position="top"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          label="指令发送地面站"
          prop="sendStationId"
          filterable
          :selectProps="{ label: 'name', value: 'id' }"
          v-model="formData.sendStationId"
          form-type="cascader"
          :props="{ label: 'name', value: 'id', children: 'stationList' }"
          showType="dialog"
          :options="taskManageStore.stationList"
          :showSelectBorder="true"
          :inputFullWidth="true"
          label-position="top"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          label="预计开始时间"
          prop="scheduledStartTime"
          v-model="formData.scheduledStartTime"
          form-type="datePicker"
          type="datetime"
          :showSelectBorder="true"
          showType="dialog"
          :inputFullWidth="true"
          label-position="top"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          label="预计结束时间"
          prop="scheduledEndTime"
          v-model="formData.scheduledEndTime"
          form-type="datePicker"
          type="datetime"
          :showSelectBorder="true"
          :inputFullWidth="true"
          label-position="top"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
          showType="dialog"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          label="时长(min)"
          prop="scheduledDuration"
          v-model="formData.scheduledDuration"
          form-type="input"
          :inputFullWidth="true"
          label-position="top"
          showType="dialog"
          disabled
        />
      </div>

      <div :class="fromClass" v-if="showType === 'edit'">
        <CustomFormItem
          label="实际开始时间"
          prop="actualStartTime"
          v-model="formData.actualStartTime"
          form-type="datePicker"
          type="datetime"
          :showSelectBorder="true"
          :inputFullWidth="true"
          label-position="top"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
          showType="dialog"
        />
      </div>

      <div :class="fromClass" v-if="showType === 'edit'">
        <CustomFormItem
          label="实际结束时间"
          prop="actualEndTime"
          v-model="formData.actualEndTime"
          form-type="datePicker"
          type="datetime"
          :showSelectBorder="true"
          :inputFullWidth="true"
          label-position="top"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
          showType="dialog"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          label="最低仰角(°)"
          prop="minElevation"
          v-model="formData.minElevation"
          form-type="input"
          :inputFullWidth="true"
          label-position="top"
          showType="dialog"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="formData.maxElevation"
          label="最高仰角(°)"
          prop="maxElevation"
          showType="dialog"
          form-type="input"
          :inputFullWidth="true"
          label-position="top"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          label="值班人员"
          prop="caretakerUserId"
          v-model="formData.caretakerUserId"
          form-type="userSelectSearch"
          :options="taskManageStore.caretakerList"
          :userNicknameMap="userStore.idNicknameMap"
          :showSelectBorder="true"
          :inputFullWidth="true"
          label-position="top"
          showType="dialog"
        />
      </div>
    </div>
  </Form>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { useUserStore } from '@common/store'
import { useTaskManageStore } from '@satManager/store'

import { computed, reactive, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  CustomFormItem,
  DatePicker,
  Dialog,
  Form,
  FormItem,
  FormItemTitle,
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
const taskManageStore = useTaskManageStore()
const emit = defineEmits(['success', 'cancel'])
const userStore = useUserStore()

const formRef = ref()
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

const fromClass = computed(() => {
  if (app.isMobile) {
    return 'w-full'
  }

  return 'w-[calc(50%-12px)] mb-[24px]'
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
  },
  { immediate: true }
)

const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    let res
    if (props.showType === 'add') {
      const submitData = {
        satelliteId: formData.satelliteId,
        telemetryPlanDtoList: [
          {
            ...formData,
            sendStationId:
              formData.sendStationId[formData.sendStationId.length - 1],
            receiveStationId:
              formData.receiveStationId[formData.receiveStationId.length - 1],
          },
        ],
      }

      submitData.telemetryPlanDtoList = submitData.telemetryPlanDtoList.map(
        (item: any) => {
          delete item.id
          return item
        }
      )

      res = await telemetryPlanApi.telemetryPlanControllerSaveBatch(submitData)
    } else {
      const submitData: any = {
        telemetryPlan: {
          ...formData,
          taskType: 1,
          sendStationId: Array.isArray(formData.sendStationId)
            ? formData.sendStationId[formData.sendStationId.length - 1]
            : formData.sendStationId,
          receiveStationId: Array.isArray(formData.receiveStationId)
            ? formData.receiveStationId[formData.receiveStationId.length - 1]
            : formData.receiveStationId,
        },
      }
      res = await telemetryPlanApi.telemetryPlanControllerUpdate({
        ...formData,
      })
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

defineExpose({
  handleSubmit,
  handleCancel,
})
</script>
