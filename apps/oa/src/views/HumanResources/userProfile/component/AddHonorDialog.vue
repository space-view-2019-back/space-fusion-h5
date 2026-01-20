<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      customClass="classify-dialog"
      @confirm="handleConfirm"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ showType == 'edit' ? '编辑荣誉' : '新增荣誉' }}
          </div>
        </div>
      </template>
      <Honor
        ref="honorRef"
        @refresh="handleRefresh"
        @upload-success="uploadSuccess"
      />
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { BaseDialog } from '@monorepo/ui'

import eventbus from '@oa/utils/eventbus'

import Honor from './UserInfo/Honor.vue'

const honorRef = ref<InstanceType<typeof Honor>>()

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
    honorRef.value?.resetForm()
    showType.value = 'add'
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const handleConfirm = async () => {
  honorRef.value?.handleSubmit()
}

const handleRefresh = () => {
  emit('refresh')
  _visible.value = false
}

const uploadSuccess = () => {
  emit('refresh')
}

const showType = ref<'edit' | 'add'>('add')
onMounted(() => {
  eventbus.$on('editHonor', (row: any) => {
    showType.value = 'edit'
    _visible.value = true

    nextTick(() => {
      if (honorRef.value?.form) {
        honorRef.value.form = {
          ...honorRef.value.form,
          ...row,
          attachmentList: row.attachments ? JSON.parse(row.attachments) : [],
        }
      }
    })
  })
})

onBeforeUnmount(() => {
  eventbus.$off('editHonor')
})
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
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

:deep(.dialog-form-item) {
  &::after {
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

:deep(.file-alert) {
  .el-alert__content {
    width: 100%;
  }
}
</style>
