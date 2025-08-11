<template>
  <div class="custom-select date-picker" v-click-outside="onClickOutside">
    <label
      :class="{
        'label-floating': isFocused || hasValue,
        'label-hoving': isFocused,
      }"
    >
      {{ label }}
    </label>
    <el-date-picker
      v-model="selectedValue"
      @focus="handleFocus(true)"
      @blur="handleFocus(false)"
      v-bind="$attrs"
      placeholder=" "
      :value-format="props.valueFormat"
      type="daterange"
      :teleported="false"
      :range-separator="props.rangeSeparator"
      :start-placeholder="props.startPlaceholder"
      :end-placeholder="props.endPlaceholder"
    />
    <img src="@/assets/icons/date.svg" class="date" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import {
  CascaderOption,
  CascaderProps,
  ClickOutside as vClickOutside,
} from 'element-plus'

type PropsType = {
  label?: string | number
  options?: CascaderOption[]
  cascaderProps?: Partial<CascaderProps>
  modelValue: string | string[] | number[] | any
  multiple?: boolean
  startPlaceholder?: string
  endPlaceholder?: string
  rangeSeparator?: string
  valueFormat?: string
}
const props = withDefaults(defineProps<PropsType>(), {
  options: () => [],
  label: '周期',
  startPlaceholder: ' ',
  endPlaceholder: ' ',
  rangeSeparator: '-',
  valueFormat: 'YYYY-MM-DD',
})

const emits = defineEmits(['update:modelValue', 'change'])

const selectedValue = computed<string | number | undefined>({
  get() {
    return props.modelValue
  },
  set(val) {
    emits('update:modelValue', val)
  },
})

// state
const isFocused = ref(false)

// computed
const hasValue = computed(() => {
  return Array.isArray(props.modelValue) && props.modelValue.length > 0
})

// methods
function handleFocus(focused: boolean) {
  setArrowRight()
  isFocused.value = focused
}

// 点击el-cascader外部时
function onClickOutside() {
  isFocused.value = false
}

function setArrowRight() {
  const oldEle: HTMLElement = document.querySelector(
    '.date-picker .el-date-range-picker__header div'
  ) as HTMLElement
  const newEle: HTMLElement = document.querySelector(
    '.date-picker .el-picker-panel__icon-btn.arrow-right'
  ) as HTMLElement
  if (!newEle && !oldEle) {
    return
  }
  oldEle.parentNode?.insertBefore(newEle, oldEle)
}
</script>

<style scoped lang="scss">
.custom-select {
  position: relative;
  display: inline-block;
  width: 100%;
  height: 100%;

  .date {
    position: absolute;
    top: 50%;
    right: 12px;
    width: 24px;
    height: 24px;
    transform: translateY(-50%);
  }
}

.label-floating {
  position: absolute;
  top: -3px;
  left: 10px;
  z-index: 1;
  font-size: 12px;
  line-height: 10px;
  color: var(--working) !important;
  background-color: var(--fill-base);
  transition: all 0.3s ease;
  transform: scale(0.9);
}

label {
  position: absolute;
  top: 50%;
  left: 10px;
  z-index: 1;
  padding: 0 4px;
  font-size: 14px;
  color: #666;
  pointer-events: none;
  transition: all 0.3s ease;
  transform: translateY(-50%);
}

.label-hoving {
  color: var(--working) !important;
}

.el-select {
  width: 100%;
}

:deep(.el-date-editor) {
  width: 100%;
  height: 100%;

  .el-range__icon {
    display: none;
  }

  input {
    width: 45%;
    font-size: 12px;

    &:nth-child(2) {
      text-align: right;
    }

    &:nth-child(4) {
      text-align: left;
    }
  }

  .el-range__close-icon {
    position: absolute;
    top: 50%;
    right: 35px;
    transform: translateY(-50%);
  }

  .el-range-separator {
    flex: auto;
    width: 20px;
  }
}

:deep(.el-picker-panel) {
  width: 323px;

  .el-picker-panel__body {
    min-width: 323px;
  }

  .el-date-range-picker__content.is-left {
    width: 100%;
  }

  .el-date-range-picker__content.is-right,
  .d-arrow-left {
    display: none;
    width: 0 !important;
  }
}
</style>
