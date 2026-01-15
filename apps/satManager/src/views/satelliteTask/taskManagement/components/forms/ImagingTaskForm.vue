<template>
  <Form
    ref="formRef"
    :model="formData"
    :rules="rules"
    label-width="120px"
    :disabled="showType === 'detail'"
  >
    <FormItemTitle title="任务管理" :defaultMarginTop="false" />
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
          label="任务类型"
          prop="type"
          v-model="formData.type"
          form-type="select"
          showType="dialog"
          :options="taskTypeOptions"
          :inputFullWidth="true"
          :showSelectBorder="true"
          label-position="top"
          multiple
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
          type="datetime"
          showType="dialog"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          label="侧摆角"
          prop="rollAngle"
          v-model="formData.rollAngle"
          form-type="input"
          :inputFullWidth="true"
          label-position="top"
          showType="dialog"
          placeholder="请输入侧摆角"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          label="俯仰"
          prop="pitchAngle"
          v-model="formData.pitchAngle"
          form-type="input"
          :inputFullWidth="true"
          label-position="top"
          showType="dialog"
          placeholder="请输入俯仰"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          label="偏航"
          prop="headingAngle"
          v-model="formData.headingAngle"
          form-type="input"
          :inputFullWidth="true"
          label-position="top"
          showType="dialog"
          placeholder="请输入偏航"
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
          type="datetime"
          showType="dialog"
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
          type="datetime"
          showType="dialog"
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
          placeholder="请输入任务描述"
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
          prop="templateId"
          v-model="formData.templateId"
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

      <div v-if="formData.templateId" class="w-full">
        <TemplateDisplay ref="templateDisplayRef" />
      </div>
    </div>
  </Form>

  <PlanSelectDialog
    ref="planSelectDialogRef"
    v-model="isInstructionAddDialogVisible"
    :satellite-id="formData.satelliteId"
    @plan-selected="handlePlanSelected"
  />
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import PlanSelectDialog from '@satManager/components/PlanSelectDialog.vue'
import { useInstructionGeneratorStore } from '@satManager/store/modules/instructionGenerator'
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

import { ImagingTaskEditVO } from '@/api/generated/sat-basic/models/imaging-task-edit-vo'
import {
  imagingTaskApi,
  instructionTemplateApi,
} from '@/utils/generatedRequest'

const props = defineProps<{
  data: any
  showType: 'add' | 'edit' | 'detail'
  satelliteList: any[]
}>()

const app = useAppStore()
const instructionGeneratorStore = useInstructionGeneratorStore()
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
const isInstructionAddDialogVisible = ref(false)
const selectedPlan = ref<any>(null)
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
  templateId: '',
})

const fromClass = computed(() => {
  if (app.isMobile) {
    return 'w-full'
  }

  return 'w-[calc(50%-12px)] mb-[24px]'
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
  description: [{ required: true, message: '请输入任务描述', trigger: 'blur' }],
}

const setTemplateDetail = async () => {
  if (!instructionTemplateList.value.length) {
    return setTimeout(() => {
      setTemplateDetail()
    }, 300)
  }

  const templateDetail = instructionTemplateList.value.find(
    (item) => item.id === formData.templateId
  )

  console.log(templateDetail, 'templateDetail------------')

  if (templateDetail) {
    instructionGeneratorStore.setTemplateDetail(templateDetail)
  }
}

const templateDisplayRef = ref()
const setUserOptions = (instructionConfig: any) => {
  if (!templateDisplayRef.value)
    return setTimeout(() => {
      setUserOptions(instructionConfig)
    }, 300)

  // @ts-ignore
  if (!instructionConfig) return
  templateDisplayRef.value.initUserOptions(
    // @ts-ignore
    JSON.parse(instructionConfig as string)
  )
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

      if (newVal.type) {
        formData.type = newVal.type.split(',')
      }

      if (newVal.telemetryPlanId) {
        selectedPlan.value = newVal.telemetryPlan
        setTemplateDetail()
        setUserOptions(newVal.templateConfig)
      }
    }
  },
  { immediate: true, deep: true }
)

const planSelectDialogRef = ref()

const handleSubmit = async (callback: () => void) => {
  if (!formRef.value) return

  try {
    formRef.value.validate(async (valid: boolean) => {
      if (valid) {
        const submitData: ImagingTaskEditVO = {
          imagingTask: {
            ...formData,
            rollAngle: Number(formData.rollAngle),
            pitchAngle: Number(formData.pitchAngle),
            headingAngle: Number(formData.headingAngle),
            type: Array.isArray(formData.type)
              ? (formData.type.join(',') as any)
              : (formData.type as any),
            telemetryPlanId: selectedPlan.value?.id,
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

        let res
        if (props.showType === 'add') {
          res = await imagingTaskApi.imagingTaskControllerSaveBatch({
            satelliteId: app.satellite?.id || '',
            imagingTaskList: [submitData],
          })
        } else {
          res = await imagingTaskApi.imagingTaskControllerUpdate({
            ...submitData,
            satelliteId: app.satellite?.id || '',
          })
        }

        if (res?.data?.status) {
          ElMessage.success(props.showType === 'add' ? '创建成功' : '更新成功')
          emit('success')
        } else {
          ElMessage.error(res?.data?.msg || '操作失败')
        }
      }
    })
  } catch (error) {
    console.error('表单验证失败', error)
  } finally {
    callback()
  }
}

const handleCancel = () => {
  emit('cancel')
}

const handleAddTelemetryPlan = () => {
  isInstructionAddDialogVisible.value = true
}

// 指定测控圈次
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
  handleCancel,
})
</script>
