<template>
  <div>
    <BaseDialog
      v-model:visible="visible"
      :showFullScreen="false"
      v-model:is-full-screen="isFullScreen"
      destroy-on-close
      customClass="classify-dialog"
      close-btn-text="关闭"
      submitText="开始推荐"
      show-close-btn
      :closeBtn="handleClose"
      @confirm="confirm"
      @close="handleClose"
      :submit-loading="submitLoading"
    >
      <template #right-header>
        <div class="w-full text-base">AI判读推荐</div>
      </template>
      <div class="mt-[12px] flex h-[calc(100%-20px)] gap-4 overflow-hidden">
        <div class="mt-14 h-[32px] w-[420px]">
          <FormLabel label="时间">
            <DatePicker
              v-model="date"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              format="YYYY-MM-DD HH:mm:ss"
              clearable
            />
          </FormLabel>
        </div>
        <div id="backtrack-chart" class="flex-1"></div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { generateAnomalyResultApi } from '@common/api/sat-basic/WatchRuleModel'
import dayjs from 'dayjs'

import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { BaseDialog, DatePicker } from '@monorepo/ui'
import FormLabel from '@monorepo/ui/components/Form/FormLabel.vue'

import { useAppStore } from '@/store'
import eventbus from '@/utils/eventbus'

const appStore = useAppStore()
const visible = ref(false)

const isFullScreen = ref(false)

const handleClose = () => {
  visible.value = false
}

/* 默认时间为当前时间往前推一天 */
const date = ref<string[]>([])

onMounted(() => {
  eventbus.$on('aiRecommendDialog', () => {
    visible.value = true
    date.value = [
      dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'),
      dayjs().format('YYYY-MM-DD HH:mm:ss'),
    ]
  })
})

onBeforeUnmount(() => {
  eventbus.$off('aiRecommendDialog')
})

const confirm = async () => {
  submitLoading.value = true
  try {
    const satelliteId = appStore.satellite?.id
    if (!satelliteId) {
      ElMessage.error('请先选择卫星')
      return
    }
    const { status } = await generateAnomalyResultApi(
      satelliteId,
      date.value[0],
      date.value[1]
    )
    if (status) {
      ElMessage.success('推荐成功')
      visible.value = false
    }
  } finally {
    submitLoading.value = false
  }
}
const submitLoading = ref(false)
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .el-dialog {
    width: 820px;
    height: 320px;
    .el-dialog__body {
      height: 100%;
    }
  }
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
    background-color: var(--fill-dark) !important;

    .vxe-table--body-inner-wrapper {
      background-color: transparent !important;
    }
    .vxe-header--row {
      background-color: transparent !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none;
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
:deep(.vxe-table--layout-wrapper) {
  background-color: transparent !important;
}
:deep(.vxe-table--render-wrapper) {
  .vxe-table--header-wrapper {
    background-color: transparent !important;
  }
  .vxe-header--column {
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
}
</style>
