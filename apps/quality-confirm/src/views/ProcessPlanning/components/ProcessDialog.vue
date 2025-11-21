<template>
  <div class="process-dialog h-full">
    <Dialog
      v-model:visible="_visible"
      :fullscreen="true"
      destroy-on-close
      customClass="classify-dialog"
    >
      <template #header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ processPlanDefinition?.name }}
          </div>
        </div>
      </template>
      <div class="h-[calc(100%-20px)]" ref="container">
        <div class="flex h-full items-center justify-between">
          <MainProcess
            :processPlanDefinition="processPlanDefinition"
            showType="process"
          />
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import eventbus from '@quality/utils/eventbus'
import { useElementSize } from '@vueuse/core'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog, Input } from '@monorepo/ui'

import MainProcess from '../MainProcess/index.vue'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
    processPlanDefinition: any
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

eventbus.$on('showProcessDialog', (visible: boolean) => {
  _visible.value = visible
})

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (!newVal) {
    emit('refresh')
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})
</script>

<style scoped lang="scss">
:deep(.vxe-table--scroll-x-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 10px;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}

:deep(.el-dialog__body) {
  height: calc(100% - 40px);
}

.process-dialog {
  :deep(.el-dialog__footer) {
    display: none;
  }
}

:deep(.vxe-table--render-wrapper) {
  .vxe-header--column {
    background-color: var(--fill-light) !important;
  }
  .vxe-table--header-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}
</style>
