<template>
  <div class="treat-info" :class="{ 'vxe-loading': loading }">
    <Drawer
      :title="processInfo.obj.title"
      v-model="_visible"
      class="!w-[35%]"
      :destroy-on-close="true"
    >
      <div v-if="_visible">
        <SendDocumentPreview
          :visible="_visible"
          :processInfo="processInfo"
          :nodeId="nodeId"
          @revoke="changeStatus"
          @preview="handlePreview"
          @apply-node-success="handleApplyNodeSuccess"
        />
      </div>
    </Drawer>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue'

import { Drawer } from '@monorepo/ui'

import SendDocumentPreview from './SendDocumentPreview.vue'

const props = withDefaults(
  defineProps<{
    visible: boolean
    processInfo: any
    nodeId: number | string
  }>(),
  {
    visible: false,
    processInfo: () => ({ obj: {}, processNodeList: [] }),
    nodeId: '',
  }
)

const _visible = ref(false)

watch(
  () => props.visible,
  (newVal) => {
    _visible.value = newVal
  }
)

watch(
  () => _visible.value,
  (newVal) => {
    if (!newVal) {
      form.value.comment = ''
      isAgree.value = undefined
      examine.value = false
    }
    emit('update:visible', newVal)
  }
)

const form = ref({
  comment: '',
})

const changeStatus = () => {
  emit('revoke')
}

const emit = defineEmits([
  'update:visible',
  'preview',
  'applyNodeSuccess',
  'revoke',
])

const handleApplyNodeSuccess = () => {
  emit('applyNodeSuccess')
}

// 预览
const handlePreview = (item: any) => {
  emit('preview', item)
}

const examine = ref(false)
// 是否拒绝
const isAgree = ref()

const loading = ref(false)
</script>

<style lang="scss" scoped>
.treat-info {
  .header-status {
    border: 1px solid var(--border-color);

    .label {
      height: 40px;
      line-height: 40px;
      color: var(--not-active-text-color);
      border-right: 1px solid var(--border-color);
      border-bottom: 1px solid var(--border-color);
    }

    .value {
      height: 40px;
      line-height: 40px;
      border-right: 1px solid var(--border-color);
    }
  }

  :deep(.el-drawer__header) {
    padding: 20px !important;
    border-bottom: 1px solid var(--border-color);

    .el-drawer__title {
      color: var(--active-text-color);
    }
  }

  :deep(.el-overlay) {
    position: absolute !important;
    background: none !important;

    .el-drawer__header {
      margin-bottom: 0;
    }
  }

  .treat-info-container {
    border: 2px solid #f04631;

    .form-item {
      border-bottom: 1px solid #f04631;

      &:last-child {
        border-bottom: none;
      }
    }

    .form-label {
      font-size: var(--text-16);
      color: #f04631;
      border-right: 1px solid #f04631;
    }

    .info-title {
      height: 80px;
      font-size: var(--text-24);
      line-height: 80px;
      color: #f04631;
      border-bottom: 1px solid #f04631;
    }
  }
}

.examine {
  padding: 5px 10px;
  background-color: var(--base-bg-color);
}
</style>
