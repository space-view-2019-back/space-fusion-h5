<template>
  <div>
    <Dialog
      v-bind="$attrs"
      v-model:visible="_visible"
      :title="title"
      :width="isMobile ? '94%' : width"
      @confirm="handleConfirm"
      :loading="loading"
      :class="{ 'mobile-dialog': isMobile }"
      append-to-body
    >
      <slot></slot>
      <template #footer>
        <div class="dialog-footer mt-[20px]">
          <Button @click="handleCancel" size="small">{{ cancelText }}</Button>
          <Button
            :type="confirmType"
            @click="handleConfirm"
            :loading="loading"
            :disabled="loading"
            size="small"
            :class="confirmType === 'danger' ? 'bg-red-500' : ''"
          >
            {{ confirmText }}
          </Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue'

import Button from '../Button/index.vue'
import Dialog from './index.vue'

const _visible = ref(false)

const props = withDefaults(
  defineProps<{
    title: string
    visible: boolean
    width?: string
    confirmText?: string
    cancelText?: string
    confirmType?:
      | 'danger'
      | 'warning'
      | 'success'
      | 'info'
      | 'default'
      | 'primary'
    loading?: boolean
    isMobile?: boolean
  }>(),
  {
    title: '删除',
    visible: false,
    width: '30%',
    confirmText: '确定',
    cancelText: '取消',
    confirmType: 'danger',
    loading: false,
    isMobile: false,
  }
)

watch(
  () => props.visible,
  (val) => {
    _visible.value = val
  }
)

watch(
  () => _visible.value,
  () => {
    emit('update:visible', _visible.value)
  }
)

const emit = defineEmits<{
  (e: 'confirm'): void
  (e: 'update:visible', val: boolean): void
}>()

const handleConfirm = () => {
  if (props.loading) return
  emit('confirm')
}

const handleCancel = () => {
  emit('update:visible', false)
}
</script>
<style lang="scss" scoped>
:deep(.el-dialog) {
  background-color: var(--bg-page) !important;
}
</style>
