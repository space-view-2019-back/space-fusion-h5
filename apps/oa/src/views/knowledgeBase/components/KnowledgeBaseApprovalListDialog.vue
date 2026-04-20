<template>
  <BaseDialog
    v-model:visible="_visible"
    :showFullScreen="false"
    :isFullScreen="true"
    destroy-on-close
    :customClass="
      AppStore.isMobile
        ? 'data-base-file-list-dialog-mobile data-base-file-list-dialog'
        : 'data-base-file-list-dialog'
    "
  >
    <template #right-header>
      <div class="flex-1">
        <div class="text-xl font-bold text-(--text-primary)">审批列表</div>
      </div>
    </template>
    <ApprovalList :visible="visible" :is-global-view="true" />
  </BaseDialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { BaseDialog } from '@monorepo/ui'

import { useAppStore } from '@oa/store'

import ApprovalList from './ApprovalList.vue'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

const _visible = computed({
  get: () => props.visible,
  set: (val: boolean) => emit('update:visible', val),
})

const AppStore = useAppStore()
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .right-footer {
    display: none !important;
  }

  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;
  }

  .left-container {
    display: none !important;
  }
}

:deep(.data-base-file-list-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }

  &.data-base-file-list-dialog-mobile {
    .right-container {
      padding: 10px !important;
    }
  }
}
</style>
