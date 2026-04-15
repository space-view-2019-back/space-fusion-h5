<template>
  <el-cascader
    v-if="!label"
    :model-value="modelValue"
    v-bind="$attrs"
    :options="options"
    :props="cascaderProps"
    :size="size"
    :placeholder="placeholder"
    :disabled="disabled"
    :clearable="clearable"
    :show-all-levels="showAllLevels"
    :collapse-tags="collapseTags"
    :collapse-tags-tooltip="collapseTagsTooltip"
    :separator="separator"
    :filterable="filterable"
    :filter-method="isPinyinMatch ? pinyinFilterMethod : filterMethod"
    :debounce="debounce"
    :popper-class="popperClass"
    :before-filter="beforeFilter"
    :teleported="teleported"
    :tag-type="tagType"
    :validate-event="validateEvent"
    @update:model-value="
      (val: CascaderValue | CascaderValue[]) => emit('update:modelValue', val)
    "
    @change="handleChange"
    @expand-change="handleExpandChange"
    @blur="handleBlur"
    @focus="handleFocus"
    @visible-change="handleVisibleChange"
    @remove-tag="handleRemoveTag"
  >
    <template v-if="$slots.default" #default="scope">
      <slot v-bind="scope"></slot>
    </template>
    <template v-if="$slots.empty" #empty>
      <slot name="empty"></slot>
    </template>
  </el-cascader>

  <div
    :class="[
      {
        'cascader-label': label,
      },
      containerClass,
    ]"
    v-else
  >
    <div class="cascader-label-text" v-if="label">{{ label }}</div>
    <el-cascader
      :model-value="modelValue"
      v-bind="$attrs"
      :options="options"
      :props="cascaderProps"
      :size="size"
      :placeholder="placeholder"
      :disabled="disabled"
      :clearable="clearable"
      :show-all-levels="showAllLevels"
      :collapse-tags="collapseTags"
      :collapse-tags-tooltip="collapseTagsTooltip"
      :separator="separator"
      :filterable="filterable"
      :filter-method="isPinyinMatch ? pinyinFilterMethod : filterMethod"
      :debounce="debounce"
      :popper-class="popperClass"
      :before-filter="beforeFilter"
      :teleported="teleported"
      :tag-type="tagType"
      :validate-event="validateEvent"
      @update:model-value="
        (val: CascaderValue | CascaderValue[]) => emit('update:modelValue', val)
      "
      @change="handleChange"
      @expand-change="handleExpandChange"
      @blur="handleBlur"
      @focus="handleFocus"
      @visible-change="handleVisibleChange"
      @remove-tag="handleRemoveTag"
    >
      <template v-if="$slots.default" #default="scope">
        <slot v-bind="scope"></slot>
      </template>
      <template v-if="$slots.empty" #empty>
        <slot name="empty"></slot>
      </template>
    </el-cascader>
  </div>
</template>

<script lang="ts" setup>
import PinyinMatch from 'pinyin-match'

import { computed, nextTick } from 'vue'

import type {
  CascaderNode,
  CascaderNodePathValue,
  CascaderNodeValue,
  CascaderOption,
  CascaderValue,
  CascaderProps as ElCascaderProps,
} from 'element-plus'
import { ElCascader } from 'element-plus'

// 定义Props类型
interface Props {
  // 基础属性
  modelValue?: CascaderValue
  options?: Array<CascaderOption | any>
  props?: Partial<ElCascaderProps>
  size?: 'large' | 'default' | 'small'
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  showAllLevels?: boolean
  collapseTags?: boolean
  collapseTagsTooltip?: boolean
  separator?: string
  filterable?: boolean
  filterMethod?: (node: CascaderNode, keyword: string) => boolean
  debounce?: number
  beforeFilter?: (value: string) => boolean | Promise<any>
  popperClass?: string
  teleported?: boolean
  tagType?: 'success' | 'info' | 'warning' | 'danger' | 'primary'
  validateEvent?: boolean
  label?: string
  containerClass?: string
  // 是否拼音搜索
  isPinyinMatch?: boolean
}

// 定义Emits类型
type Emits = {
  (e: 'update:modelValue', value: CascaderValue | CascaderValue[]): void
  (e: 'change', value: CascaderValue | CascaderValue[]): void
  (e: 'expand-change', value: CascaderValue): void
  (e: 'blur', event: FocusEvent): void
  (e: 'focus', event: FocusEvent): void
  (e: 'visible-change', value: boolean): void
  (e: 'remove-tag', value: CascaderNodePathValue | CascaderNodeValue): void
}

// 定义Props默认值
const props = withDefaults(defineProps<Props>(), {
  options: () => [],
  placeholder: '请选择',
  disabled: false,
  clearable: false,
  showAllLevels: true,
  collapseTags: false,
  collapseTagsTooltip: false,
  separator: '/',
  filterable: false,
  debounce: 300,
  beforeFilter: () => true,
  popperClass: '',
  teleported: true,
  tagType: 'info',
  validateEvent: true,
  label: '',
  containerClass: '',
  size: 'default',
  isPinyinMatch: true,
})

// 定义emits
const emit = defineEmits<Emits>()

// 处理cascader的props配置
const cascaderProps = computed(() => {
  if (!props.props) return undefined
  return {
    ...props.props,
    multiple: props.props.multiple ?? false,
  }
})

// 拼音匹配过滤方法
const pinyinFilterMethod = (node: CascaderNode, keyword: string) => {
  const match = PinyinMatch.match(node.label, keyword)
  return !!match // 将可能的 [number, number] 结果转换为布尔值
}

// 事件处理函数
const handleChange = (value: CascaderValue | CascaderValue[]) => {
  emit('change', value)
  // 如果是单选，直接return
  if (!props.props || !props.props.multiple) return
  const elements = document.querySelectorAll('.el-cascader__search-input')
  for (let i = 0; i < elements.length; i++) {
    const element = elements[i]
    // @ts-ignore
    if (element.value) {
      setTimeout(() => {
        nextTick(() => {
          // @ts-ignore
          element.value = ''
          // @ts-ignore
          element.focus()
        })
      }, 0)
      break // 找到后立即终止循环
    }
  }
}

const handleExpandChange = (value: CascaderValue) => {
  emit('expand-change', value)
}

const handleBlur = (event: FocusEvent) => {
  emit('blur', event)
}

const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}

const handleVisibleChange = (value: boolean) => {
  emit('visible-change', value)
}

const handleRemoveTag = (value: CascaderNodePathValue | CascaderNodeValue) => {
  emit('remove-tag', value)
}

// 组件属性定义
defineOptions({
  name: 'CustomCascader',
  inheritAttrs: false,
})
</script>

<style lang="scss" scoped>
.cascader-label {
  display: flex;
  align-items: stretch;
  justify-content: center;
  border-radius: 4px;

  .cascader-label-text {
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
    font-size: var(--text-14);
    white-space: nowrap;
  }

  :deep(.el-input__wrapper) {
    background: var(--fill-blank) !important;
  }

  :deep(.el-input__wrapper) {
    box-shadow: none !important;
    background-color: var(--fill-base);
    border-top-left-radius: 0px;
    border-bottom-left-radius: 0px;
    border: 1px solid var(--form-border);
  }
}
</style>
