<template>
  <div class="form-item flex items-center" :class="containerClass">
    <label
      :for="id"
      :class="labelClassName"
      class="text-xs select-none"
      :style="{ marginRight: props.offset + 'px', width: props.width }"
    >
      <div
        class="flex items-center"
        :class="[
          {
            'h-[26px] w-full justify-center rounded-l-[4px] bg-[#e7eff9] text-[#29282D]':
              props.markLabel,
            'justify-between': !props.markLabel,
          },
          formLabelParentClass,
        ]"
      >
        <span class="form-label">
          {{ props.label }}
        </span>

        <span v-if="required && asterisk" class="required ml-[8px]">*</span>
      </div>
    </label>

    <div
      :class="[
        {
          'markLabel flex h-[26px] items-center rounded-r-[4px] bg-[#2e3033] px-[8px]':
            props.markLabel && props.formType,
        },
        formContainerClass,
      ]"
    >
      <!-- 下拉选择器 -->
      <Select
        :id="id"
        v-model="_value"
        :name="formName"
        :editable="addTag"
        :options="_options"
        optionLabel="label"
        :class="[formTypeClassName, { 'rounded-input': rounded }]"
        :placeholder="placeholder"
        class="data-select-ipt w-full md:w-56"
        :style="{ width: inputWidth }"
        :showClear="Boolean(_value) && showClear"
        dropdownIcon="pi pi-angle-down"
        overlayClass="y-data-select "
        v-if="formType == 'select'"
        @change="handleChange"
      >
        <template #option="data">
          <div class="flex h-full w-full items-center justify-between">
            <span>{{ data.option.label }}</span>
            <span class="ml-2" v-show="data.selected">
              <svg-icon
                class="check"
                icon-class="check"
                size="16px"
                color="#a9dfd8"
              />
            </span>
          </div>
        </template>
      </Select>

      <!-- 文本域 -->
      <textarea
        :id="id"
        v-model="_value"
        v-if="formType == 'textarea'"
        :name="formName"
        :rows="textareaRows"
        :class="[formTypeClassName, { 'rounded-input': rounded }]"
        :style="{ width: inputWidth }"
        :placeholder="placeholder"
        class="textarea"
      ></textarea>

      <!-- 时间范围选择器 -->
      <div class="form-date-picker relative" v-if="formType == 'DatePicker'">
        <svg-icon
          class="clock absolute"
          icon-class="clock"
          color="#8e8e8e"
          size="16px"
        />
        <DatePicker
          v-if="selectionMode == 'range'"
          :id="id"
          v-model="_value"
          :selectionMode="selectionMode"
          :manualInput="false"
          :style="{ width: inputWidth }"
          :class="[formTypeClassName, { 'rounded-input': rounded }]"
          hideOnRangeSelection
          color="#fff"
          dateFormat="yy-mm-dd"
          :placeholder="placeholder"
          showTime
          :name="formName"
          :showClear="Boolean(_value) && showClear"
        />
        <DatePicker
          v-if="selectionMode == 'single'"
          :id="id"
          :placeholder="placeholder"
          :style="{ width: inputWidth }"
          :class="[formTypeClassName, { 'rounded-input': rounded }]"
          v-model="_value"
          dateFormat="yy-mm-dd"
          hourFormat="24"
          fluid
          :name="formName"
          :showClear="Boolean(_value) && showClear"
        />
      </div>

      <!-- 输入框 -->
      <InputText
        :id="id"
        v-model="_value"
        :class="[formTypeClassName, { 'rounded-input': rounded }]"
        class="!px-[12px]"
        :placeholder="placeholder"
        :style="{ width: inputWidth }"
        autocomplete="off"
        v-if="formType == 'input'"
        @blur="emitBlur"
        :name="formName"
        :showClear="Boolean(_value) && showClear"
      />

      <!-- 密码框 -->
      <Password
        v-if="formType == 'password'"
        :id="id"
        v-model="_value"
        :class="[formTypeClassName, { 'rounded-input': rounded }]"
        :feedback="false"
        :placeholder="placeholder"
        toggleMask
        :style="{ width: inputWidth }"
        :name="formName"
      />

      <!-- 级联选择器 -->
      <FormCascaderSelect
        v-model="_value"
        :options="options"
        :id="id"
        :class="[formTypeClassName]"
        :placeholder="placeholder"
        v-if="formType == 'CascadeSelect'"
        :style="{ width: inputWidth }"
        :onlyKey="cascaderSelectOnlyKey"
        :name="formName"
        :showType="cascaderSelectShowType"
      />

      <!-- 单选按钮 -->
      <div class="radio-button flex" v-if="formType == 'RadioButton'" :id="id">
        <div
          class="radio-button-item flex items-center"
          v-for="(item, index) in radioButton"
          :key="index"
        >
          <RadioButton
            v-model="_value"
            :inputId="id + index"
            :name="formName"
            :value="item.value"
            :disabled="item.disable"
          />
          <label
            :for="id + index"
            :class="[formTypeClassName, _value == item.value ? 'active' : '']"
            class="ml-2 text-xs"
          >
            {{ item.label }}
          </label>
        </div>
      </div>

      <!-- 单选Tags -->
      <div v-if="formType == 'singleTags'" :id="id">
        <div class="flex" :class="[formTypeClassName]">
          <div v-for="item in options" :key="item.value">
            <CustomTag
              class="cursor-pointer select-none"
              :value="item.title"
              @click="_value = item.value"
              :severity="_value == item.value ? 'success' : ''"
            />
          </div>
        </div>
      </div>

      <!--  多选Tags  -->
      <div v-if="formType == 'multipleTags'" :id="id">
        <div class="flex" :class="[formTypeClassName]">
          <div v-for="item in options" :key="item.value">
            <CustomTag
              class="cursor-pointer select-none"
              :value="item.title"
              @click="setMultipleTags(item.value)"
              :severity="_value.includes(item.value) ? 'success' : ''"
            />
          </div>
        </div>
      </div>

      <!-- 开关 -->
      <ToggleSwitch
        v-model="_value"
        class="toggle-switch"
        v-if="formType == 'ToggleSwitch'"
      />

      <!-- 使用form表单, 表单验证不通过，显示错误提示-->
      <div class="w-full text-center" v-if="form && formName">
        <Message
          v-if="form[formName]?.invalid"
          severity="error"
          size="small"
          variant="simple"
        >
          <span class="text-[#e0727a]">
            {{ form[formName]?.error?.message }}
          </span>
        </Message>
      </div>
    </div>

    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import {
  DatePicker,
  InputText,
  Message,
  Password,
  RadioButton,
  Select,
  ToggleSwitch,
} from 'primevue'

import { computed, ref, watch, watchEffect } from 'vue'

import SvgIcon from '@/components/SvgIcon/index.vue'

import Bus from '@/utils/eventbus'

import CustomTag from '../CustomTag.vue'
import FormCascaderSelect from './FormCascaderSelect.vue'

type Props = {
  modelValue?: any
  containerClass?: string
  label: string // 标签文本
  formContainerClass?: string // 选择器容器的类名
  labelClassName?: string // 绑定label的类名
  formLabelParentClass?: string // 绑定label的父节点类名
  offset?: number | string // 标签的偏移量
  markLabel?: boolean // 标签的样式

  width?: number | string // 标签的宽度
  showClear?: boolean // 是否显示清除按钮

  selectionMode?: 'single' | 'multiple' | 'range' // 选择模式

  formType?:
    | 'ToggleSwitch' // 开关类型
    | 'multipleTags' // 多选标签
    | 'singleTags' // 单选标签
    | 'RadioButton' // 单选按钮
    | 'CascadeSelect' // 级联选择器
    | 'textarea' // 文本域类型
    | 'password' // 密码框类型
    | 'select' // 选择框类型
    | 'input' // 选择框类型
    | 'DatePicker' // 时间范围选择器
    | ''

  formName?: string // 表单名称 | 用于表单验证
  form?: any // 表单对象 | 用于表单验证

  rounded?: boolean // 是否为圆角
  rule?: RegExp // 正则表达式
  options?: any[] // 选项列表
  required?: boolean // 是否必填
  asterisk?: boolean // 是否显示*号
  addTag?: boolean // 是否添加标签
  formTypeClassName?: string // 绑定input的类名
  placeholder?: string // 输入框的占位符

  textareaRows?: number // 文本域的行数

  optionLabel?: string // 选项标签的属性名
  optionGroupLabel?: string // 选项组标签的属性名
  radioButton?: {
    label: string
    value: string | number | boolean
    disable?: boolean
  }[] // 单选按钮列表
  inputWidth?: string // 输入框的宽度
  cascaderSelectOnlyKey?: string // 级联唯一辨识
  cascaderSelectShowType?: string // 级联选择器显示类型
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  offset: 0,
  labelClassName: '',
  containerClass: '',
  width: 'auto',
  formType: '',
  addTag: false,
  options: () => [],
  placeholder: '请输入',
  optionLabel: 'deptName',
  optionGroupLabel: 'deptName',
  radioButton: () => [],
  inputWidth: '160px',
  cascaderSelectOnlyKey: 'id',
  rounded: true,
  asterisk: true,
  textareaRows: 3,
  showClear: true,
  markLabel: false,
  form: {},
  selectionMode: 'single',
  formContainerClass: '',
  cascaderSelectShowType: '',
  formLabelParentClass: '',
})

const emit = defineEmits(['update:modelValue', 'validate', 'blur', 'change'])

const id = `select-${Math.random().toString(36).substr(2, 9)}`

// 内部值，用于绑定到 Select 组件
const _value = ref(props.modelValue)

// 监听 props 的变化
watch(
  () => props.modelValue,
  (newValue) => {
    _value.value = newValue
  }
)

const validate = () => {
  if (!props.required && !props.rule) {
    return true
  }

  // 正则表达式
  if (props.rule) {
    const reg = new RegExp(props.rule)

    if (!reg.test(_value.value)) {
      errorSelect()
      return false
    }
    success()
  }

  // 级联对象
  if (props.formType == 'CascadeSelect') {
    if (typeof _value.value == 'object' && Object.keys(_value.value).length) {
      success()
    } else {
      errorSelect()
      return false
    }
  }

  if (props.required) {
    if (_value.value === '' || _value.value === null) {
      errorSelect()
      return false
    }
    if (Array.isArray(_value.value) && _value.value.length === 0) {
      errorSelect()
      return false
    }

    success()
  }

  return true
}

const newItemName = ref('')
const newOptions = ref<any[]>([])
const _options = computed(() => {
  if (newItemName.value) {
    return [
      {
        label: newItemName.value,
        value: newItemName.value,
      },
      ...newOptions.value,
      ...props.options,
    ]
  }
  if (newOptions.value.length) {
    return [...newOptions.value, ...props.options]
  }
  return props.options
})

const errorSelect = () => {
  const selectDom = document.getElementById(id)

  if (selectDom) {
    setTimeout(() => {
      if (props.formType == 'password') {
        selectDom.classList.add('error-border-input')
        return
      }
      selectDom.classList.add('error-border')
    }, 300)
  }
}

const success = () => {
  const selectDom = document.getElementById(id)

  if (selectDom) {
    setTimeout(() => {
      if (props.formType == 'password') {
        selectDom.classList.remove('error-border-input')
        return
      }
      selectDom.classList.remove('error-border')
    }, 300)
  }
}

// 监听内部值的变化，并向父组件发送更新
watch(_value, (newValue) => {
  validate()

  // 直接返回对象
  if (
    props.formType == 'CascadeSelect' ||
    props.formType == 'multipleTags' ||
    props.formType == 'DatePicker' ||
    (props.formType == 'select' && !props.addTag)
  ) {
    emit('update:modelValue', newValue)
    emit('change', newValue)
    emit('validate', validate)
    return
  }

  if (typeof newValue === 'object') {
    emit('update:modelValue', newValue.label)
    emit('change', newValue)
  } else {
    emit('update:modelValue', newValue)
    emit('change', newValue)
  }
  emit('validate', validate)
})

Bus.$on('from-checked', () => {
  validate()
})

const handleChange = (value: any) => {
  if (!value.value) {
    newItemName.value = ''
    _value.value = ''
    return
  }
  if (typeof value.value === 'object') {
    if (value.value.label == newItemName.value) {
      const _item = newOptions.value.find(
        (item: any) => item.label == newItemName.value
      )
      if (!_item) {
        newOptions.value.push({
          label: newItemName.value,
          value: newItemName.value,
        })
      }
    }
    newItemName.value = ''
    return
  }

  newItemName.value = value.value
}

const setMultipleTags = (value: any) => {
  if (_value.value.includes(value)) {
    _value.value = _value.value.filter((item: any) => item != value)
  } else {
    _value.value.push(value)
  }
  console.log(_value.value, 'value')
}

/**
 * 输入框失去焦点
 */
const emitBlur = () => {
  emit('blur')
}

// 暴露 validate 方法
defineExpose({ validate })
</script>

<style scoped lang="scss">
.required {
  display: inline-block;
  height: 9px;
  font-size: 20px;
  line-height: 20px;
  color: #f56c6c;
}

:deep(.error-border) {
  border: 1px solid #f56c6c !important;
}

:deep(.error-border-input) {
  input {
    border-color: #f56c6c !important;
  }
}

.radio-button {
  &.error-border {
    // 虚线
    border: 1px dashed #f56c6c !important;
  }
}

.rounded-input {
  font-size: var(--text-12);
  border-radius: 4px;

  &.textarea {
    height: auto;
  }

  :deep(.p-password-input) {
    width: 100%;
    padding-left: 12px;
    font-size: 12px;
    border-radius: 4px;
  }
}

.radio-button-item {
  padding: 0;
  padding-left: 4px;
  margin-right: 24px;
  cursor: pointer !important;
  user-select: none;
  border: 0.5px solid #36363a;
  border-radius: 4px;

  --p-radiobutton-width: 12px;
  --p-radiobutton-height: 12px;
  --p-radiobutton-checked-border-color: #a9dfd8;
  --p-radiobutton-checked-hover-border-color: #a9dfd8;
  --p-radiobutton-checked-hover-background: #a9dfd8;
  --p-radiobutton-icon-size: 6px;
  --p-radiobutton-checked-background: #a9dfd8;

  :deep(.p-radiobutton-icon) {
    transform: none !important;
  }

  :deep(label) {
    padding: 4px 6px;
    padding-left: 8px;
    margin: 0;
    cursor: pointer;
  }
}

:deep(input) {
  color: #fff !important;
}

:deep(.p-select-label) {
  color: #fff !important;
}

:deep(.p-placeholder) {
  color: #8e8e8e !important;
}

.toggle-switch {
  --p-toggleswitch-width: 32px;
  --p-toggleswitch-height: 16px;
  --p-toggleswitch-checked-background: #3f3f46;
  --p-toggleswitch-checked-hover-background: #3f3f46;
  --p-toggleswitch-handle-checked-background: #a9dfd8;
  --p-toggleswitch-handle-checked-hover-background: #a9dfd8;
  --p-toggleswitch-handle-size: 12px;
}

.textarea {
  resize: none; /* 禁止拉大文本域 */
  border-color: var(--border-dark);
  border-width: 1px;
  transition: border 0.2s;

  &:focus-visible {
    outline: none;
  }

  &:focus {
    border: 1px solid var(--primary-color);
    transition: border 0.2s;
  }
}

.form-date-picker {
  :deep(input) {
    font-size: var(--text-12);
    text-align: center;
    border-radius: 12px;
  }

  .rounded-input {
    :deep(input::placeholder) {
      font-size: var(--text-12);
      text-align: center;
    }
  }

  .clock {
    top: 50%;
    left: 0.5rem;
    transform: translateY(-50%);
  }
}

:deep(.p-select) {
  .p-select-clear-icon {
    top: 50%;
  }

  input::placeholder {
    color: #8e8e8e !important;
  }
}

.markLabel {
  :deep(.p-select) {
    color: #fff !important;
    background-color: transparent !important;
    border: 0 !important;

    .p-select-clear-icon {
      top: 50%;
    }
  }

  :deep(.p-select-dropdown) {
    width: 15px;
  }

  .p-password {
    height: 100%;
  }

  :deep(input) {
    height: 100%;
    font-size: var(--text-12);
    background-color: #2e3033;
    border: 0;
  }

  .form-date-picker {
    height: 26px;

    :deep(.p-datepicker) {
      height: 26px;
    }

    :deep(input) {
      height: 100%;
      border-left: 0;
      border-radius: 0;
      border-top-right-radius: 4px;
      border-bottom-right-radius: 4px;
    }
  }
}
</style>

<style lang="scss">
.user-page-select {
  .p-select-dropdown-icon {
    color: #8e8e8e;
  }
}
</style>
