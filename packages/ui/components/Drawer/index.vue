<template>
  <el-drawer
    ref="drawerRef"
    v-model="drawerVisible"
    :title="props.title"
    :size="props.size"
    :direction="props.direction"
    :before-close="props.beforeClose"
    :close-on-click-modal="props.closeOnClickModal"
    :close-on-press-escape="props.closeOnPressEscape"
    :with-header="props.withHeader"
    :modal="props.modal"
    :append-to-body="props.appendToBody"
    :append-to="props.appendTo"
    :destroy-on-close="props.destroyOnClose"
    :modal-class="props.modalClass"
    :z-index="props.zIndex"
    :open-delay="props.openDelay"
    :close-delay="props.closeDelay"
    :show-close="props.showClose"
    :lock-scroll="props.lockScroll"
    @open="handleOpen"
    @opened="handleOpened"
    @close="handleClose"
    @closed="handleClosed"
  >
    <template #default>
      <slot></slot>
    </template>
    <template #header v-if="$slots.header">
      <slot name="header"></slot>
    </template>
    <template #footer v-if="$slots.footer">
      <slot name="footer"></slot>
    </template>
    <template #close v-if="$slots.close">
      <slot name="close"></slot>
    </template>
    <template #title v-if="$slots.title">
      <slot name="title"></slot>
    </template>
  </el-drawer>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'

import { ElDrawer } from 'element-plus'

// 定义所有 Drawer 属性的类型
interface Props {
  /**
   * 是否显示 Drawer
   */
  modelValue: boolean
  /**
   * Drawer 的标题
   */
  title?: string
  /**
   * Drawer 打开的方向
   */
  direction?: 'rtl' | 'ltr' | 'ttb' | 'btt'
  /**
   * Drawer 的尺寸, 当使用 number 类型时, 以像素为单位, 当使用 string 类型时, 请传入 'x%', 否则便会以 number 类型解释
   */
  size?: number | string
  /**
   * 是否需要遮罩层
   */
  modal?: boolean
  /**
   * 点击遮罩层是否可以关闭 Drawer
   */
  closeOnClickModal?: boolean
  /**
   * 是否可以通过按下 ESC 关闭 Drawer
   */
  closeOnPressEscape?: boolean
  /**
   * 控制是否显示 header 部分
   */
  withHeader?: boolean
  /**
   * Drawer 的自定义类名
   */
  customClass?: string
  /**
   * 遮罩层的自定义类名
   */
  modalClass?: string
  /**
   * Drawer 的 z-index
   */
  zIndex?: number
  /**
   * 关闭前的回调, 会暂停 Drawer 的关闭
   */
  beforeClose?: (done: () => void) => void
  /**
   * 是否将 Drawer 的DOM插入至 body 元素上
   */
  appendToBody?: boolean
  appendTo?: string
  /**
   * 控制是否在关闭 Drawer 之后将子元素全部销毁
   */
  destroyOnClose?: boolean
  /**
   * Drawer 打开的延时时间, 单位毫秒
   */
  openDelay?: number
  /**
   * Drawer 关闭的延时时间, 单位毫秒
   */
  closeDelay?: number
  /**
   * 是否显示关闭按钮
   */
  showClose?: boolean
  /**
   * 是否在 Drawer 出现时将 body 滚动锁定
   */
  lockScroll?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  title: '',
  direction: 'rtl',
  size: '30%',
  modal: true,
  closeOnClickModal: true,
  closeOnPressEscape: true,
  withHeader: true,
  customClass: '',
  modalClass: '',
  appendTo: 'body',
  zIndex: 2000,
  beforeClose: undefined,
  appendToBody: false,
  destroyOnClose: false,
  openDelay: 0,
  closeDelay: 0,
  showClose: true,
  lockScroll: true,
})

// 定义事件
const emit = defineEmits<{
  /**
   * 更新modelValue，用于v-model双向绑定
   */
  'update:modelValue': [value: boolean]
  /**
   * Drawer 打开的回调
   */
  open: []
  /**
   * Drawer 打开动画结束时的回调
   */
  opened: []
  /**
   * Drawer 关闭的回调
   */
  close: []
  /**
   * Drawer 关闭动画结束时的回调
   */
  closed: []
}>()

// Drawer 实例引用
const drawerRef = ref<any>()

// 计算属性用于v-model双向绑定
const drawerVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

// 事件处理函数
const handleOpen = () => {
  emit('open')
}

const handleOpened = () => {
  emit('opened')
}

const handleClose = () => {
  emit('close')
}

const handleClosed = () => {
  emit('closed')
}

// 暴露方法和属性
defineExpose({
  /**
   * 获取 Drawer 实例
   */
  drawerRef,
})
</script>
