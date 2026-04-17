<template>
  <el-select-v2
    ref="selectRef"
    :model-value="props.modelValue"
    @update:model-value="
      (val: string | number | boolean | object | Array<any>) =>
        emit('update:modelValue', val)
    "
    :options="props.options"
    :placeholder="props.placeholder"
    :multiple="props.multiple"
    :disabled="props.disabled"
    :value-key="props.valueKey"
    :size="props.size"
    :clearable="props.clearable"
    :collapse-tags="props.collapseTags"
    :collapse-tags-tooltip="props.collapseTagsTooltip"
    :max-collapse-tags="props.maxCollapseTags"
    :name="props.name"
    :placement="props.placement"
    :popper-class="props.popperClass"
    :popper-options="props.popperOptions"
    :teleported="props.teleported"
    :persistent="props.persistent"
    :scrollbar-always-on="props.scrollbarAlwaysOn"
    :remote="props.remote"
    :remote-method="props.remoteMethod"
    :filterable="props.filterable"
    :filter-method="props.filterMethod"
    :loading="props.loading"
    :loading-text="props.loadingText"
    :no-match-text="props.noMatchText"
    :no-data-text="props.noDataText"
    :fit-input-width="props.fitInputWidth"
    :allow-create="props.allowCreate"
    :reserve-keyword="props.reserveKeyword"
    :clear-icon="props.clearIcon"
    :suffix-icon="props.suffixIcon"
    :tag-type="props.tagType"
    :item-height="props.itemHeight"
    append-to="body"
    @change="handleChange"
    @visible-change="handleVisibleChange"
    @remove-tag="handleRemoveTag"
    @clear="handleClear"
    @focus="handleFocus"
    @blur="handleBlur"
    v-bind="$attrs"
  >
    <template #prefix v-if="$slots.prefix">
      <slot name="prefix"></slot>
    </template>
    <template #empty v-if="$slots.empty">
      <slot name="empty"></slot>
    </template>
    <template #default="scope" v-if="$slots.default">
      <slot :item="scope.item"></slot>
    </template>
    <template #tag="scope" v-if="$slots.tag">
      <slot name="tag" :item="scope"></slot>
    </template>
    <template #header v-if="$slots.header">
      <slot name="header"></slot>
    </template>
    <template #footer v-if="$slots.footer">
      <slot name="footer"></slot>
    </template>
    <template #label="scope" v-if="$slots.label">
      <slot name="label" :item="scope"></slot>
    </template>
  </el-select-v2>
</template>

<script lang="ts" setup>
import { Option } from 'element-plus/es/components/select-v2/src/select.types'

import { Component, nextTick, ref } from 'vue'

import { ElSelectV2 } from 'element-plus'

// 继承 Element Plus Select V2 的所有属性
interface Props {
  /**
   * 绑定值
   */
  modelValue?: string | number | boolean | object | Array<any>
  /**
   * 下拉选项数据源
   */
  options: Option[]
  /**
   * 输入框占位文本
   */
  placeholder?: string
  /**
   * 是否多选
   */
  multiple?: boolean
  /**
   * 是否禁用
   */
  disabled?: boolean
  /**
   * 作为 value 唯一标识的键名，绑定值为对象类型时必填
   */
  valueKey?: string
  /**
   * 输入框尺寸
   */
  size?: 'large' | 'default' | 'small'
  /**
   * 是否可以清空选项
   */
  clearable?: boolean
  /**
   * 多选时是否将选中值按文字的形式展示
   */
  collapseTags?: boolean
  /**
   * 当鼠标悬停于折叠标签的文本时，是否显示所有选中的标签
   */
  collapseTagsTooltip?: boolean
  /**
   * 多选标签最大显示数量
   */
  maxCollapseTags?: number
  /**
   * select input 的 name 属性
   */
  name?: string
  /**
   * 下拉框主题
   */
  effect?: 'dark' | 'light'
  /**
   * select input 的 autocomplete 属性
   */
  autocomplete?: string
  /**
   * 下拉框位置
   */
  placement?:
    | 'top'
    | 'top-start'
    | 'top-end'
    | 'bottom'
    | 'bottom-start'
    | 'bottom-end'
    | 'left'
    | 'left-start'
    | 'left-end'
    | 'right'
    | 'right-start'
    | 'right-end'
  /**
   * 下拉框的 className 值
   */
  popperClass?: string
  /**
   * 下拉框自定义配置项
   */
  popperOptions?: any
  /**
   * 是否使用 teleport 传送下拉框
   */
  teleported?: boolean
  /**
   * 当下拉框被关闭时，是否保留下拉框中的内容
   */
  persistent?: boolean
  /**
   * 是否总是显示滚动条
   */
  scrollbarAlwaysOn?: boolean
  /**
   * 是否启用远程搜索
   */
  remote?: boolean
  /**
   * 远程搜索方法
   */
  remoteMethod?: (query: string) => void
  /**
   * 是否可搜索
   */
  filterable?: boolean
  /**
   * 自定义搜索方法
   */
  filterMethod?: (query: string) => void
  /**
   * 是否正在从远程获取数据
   */
  loading?: boolean
  /**
   * 远程加载时显示的文字
   */
  loadingText?: string
  /**
   * 搜索条件无匹配时显示的文字
   */
  noMatchText?: string
  /**
   * 选项为空时显示的文字
   */
  noDataText?: string
  /**
   * 下拉框的宽度是否与输入框相同
   */
  fitInputWidth?: boolean
  /**
   * 是否允许用户创建新条目
   */
  allowCreate?: boolean
  /**
   * 保留搜索关键字
   */
  reserveKeyword?: boolean
  /**
   * 自定义清空图标
   */
  clearIcon?: string | Component
  /**
   * 自定义后缀图标
   */
  suffixIcon?: string | Component
  /**
   * 标签类型
   */
  tagType?: 'success' | 'info' | 'warning' | 'danger' | 'primary'
  /**
   * 单个选项的高度
   */
  itemHeight?: number
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: undefined,
  placeholder: '请选择',
  size: 'default',
})

// 定义所有事件
const emit = defineEmits<{
  'update:modelValue': [value: any | any[]]
  change: [value: any | any[]]
  'visible-change': [visible: boolean]
  'remove-tag': [value: any]
  clear: []
  focus: [evt: FocusEvent]
  blur: [evt: FocusEvent]
}>()

// Select 实例引用
const selectRef = ref<any>()

// 事件处理器
const handleChange = (value: any | any[]) => {
  emit('change', value)
}

const handleVisibleChange = (visible: boolean) => {
  emit('visible-change', visible)
}

const handleRemoveTag = (value: any) => {
  emit('remove-tag', value)
}

const handleClear = () => {
  emit('clear')
}

const handleFocus = (evt: FocusEvent) => {
  emit('focus', evt)
}

const handleBlur = (evt: FocusEvent) => {
  emit('blur', evt)
}

// 暴露方法
defineExpose({
  /**
   * 获取 Select 实例
   */
  selectRef,
  /**
   * 使选择器获取焦点
   */
  focus: () => selectRef.value?.focus(),
  /**
   * 使选择器失去焦点
   */
  blur: () => selectRef.value?.blur(),
  /**
   * 滚动到特定选项
   */
  scrollToOption: (option: any) => selectRef.value?.scrollToOption(option),
})
</script>

<style lang="scss" scoped>
.el-select--default {
  :deep(.el-select__prefix) {
    position: relative;
    margin-right: 16px;
    user-select: none;
    &::before {
      content: '';
      position: absolute;
      top: -3px;
      left: -11px;
      width: calc(100% + 22px);
      height: calc(100% + 6px);
      border-radius: var(--el-border-radius-base);
      border-top-right-radius: 0;
      border-bottom-right-radius: 0;
      border-right: 1px solid var(--el-border-color);
      background-color: var(--el-fill-color-light);
      z-index: -1;
    }
  }
}
.el-select--large {
  :deep(.el-select__prefix) {
    position: relative;
    margin-right: 16px;
    user-select: none;
    &::before {
      content: '';
      position: absolute;
      top: -7px;
      left: -15px;
      width: calc(100% + 28px);
      height: calc(100% + 14px);
      border-radius: var(--el-border-radius-base);
      border-top-right-radius: 0;
      border-bottom-right-radius: 0;
      border-right: 1px solid var(--el-border-color);
      background-color: var(--el-fill-color-light);
      z-index: -1;
    }
  }
}
</style>
