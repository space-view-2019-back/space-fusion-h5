<template>
  <el-date-picker
    v-if="!label"
    v-bind="$attrs"
    v-model="dateValue"
    :format="format"
    :type="type"
    :shortcuts="shortcuts"
    :disabled-date="disabledDate"
    :time-format="timeFormat"
    :disabled="disabled"
    :readonly="readonly"
    :editable="editable"
    :value-format="valueFormat"
    :placeholder="placeholder"
    :start-placeholder="startPlaceholder"
    :end-placeholder="endPlaceholder"
    :size="size"
    :default-time="defaultTime"
    :range-separator="rangeSeparator"
    :unlink-panels="unlinkPanels"
    @change="handleChange"
    @blur="handleBlur"
    @focus="handleFocus"
    @calendar-change="handleCalendarChange"
    @panel-change="handlePanelChange"
    @visible-change="handleVisibleChange"
  >
    <template #default="scope">
      <slot v-bind="scope"></slot>
    </template>
    <template #range-separator>
      <slot name="range-separator"></slot>
    </template>
    <template #prev-month>
      <slot name="prev-month"></slot>
    </template>
    <template #next-month>
      <slot name="next-month"></slot>
    </template>
    <template #prev-year>
      <slot name="prev-year "></slot>
    </template>
    <template #next-year>
      <slot name="next-year "></slot>
    </template>
  </el-date-picker>

  <div
    :class="[
      {
        'picker-label': label,
      },
      pickerLabelClass,
    ]"
    v-else
  >
    <div class="picker-label-text" v-if="label">{{ label }}</div>
    <el-date-picker
      v-bind="$attrs"
      v-model="dateValue"
      :format="format"
      :type="type"
      :size="size"
      :disabled-date="disabledDate"
      :disabled="disabled"
      :readonly="readonly"
      :value-format="valueFormat"
      :placeholder="placeholder"
      :start-placeholder="startPlaceholder"
      :end-placeholder="endPlaceholder"
      :default-time="defaultTime"
      :range-separator="rangeSeparator"
      @change="handleChange"
      @blur="handleBlur"
      @focus="handleFocus"
      @calendar-change="handleCalendarChange"
      @panel-change="handlePanelChange"
      @visible-change="handleVisibleChange"
    >
      <template #default="scope">
        <slot v-bind="scope"></slot>
      </template>
      <template #range-separator>
        <slot name="range-separator"></slot>
      </template>
      <template #prev-month>
        <slot name="prev-month"></slot>
      </template>
      <template #next-month>
        <slot name="next-month"></slot>
      </template>
      <template #prev-year>
        <slot name="prev-year "></slot>
      </template>
      <template #next-year>
        <slot name="next-year "></slot>
      </template>
    </el-date-picker>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import type { DatePickerProps } from 'element-plus'

type Props = Partial<DatePickerProps> & {
  modelValue?:
    | string
    | number
    | Date
    | Array<string | number | Date>
    | null
    | string[]
  type?: 'date' | 'datetime' | 'daterange' | 'datetimerange'
  format?: string
  timeFormat?: string
  valueFormat?: string
  disabled?: boolean
  placeholder?: string
  startPlaceholder?: string
  endPlaceholder?: string
  shortcuts?: any[]
  disabledDate?: (date: Date) => boolean
  readonly?: boolean
  editable?: boolean
  label?: string
  size?: 'default' | 'small'
  pickerLabelClass?: string
  defaultTime?: any
  rangeSeparator?: string
  unlinkPanels?: boolean
}

defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  format: 'YYYY-MM-DD',
  valueFormat: 'YYYY-MM-DD',
  placeholder: '请选择',
  startPlaceholder: '开始时间',
  endPlaceholder: '结束时间',
  editable: false,
  size: 'default',
})

const emits = defineEmits<{
  (
    e: 'update:modelValue',
    value: string | number | Date | Array<string | number | Date> | null
  ): void
  (
    e: 'change',
    value: string | number | Date | Array<string | number | Date> | null
  ): void
  (e: 'blur', instance: FocusEvent): void
  (e: 'focus', instance: FocusEvent): void
  (e: 'calendar-change', value: Date[]): void
  (e: 'panel-change', date: Date, mode: string, view: string): void
  (e: 'visible-change', visibility: boolean): void
}>()

const dateValue = computed({
  get() {
    return props.modelValue
  },
  set(val: string | number | Date | Array<string | number | Date> | null) {
    emits('update:modelValue', val)
  },
})

const handleChange = (
  val: string | number | Date | Array<string | number | Date> | null
) => {
  emits('change', val)
}

const handleBlur = (e: FocusEvent) => {
  emits('blur', e)
}

const handleFocus = (e: FocusEvent) => {
  emits('focus', e)
}

const handleCalendarChange = (val: Date[]) => {
  emits('calendar-change', val)
}

const handlePanelChange = (date: Date, mode: string, view: string) => {
  emits('panel-change', date, mode, view)
}

const handleVisibleChange = (visibility: boolean) => {
  emits('visible-change', visibility)
}
</script>

<style lang="scss" scoped>
.picker-label {
  display: flex;
  align-items: stretch;
  justify-content: center;
  border-radius: 4px;

  .picker-label-text {
    display: flex;
    align-items: center;
    padding: 0 6px;
    text-align: center;
    color: var(--el-text-color-placeholder);
    background-color: var(--form-label);
    border-top-left-radius: 4px;
    border-bottom-left-radius: 4px;
    border: 1px solid var(--form-border);
    border-right: none;
    // 禁止换行
    white-space: nowrap;
  }

  :deep(.el-date-editor) {
    box-sizing: border-box !important;
  }

  :deep(.el-input__wrapper) {
    // background: var(--fill-blank) !important;
  }

  :deep(.el-input__wrapper) {
    height: var(--el-component-size);
    box-shadow: none !important;
    // background-color: var(--fill-base);
    border-top-left-radius: 0px;
    border-bottom-left-radius: 0px;
    border: 1px solid var(--form-border);
  }
}
</style>
