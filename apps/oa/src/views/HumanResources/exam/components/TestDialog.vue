<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      :customClass="
        !appStore.isMobile ? 'classify-dialog' : 'mobile-test-dialog'
      "
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ testData.name }}
          </div>
        </div>
      </template>

      <div
        class="flex items-center justify-between p-[10px] pb-0"
        v-if="appStore.isMobile"
      >
        <div>
          <span class="font-bold">{{ h }}</span>
          <span class="mx-[5px]">:</span>
          <span class="font-bold">{{ m }}</span>
          <span class="mx-[5px]">:</span>
          <span class="font-bold">{{ r }}</span>
        </div>
        <div>
          <Button type="primary" size="small" @click="handleSubmitDialog">
            交卷
          </Button>
        </div>
      </div>

      <div
        class="h-[calc(100%-60px)]"
        ref="container"
        :class="{
          'mt-[12px] h-[calc(100%-30px)]': !appStore.isMobile,
          'h-[calc(100%-60px)]': appStore.isMobile,
        }"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-[10px]"></div>
        </div>

        <div class="mt-[12px] h-full">
          <TestContent
            :question-list="testData.questionList"
            :exam-id="testData.examRecordId"
            :data="testData"
            ref="testContentRef"
            type="test"
            @submit="handleSubmit"
          />
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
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

import { BaseDialog, Button, Input } from '@monorepo/ui'

import { getExamDetailApi } from '@oa/api/exam'
import { useAppStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'

import TestContent from './TestContent.vue'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const testContentRef = ref<any>(null)

const handleSubmitDialog = () => {
  if (!testContentRef.value) {
    return
  }
  testContentRef.value.submitDialogVisible = true
}

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'handleSubmit', examRecordId: string): void
  (e: 'refresh'): void
}>()

const appStore = useAppStore()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const testData = ref<any>(null)
const getOptions = (options: any) => {
  if (typeof options === 'string') {
    if (options.includes('[')) {
      return JSON.parse(options)
    }
  }
  return options
}
onMounted(() => {
  eventbus.$on('startTest', (data: any) => {
    data.questionList = data.questionList.map((item: any) => {
      return {
        ...item,
        options: getOptions(item.options),
      }
    })
    testData.value = data
    time.value = data.duration
    formatTime(time.value)

    // 设置定时器
    timer = setInterval(() => {
      if (time.value > 0) {
        time.value--
        formatTime(time.value)
      } else {
        if (timer) {
          clearInterval(timer)
          timer = null
        }
        handleSubmit()
      }
    }, 1000)
    _visible.value = true
  })
})
onBeforeUnmount(() => {
  eventbus.$off('startTest')
})

const h = ref()
const m = ref()
const r = ref()
const time = ref(7200) // 2 hours in seconds
let timer: number | null = null
const formatTime = (seconds: number) => {
  h.value = Math.floor(seconds / 3600)
  m.value = Math.floor((seconds % 3600) / 60)
  r.value = seconds % 60

  h.value = String(h.value).padStart(2, '0')
  m.value = String(m.value).padStart(2, '0')
  r.value = String(r.value).padStart(2, '0')
}

const handleSubmit = async () => {
  emit('refresh')
  emit('handleSubmit', testData.value.taskId)
  _visible.value = false
}
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    display: none !important;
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

:deep(.mobile-test-dialog) {
  .right-container {
    padding: 10px !important;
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

:deep(.mobile-test-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
  .right-header {
    display: none !important;
  }
  .right-content {
    border-radius: 8px !important;
    background-color: var(--fill-base) !important;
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
