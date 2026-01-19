<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      customClass="custom-certificate-dialog"
      @confirm="handleSubmit"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ showType == 'edit' ? '编辑员工证书' : '新增员工证书' }}
          </div>
        </div>
      </template>
      <Certificate
        ref="certificateRef"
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

import Certificate from './UserInfo/Certificate.vue'

const certificateRef = ref<InstanceType<typeof Certificate>>()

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
    certificateRef.value?.resetForm()
    showType.value = 'add'
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const handleSubmit = () => {
  certificateRef.value?.handleSubmit()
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
  eventbus.$on('editCertificate', (row: any) => {
    showType.value = 'edit'
    _visible.value = true

    nextTick(() => {
      if (certificateRef.value?.form) {
        certificateRef.value.form = {
          ...row,
          type: String(row.type),
          sideType: row.sideType ? String(row.sideType) : '',
          attachmentList: row.attachments ? JSON.parse(row.attachments) : [],
        }
      }
    })
  })
})
onBeforeUnmount(() => {
  eventbus.$off('editCertificate')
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

:deep(.custom-certificate-dialog) {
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
