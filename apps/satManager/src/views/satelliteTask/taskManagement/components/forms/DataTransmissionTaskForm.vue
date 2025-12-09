<template>
  <Form
    ref="formRef"
    :model="formData"
    :rules="rules"
    label-width="120px"
    :disabled="showType === 'detail'"
  >
    <FormItemTitle title="任务信息" :defaultMarginTop="false" />
    <div class="flex flex-wrap justify-between pl-[8px]" v-auto-animate>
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
          label="地面站"
          prop="stationId"
          v-model="formData.stationId"
          form-type="select"
          showType="dialog"
          :selectProps="{ label: 'name', value: 'id' }"
          :options="taskManageStore.stationList"
          :inputFullWidth="true"
          :showSelectBorder="true"
          label-position="top"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          label="预计开始时间"
          prop="scheduledStartTime"
          v-model="formData.scheduledStartTime"
          form-type="datePicker"
          :showSelectBorder="true"
          showType="dialog"
          :inputFullWidth="true"
          label-position="top"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="datetime"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          label="预计结束时间"
          prop="scheduledEndTime"
          v-model="formData.scheduledEndTime"
          form-type="datePicker"
          :showSelectBorder="true"
          :inputFullWidth="true"
          label-position="top"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
          showType="dialog"
          type="datetime"
        />
      </div>

      <div :class="fromClass" v-if="showType === 'edit'">
        <CustomFormItem
          label="实际开始时间"
          prop="actualStartTime"
          v-model="formData.actualStartTime"
          form-type="datePicker"
          :showSelectBorder="true"
          :inputFullWidth="true"
          label-position="top"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
          showType="dialog"
          type="datetime"
        />
      </div>

      <div :class="fromClass" v-if="showType === 'edit'">
        <CustomFormItem
          label="实际结束时间"
          prop="actualEndTime"
          v-model="formData.actualEndTime"
          form-type="datePicker"
          :showSelectBorder="true"
          :inputFullWidth="true"
          label-position="top"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
          showType="dialog"
          type="datetime"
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
          label="任务描述"
          prop="description"
          v-model="formData.description"
          form-type="input"
          :inputFullWidth="true"
          label-position="top"
          showType="dialog"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          label="数传码速率(Mbps)"
          prop="codeRate"
          v-model="formData.codeRate"
          form-type="select"
          showType="dialog"
          filterable
          allow-create
          default-first-option
          :selectProps="{ label: 'label', value: 'id' }"
          :options="codeRateOptions"
          :inputFullWidth="true"
          :showSelectBorder="true"
          label-position="top"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          label="指定测控圈次"
          prop="isNeedTelemetryPlan"
          v-model="formData.isNeedTelemetryPlan"
          form-type=""
          :inputFullWidth="true"
          label-position="top"
          showType="dialog"
        >
          <div class="flex items-center justify-end">
            <Button
              type="primary"
              size="small"
              text
              @click="handleAddTelemetryPlan"
            >
              {{ selectedPlan ? selectedPlan.code : '添加测控圈次' }}
            </Button>
          </div>
        </CustomFormItem>
      </div>

      <div :class="fromClass" v-if="selectedPlan">
        <CustomFormItem
          label="指令模板"
          prop="instructionTemplateId"
          v-model="formData.instructionTemplateId"
          form-type="select"
          showType="dialog"
          :selectProps="{ label: 'name', value: 'id' }"
          :options="instructionTemplateList"
          :inputFullWidth="true"
          :showSelectBorder="true"
          label-position="top"
          @change="handleInstructionTemplateChange"
        />
      </div>

      <div v-if="formData.instructionTemplateId" class="w-full">
        <TemplateDisplay
          ref="templateDisplayRef"
          :template-detail="selectedPlan.templateDetail"
        />
      </div>
    </div>

    <PlanSelectDialog
      v-model="isInstructionAddDialogVisible"
      :satellite-id="formData.satelliteId"
      @plan-selected="handlePlanSelected"
    />
  </Form>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { useTaskManageStore } from '@satManager/store'
import { useInstructionGeneratorStore } from '@satManager/store/modules/instructionGenerator'
import PlanSelectDialog from '@satManager/views/satelliteRemoteControl/instructionGenerator/components/PlanSelectDialog.vue'
import TemplateDisplay from '@satManager/views/satelliteRemoteControl/instructionGenerator/components/TemplateDisplay.vue'

import { computed, onMounted, reactive, ref, watch } from 'vue'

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

import { DataTransmissionTaskEditVO } from '@/api/generated/sat-basic/models/data-transmission-task-edit-vo'
import {
  dataTransmissionTaskApi,
  instructionTemplateApi,
} from '@/utils/generatedRequest'

const props = defineProps<{
  data: any
  showType: 'add' | 'edit' | 'detail'
  satelliteList: any[]
}>()

const emit = defineEmits(['success', 'cancel'])

const app = useAppStore()
const taskManageStore = useTaskManageStore()

const formRef = ref()
const stationList = ref<any[]>([])
const telemetryPlanList = ref<any[]>([])
const instructionTemplateList = ref<any[]>([])
const codeRateOptions = ref<any[]>([])
const templateDisplayRef = ref()
const isInstructionAddDialogVisible = ref(false)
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

const fromClass = computed(() => {
  if (app.isMobile) {
    return 'w-full'
  }

  return 'w-[calc(50%-12px)] mb-[24px]'
})

watch(
  [() => app.satellite],
  (newVal) => {
    if (app.satellite) {
      codeRateOptions.value =
        app.satellite.codeRateConfig && JSON.parse(app.satellite.codeRateConfig)
    }
  },
  { immediate: true }
)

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

const instructionGeneratorStore = useInstructionGeneratorStore()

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

const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    let res
    if (props.showType === 'add') {
      delete (formData as any).id

      const submitData: DataTransmissionTaskEditVO = {
        dataTransmissionTask: {
          ...formData,
          minElevation: Number(formData.minElevation),
          maxElevation: Number(formData.maxElevation),
          codeRate: Number(formData.codeRate),
        },
      }

      if (instructionGeneratorStore.templateDetail) {
        const isGenerate = await templateDisplayRef.value?.generate(false)
        if (!isGenerate) {
          return
        }

        submitData.instructionTemplate =
          instructionGeneratorStore.templateDetail

        submitData.templateOptions = templateDisplayRef.value?.userOptions

        submitData.isNeedInstruction = true
      }

      res =
        await dataTransmissionTaskApi.dataTransmissionTaskControllerSaveBatch([
          submitData,
        ])
    } else {
      res = await dataTransmissionTaskApi.dataTransmissionTaskControllerUpdate({
        dataTransmissionTask: {
          ...formData,
          minElevation: Number(formData.minElevation),
          maxElevation: Number(formData.maxElevation),
          codeRate: Number(formData.codeRate),
        },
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

const handleAddTelemetryPlan = () => {
  isInstructionAddDialogVisible.value = true
}

// 指定测控圈次
const selectedPlan = ref<any>(null)
const handlePlanSelected = (plan: any) => {
  selectedPlan.value = plan
}

// 获取指令模板
const getInstructionTemplate = async () => {
  const { data } =
    await instructionTemplateApi.instructionTemplateControllerGetInstructionTemplateDetails(
      {
        satelliteId: formData.satelliteId,
      }
    )

  console.log(data, 'data')

  if (data.status) {
    instructionTemplateList.value = (data.info as any[]) || []
  }
}

const handleInstructionTemplateChange = (template: any) => {
  const templateDetail = instructionTemplateList.value.find(
    (item: any) => item.id === template
  )
  instructionGeneratorStore.setTemplateDetail(templateDetail)
}

onMounted(() => {
  // 获取指令模板
  getInstructionTemplate()
})

defineExpose({
  handleSubmit,
})
</script>
