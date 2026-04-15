<template>
  <el-button
    v-bind="$attrs"
    :type="type"
    :size="size"
    :disabled="disabled"
    :loading="loading"
    :loading-icon="loadingIcon"
    :plain="plain"
    :text="text"
    :bg="bg"
    :link="link"
    :round="round"
    :circle="circle"
    :color="color"
    :dark="dark"
    :autofocus="autofocus"
    :native-type="nativeType"
    :auto-insert-space="autoInsertSpace"
    :tag="tag"
    :icon="icon"
    @click="handleClick"
  >
    <slot name="icon" v-if="$slots.icon">
      <component :is="$slots.icon" />
    </slot>
    <slot></slot>
  </el-button>
</template>

<script setup lang="ts">
import type { Component } from 'vue'

import { ElButton } from 'element-plus'
import type { ButtonProps } from 'element-plus'

// 继承 Element Plus Button 的所有属性
// @ts-ignore
interface Props
  extends /* @vue-ignore */ Omit<
    ButtonProps,
    'loading' | 'disabled' | 'type' | 'text'
  > {
  type?:
    | ''
    | 'default'
    | 'primary'
    | 'success'
    | 'warning'
    | 'info'
    | 'danger'
    | 'text'
  size?: '' | 'large' | 'default' | 'small'
  disabled?: boolean
  loading?: boolean
  loadingIcon?: string | Component
  plain?: boolean
  text?: boolean // 是否为文本按钮 v2.2.0
  bg?: boolean
  link?: boolean // 是否为链接按钮 v2.2.1
  round?: boolean
  circle?: boolean
  color?: string
  dark?: boolean
  autofocus?: boolean
  nativeType?: 'button' | 'submit' | 'reset'
  autoInsertSpace?: boolean
  tag?: string | Component
  icon?: string | Component
}

const props = withDefaults(defineProps<Props>(), {
  type: '',
  disabled: false,
  loading: false,
  loadingIcon: undefined,
  plain: false,
  text: false,
  bg: false,
  size: 'default',
  link: false,
  round: false,
  circle: false,
  color: '',
  dark: true,
  autofocus: false,
  nativeType: 'button',
  autoInsertSpace: false,
  tag: 'button',
  icon: undefined,
})

// 继承 Element Plus Button 的所有事件
const emit = defineEmits<{
  (e: 'click', evt: MouseEvent): void
}>()

// 处理点击事件
const handleClick = (evt: MouseEvent) => {
  if (props.disabled || props.loading) return
  emit('click', evt)
}

// 将组件内部方法暴露出去，以便父组件可以通过ref调用
defineExpose({
  // 可以在这里添加需要暴露的方法
})
</script>

<style lang="scss" scoped></style>
