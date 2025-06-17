<template>
  <div>
    <el-dialog
      v-bind="$attrs"
      :model-value="visible"
      :title="title"
      :width="width"
      :fullscreen="fullscreen"
      :top="top"
      :modal="modal"
      :append-to-body="appendToBody"
      :lock-scroll="lockScroll"
      :open-delay="openDelay"
      :close-delay="closeDelay"
      :close-on-click-modal="closeOnClickModal"
      :close-on-press-escape="closeOnPressEscape"
      :show-close="showClose"
      :modal-class="modalClass"
      :header-class="headerClass"
      :body-class="bodyClass"
      :footer-class="footerClass"
      :before-close="beforeClose"
      :draggable="draggable"
      :center="center"
      :align-center="alignCenter"
      :destroy-on-close="destroyOnClose"
      :direction="direction"
      :z-index="zIndex"
      @update:model-value="updateVisible"
      @close="handleClose"
      @closed="handleClosed"
      @open="handleOpen"
      @opened="handleOpened"
    >
      <template #default>
        <slot name="default"></slot>
      </template>
      <template #header>
        <slot name="header"></slot>
      </template>
      <template #footer>
        <slot name="footer"></slot>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import type { PropType } from 'vue'

export default defineComponent({
  props: {
    visible: {
      type: Boolean as PropType<boolean>,
      default: false,
    },
    title: {
      type: String as PropType<string>,
      default: '',
    },
    width: {
      type: [String, Number] as PropType<string | number>,
      default: '50%',
    },
    fullscreen: {
      type: Boolean as PropType<boolean>,
      default: false,
    },
    top: {
      type: String as PropType<string>,
      default: '15vh',
    },
    modal: {
      type: Boolean as PropType<boolean>,
      default: true,
    },
    appendToBody: {
      type: Boolean as PropType<boolean>,
      default: false,
    },
    openDelay: {
      type: Number as PropType<number>,
      default: 0,
    },
    lockScroll: {
      type: Boolean as PropType<boolean>,
      default: true,
    },
    modalClass: {
      type: String as PropType<string>,
      default: '',
    },
    headerClass: {
      type: String as PropType<string>,
      default: '',
    },
    bodyClass: {
      type: String as PropType<string>,
      default: '',
    },
    footerClass: {
      type: String as PropType<string>,
      default: '',
    },
    closeDelay: {
      type: Number as PropType<number>,
      default: 0,
    },
    closeOnClickModal: {
      type: Boolean as PropType<boolean>,
      default: true,
    },
    closeOnPressEscape: {
      type: Boolean as PropType<boolean>,
      default: true,
    },
    showClose: {
      type: Boolean as PropType<boolean>,
      default: true,
    },
    beforeClose: {
      type: Function as PropType<(done: () => void) => void>,
      default: undefined,
    },
    draggable: {
      type: Boolean as PropType<boolean>,
      default: false,
    },
    center: {
      type: Boolean as PropType<boolean>,
      default: false,
    },
    alignCenter: {
      type: Boolean as PropType<boolean>,
      default: false,
    },
    destroyOnClose: {
      type: Boolean as PropType<boolean>,
      default: false,
    },
    direction: {
      type: String as PropType<'ltr' | 'rtl' | 'ttb' | 'btt'>,
      default: 'ltr',
    },
    zIndex: {
      type: Number as PropType<number>,
      default: undefined,
    },
  },
  emits: ['update:visible', 'close', 'closed', 'open', 'opened'],
  setup(_, { emit }) {
    const updateVisible = (val: boolean) => {
      emit('update:visible', val)
    }

    const handleClose = () => {
      emit('close')
    }

    const handleClosed = () => {
      emit('closed')
    }

    const handleOpen = () => {
      emit('open')
    }

    const handleOpened = () => {
      emit('opened')
    }

    return {
      updateVisible,
      handleClose,
      handleClosed,
      handleOpen,
      handleOpened,
    }
  },
})
</script>

<style lang="scss" scoped>
:deep(.el-dialog) {
  background-color: var(--bg-page) !important;
}
</style>
