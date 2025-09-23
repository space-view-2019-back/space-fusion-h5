<template>
  <div class="h-full w-full">
    <Form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="150px"
      label-position="left"
      v-auto-animate
      :autoItemWidth="true"
      require-asterisk-position="left"
      class="h-full pl-[20px]"
    >
      <CustomFormItem
        v-model="form.name"
        showType="dialog"
        prop="name"
        form-type="input"
        label="计划名称"
        placeholder="请输入计划名称"
        required
        :disabled="isPush"
      />
      <CustomFormItem
        v-model="form.checkPeriod"
        showType="dialog"
        prop="checkPeriod"
        form-type=""
        label="考核期"
        required
        className="w-full"
        :disabled="isPush"
      >
        <div class="flex items-center justify-end gap-[10px]" v-auto-animate>
          <DatePicker
            v-model="form.year"
            type="date"
            placeholder="请选择考核期年份"
            style="width: 200px"
            value-format="YYYY"
            format="YYYY"
            :disabled="isPush"
          />

          <Select
            v-model="form.checkType"
            style="width: 200px"
            append-to="body"
            :teleported="true"
            placeholder="请选择考核类型"
            :disabled="isPush"
          >
            <SelectOption
              v-for="item in checkTypeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </Select>

          <Select
            v-model="form.checkPeriod"
            style="width: 200px"
            append-to="body"
            :teleported="true"
            placeholder="请选择考核期限"
            :disabled="isPush"
            @change="handleCheckPeriodChange"
          >
            <SelectOption
              v-for="item in checkPeriodList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </Select>
        </div>
      </CustomFormItem>

      <CustomFormItem
        v-model="form.time"
        showType="dialog"
        prop="time"
        form-type="datePicker"
        type="daterange"
        label="考核期时间"
        required
        range-separator="至"
        start-placeholder="考核开始时间"
        end-placeholder="考核结束时间"
        value-format="YYYY-MM-DD"
        format="YYYY-MM-DD"
        clearable
        :disabled="isPush"
      />

      <CustomFormItem
        v-model="form.ownerIds"
        form-type="userSelect"
        label="计划负责人"
        placeholder="请选择"
        required
        showType="dialog"
        :isMobile="AppStore.isMobile"
        prop="ownerIds"
        :options="KpiIndStore.userSelect"
        :userNicknameMap="KpiIndStore.userNicknameMap"
        :disabled="isPush"
      />
    </Form>
  </div>
</template>

<script setup lang="ts">
import type { AddKpiPlanApiQuery } from '@oa/api/kpiInd'
import { addKpiPlanApi } from '@oa/api/kpiInd'
import { useAppStore } from '@oa/store'
import { useKpiIndStore } from '@oa/store/modules/kpiInd'
import dayjs from 'dayjs'

import { computed, defineEmits, defineExpose, ref } from 'vue'

import type { FormInstance } from 'element-plus'

import {
  BaseDialog,
  Button,
  Checkbox,
  CustomFormItem,
  DatePicker,
  Form,
  Input,
  Select,
  SelectOption,
} from '@monorepo/ui'

const emit = defineEmits(['submit', 'loading'])

const props = defineProps<{
  isPush: boolean
}>()

const AppStore = useAppStore()
const KpiIndStore = useKpiIndStore()

const form = ref<
  AddKpiPlanApiQuery & {
    time: any[]
    year: string
    checkType: string
    checkPeriod: string
  }
>({
  id: '', // 主键ID
  name: '', // 计划名称
  period: '', // 考核期
  examStartDate: '', // 考核开始时间
  examEndDate: '', // 考核结束时间
  ownerIds: [], // 计划负责人
  time: [new Date(), new Date()], // 考核期时间
  year: String(new Date().getFullYear()), // 考核期年份 默认今年
  checkType: '1', // 考核类型
  checkPeriod: '', // 考核期限
})

const rules = ref({
  name: [{ required: true, message: '请输入计划名称', trigger: 'blur' }],
  ownerIds: [{ required: true, message: '请选择计划负责人', trigger: 'blur' }],
  time: [{ required: true, message: '请选择考核期时间', trigger: 'blur' }],
  checkPeriod: [{ required: true, message: '请选择考核期限', trigger: 'blur' }],
})

const checkTypeList = ref([
  { label: '月度考核', value: '1' },
  { label: '季度考核', value: '2' },
])

// 考核期限
const checkPeriodList = computed(() => {
  if (form.value.checkType === '1') {
    return [
      { label: '1月', value: '1' },
      { label: '2月', value: '2' },
      { label: '3月', value: '3' },
      { label: '4月', value: '4' },
      { label: '5月', value: '5' },
      { label: '6月', value: '6' },
      { label: '7月', value: '7' },
      { label: '8月', value: '8' },
      { label: '9月', value: '9' },
      { label: '10月', value: '10' },
      { label: '11月', value: '11' },
      { label: '12月', value: '12' },
    ]
  }

  if (form.value.checkType === '2') {
    return [
      { label: '1季度', value: '1' },
      { label: '2季度', value: '2' },
      { label: '3季度', value: '3' },
      { label: '4季度', value: '4' },
    ]
  }

  return []
})

// 根据季度获取时间范围
const getQuarterDateRange = (year: string, quarter: string | number) => {
  const yearNum = parseInt(year)
  let startMonth: number, endMonth: number

  switch (quarter) {
    case '1': // 第一季度：1-3月
      startMonth = 0 // 0表示1月
      endMonth = 2 // 2表示3月
      break
    case '2': // 第二季度：4-6月
      startMonth = 3 // 3表示4月
      endMonth = 5 // 5表示6月
      break
    case '3': // 第三季度：7-9月
      startMonth = 6 // 6表示7月
      endMonth = 8 // 8表示9月
      break
    case '4': // 第四季度：10-12月
      startMonth = 9 // 9表示10月
      endMonth = 11 // 11表示12月
      break
    default:
      return [new Date(), new Date()]
  }

  const startDate = new Date(yearNum, startMonth, 1)
  const endDate = new Date(yearNum, endMonth + 1, 0) // 获取月末日期

  // 格式化时间
  return [
    dayjs(startDate).format('YYYY-MM-DD'),
    dayjs(endDate).format('YYYY-MM-DD'),
  ]
}

const getMonthDateRange = (year: string, month: string) => {
  const yearNum = parseInt(year)
  const monthNum = parseInt(month)
  const startDate = new Date(yearNum, monthNum - 1, 1)
  const endDate = new Date(yearNum, monthNum, 0) // 获取月末日期

  // 格式化时间
  return [
    dayjs(startDate).format('YYYY-MM-DD'),
    dayjs(endDate).format('YYYY-MM-DD'),
  ]
}

const handleCheckPeriodChange = (
  value:
    | string
    | number
    | boolean
    | object
    | (string | number | boolean | object)[]
    | undefined
) => {
  if (form.value.checkType == '2') {
    // 设置季度默认时间范围
    form.value.time = getQuarterDateRange(form.value.year, String(value))
  }

  if (form.value.checkType == '1') {
    // 设置月度默认时间范围
    form.value.time = getMonthDateRange(form.value.year, String(value))
  }
}

const formRef = ref<FormInstance>()

const handleSubmit = () => {
  formRef.value?.validate(async (valid) => {
    if (valid) {
      emit('loading', true)

      try {
        const data = {
          ...form.value,
          period: `${form.value.year}年${form.value.checkPeriod}${form.value.checkType == '1' ? '月' : '季度'}`,
          examStartDate: form.value.time[0],
          examEndDate: form.value.time[1],
        }

        if (!data.id) {
          // @ts-ignore
          delete data.id
        }
        const res = await addKpiPlanApi(data)
        if (res.status) {
          emit('submit', res.info)
        }
      } catch (error) {
        emit('loading', false)
      } finally {
        emit('loading', false)
      }
    }
  })
}

const initForm = (data: any) => {
  form.value = {
    ...data,
  }
}

defineExpose({
  form,
  handleSubmit,
  initForm,
})
</script>

<style scoped lang="scss"></style>
