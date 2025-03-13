<template>
  <el-popover
    :trigger="triggerComputed"
    :title="title"
    :width="width"
    :content="content"
    :popper-style="popperStyle"
    :popper-class="popperClass"
    :enterable="enterable"
    :effect="effect"
    :placement="placement"
    :popper-options="popperOptions"
    :offset="offset"
    :show-after="showAfter"
    :hide-after="hideAfter"
    :auto-close="autoClose"
    :show-arrow="showArrow"
    :disabled="disabled"
    :visible="visible"
    @update:visible="handleVisibleChange"
    @show="emit('show')"
    @hide="emit('hide')"
    @after-enter="emit('after-enter')"
    @after-leave="emit('after-leave')"
    @before-enter="emit('before-enter')"
    @before-leave="emit('before-leave')"
    ref="popoverRef"
  >
    <template #default>
      <slot></slot>
    </template>
    <template #reference>
      <slot name="reference"></slot>
    </template>
  </el-popover>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'

import type { PopoverInstance } from 'element-plus'
import { ElPopover } from 'element-plus'

interface Props {
  trigger?: 'click' | 'focus' | 'hover' | 'contextmenu'
  title?: string
  width?: string | number
  content?: string
  popperStyle?: string | Record<string, any>
  popperClass?: string
  enterable?: boolean
  effect?: 'dark' | 'light'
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
  popperOptions?: Record<string, any>
  offset?: number
  showAfter?: number
  hideAfter?: number
  autoClose?: number
  showArrow?: boolean
  disabled?: boolean
  visible?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  trigger: 'click',
  title: '',
  width: 150,
  content: '',
  popperStyle: '',
  popperClass: '',
  enterable: true,
  effect: 'light',
  placement: 'bottom',
  popperOptions: () => ({}),
  offset: 0,
  showAfter: 0,
  hideAfter: 200,
  autoClose: 0,
  showArrow: true,
  disabled: false,
  visible: undefined,
})
const triggerComputed = computed(() => {
  if (
    props.trigger === 'click' ||
    props.trigger === 'focus' ||
    props.trigger === 'hover' ||
    props.trigger === 'contextmenu'
  ) {
    return props.trigger
  }
  return 'click'
})
const emit = defineEmits<{
  (e: 'show'): void
  (e: 'hide'): void
  (e: 'after-enter'): void
  (e: 'after-leave'): void
  (e: 'before-enter'): void
  (e: 'before-leave'): void
  (e: 'update:visible', value: boolean): void
}>()

const popoverRef = ref<PopoverInstance>()

const handleVisibleChange = (val: boolean) => {
  emit('update:visible', val)
}

const hide = () => {
  popoverRef.value?.hide()
}

defineExpose({
  hide,
  popoverRef,
})
</script>
