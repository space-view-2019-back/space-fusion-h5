<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      :submitText="submitText"
      customClass="classify-dialog"
      @confirm="handleSubmit"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            新增考核计划
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="mt-[12px] flex justify-center">
          <Steps :active="stepsActive" class="w-full" simple>
            <Step title="填写基本信息" description="" class="">
              <template #title>
                <div
                  class="flex cursor-pointer items-center select-none"
                  @click="handleStepClick(0)"
                >
                  <div class="text-sm text-(--text-primary)">
                    填写基本信息1111
                  </div>
                </div>
              </template>
            </Step>
            <Step title="确定考核范围及考核模板" description="">
              <template #title>
                <div
                  class="flex cursor-pointer items-center"
                  @click="handleStepClick(1)"
                >
                  <div class="text-sm text-(--text-primary) select-none">
                    确定考核范围及考核模板
                  </div>
                </div>
              </template>
            </Step>
            <Step title="设置评估流程" description="">
              <template #title>
                <div
                  class="flex cursor-pointer items-center select-none"
                  @click="handleStepClick(2)"
                >
                  <div class="text-sm text-(--text-primary)">设置评估流程</div>
                </div>
              </template>
            </Step>
          </Steps>
        </div>

        <div
          class="mt-[12px] flex h-[calc(100%-70px)] justify-center"
          v-auto-animate
        >
          <div v-if="stepsActive == 0" class="h-full w-full">
            <BaseForm />
          </div>
          <div v-if="stepsActive == 1" class="h-full w-full">
            <CheckExamineTemplate />
          </div>
          <div v-if="stepsActive == 2" class="h-full w-full">
            <AssessmentProcess />
          </div>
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

import { BaseDialog, Button, Input, Step, Steps } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

import AssessmentProcess from './Steps/AssessmentProcess.vue'
import BaseForm from './Steps/BaseForm.vue'
import CheckExamineTemplate from './Steps/CheckExamineTemplate.vue'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const stepsActive = ref(0)
const submitText = computed(() => {
  if (stepsActive.value == 2) {
    return '提交'
  }
  return '下一步'
})

const handleSubmit = () => {
  stepsActive.value = stepsActive.value + 1
}

const handleStepClick = (index: number) => {
  if (index < stepsActive.value) {
    stepsActive.value = index
    return
  }
}
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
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
