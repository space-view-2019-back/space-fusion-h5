<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      customClass="classify-dialog"
      @confirm="handleSubmit"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ showType == 'edit' ? '编辑合同' : '新增合同' }}
          </div>
        </div>
      </template>
      <Contract ref="contractRef" @refresh="handleRefresh" />
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { BaseDialog } from '@monorepo/ui'

import eventbus from '@oa/utils/eventbus'

import Contract from './UserInfo/Contract.vue'

const contractRef = ref<InstanceType<typeof Contract>>()

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (!newVal) {
    contractRef.value?.resetForm()
    showType.value = 'add'
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const handleSubmit = () => {
  contractRef.value?.handleSubmit()
}

const handleRefresh = () => {
  emit('refresh')
  _visible.value = false
}

const showType = ref<'edit' | 'add'>('add')
onMounted(() => {
  eventbus.$on('editContract', (row: any) => {
    showType.value = 'edit'
    _visible.value = true

    nextTick(() => {
      if (contractRef.value?.form) {
        contractRef.value.form = {
          ...row,
          contractType: String(row.contractType),
        }
      }
    })
  })
})
onBeforeUnmount(() => {
  eventbus.$off('editContract')
})
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    // display: none !important;
    button {
      margin-right: 0 !important;
    }
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;
    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--bg-page) !important;
    }
    .vxe-header--row {
      background-color: var(--bg-page) !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none !important;
  }
}

:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
}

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

:deep(.custom-honor-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
}

.history-table {
  padding: 24px 24px;

  background:
    radial-gradient(circle at 6px 6px, var(--border-dark) 2px, transparent 2px)
      repeat-x 0 0 / 9px 12px,
    radial-gradient(
        circle at 6px 6px,
        var(--border-dark) 2px,
        transparent 2.1px
      )
      repeat-x 0 100% / 12px 12px,
    radial-gradient(
        circle at 6px 6px,
        var(--border-dark) 2px,
        transparent 2.1px
      )
      repeat-y 0 0 / 9px 12px,
    radial-gradient(
        circle at 6px 6px,
        var(--border-dark) 2px,
        transparent 2.1px
      )
      repeat-y 100% 0 / 10px 12px;
  background-color: transparent;

  :deep(.vxe-table--render-wrapper) {
    background-color: transparent !important;
    color: var(--text-primary);
    border: 1px solid var(--border-dark);
    border-radius: 12px !important;
    overflow: hidden;

    .vxe-filter--btn {
      font-size: 12px !important;
    }
    .vxe-table--header-wrapper {
      background-color: transparent !important;
    }
    .vxe-header--column,
    .vxe-table--body {
      background-color: transparent !important;
    }
    .vxe-table--header-inner-wrapper {
      background-color: transparent !important;
    }
    .vxe-table--body-inner-wrapper {
      background-color: transparent !important;
    }
    .vxe-table--scroll-y-virtual {
      display: none;
    }

    .row--hover {
      background: var(--fill-light);
    }
  }
}
</style>
