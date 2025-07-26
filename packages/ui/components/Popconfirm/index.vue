<template>
  <div class="inline-flex items-center justify-center">
    <el-popconfirm
      ref="popconfirmRef"
      v-bind="$attrs"
      :title="props.title"
      :confirm-button-text="props.confirmButtonText"
      :cancel-button-text="props.cancelButtonText"
      :confirm-button-type="props.confirmButtonType"
      :cancel-button-type="props.cancelButtonType"
      :icon="props.icon"
      :icon-color="props.iconColor"
      :hide-icon="props.hideIcon"
      :hide-after="props.hideAfter"
      :teleported="props.teleported"
      :persistent="props.persistent"
      :width="props.width"
      @confirm="handleConfirm"
      @cancel="handleCancel"
      @show="handleShow"
      @hide="handleHide"
    >
      <template #default>
        <slot></slot>
      </template>
      <template #reference v-if="$slots.reference">
        <slot name="reference"></slot>
      </template>
    </el-popconfirm>
  </div>
</template>

<script lang="ts" setup>
import type { Component } from 'vue'
import { ref } from 'vue'

import type {
  ButtonType,
  PopconfirmInstance,
  PopconfirmProps,
} from 'element-plus'
import { ElPopconfirm } from 'element-plus'

// 继承 Element Plus Popconfirm 的所有属性
interface Props extends Partial<PopconfirmProps> {
  title?: string
  confirmButtonText?: string
  cancelButtonText?: string
  confirmButtonType?: ButtonType
  cancelButtonType?: ButtonType
  icon?: string | Component
  iconColor?: string
  hideIcon?: boolean
  hideAfter?: number
  teleported?: boolean
  persistent?: boolean
  width?: string | number
}

const props = withDefaults(defineProps<Props>(), {
  confirmButtonText: '确认',
  cancelButtonText: '取消',
  confirmButtonType: 'primary',
  cancelButtonType: 'text',
  hideIcon: false,
  hideAfter: 200,
  teleported: true,
  persistent: false,
  width: 150,
})

// 定义所有事件
const emit = defineEmits<{
  confirm: []
  cancel: []
  show: []
  hide: []
}>()

// Popconfirm 实例引用
const popconfirmRef = ref<PopconfirmInstance>()

// 事件处理器
const handleConfirm = () => {
  emit('confirm')
}

const handleCancel = () => {
  emit('cancel')
}

const handleShow = () => {
  emit('show')
}

const handleHide = () => {
  emit('hide')
}

// 暴露方法
defineExpose({
  /**
   * 获取 Popconfirm 实例
   */
  popconfirmRef,
})
</script>

<style scoped>
/* 自定义样式可以在这里添加 */
</style>
