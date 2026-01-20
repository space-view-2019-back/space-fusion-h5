<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="showFullScreen"
      :isFullScreen="isFullScreen"
      :isShowRightClose="isShowRightClose"
      destroy-on-close
      submitText="去考试"
      submitType="primary"
      :customClass="
        !appStore.isMobile ? 'classify-dialog' : 'mobile-test-dialog'
      "
      @confirm="handleReExam"
    >
      <template #right-header>
        <div class="flex flex-1 items-center justify-between">
          <div
            class="text-xl font-bold text-(--text-primary)"
            v-if="answerStat"
          >
            {{ answerStat.title }}
          </div>

          <div>
            <Button
              size="small"
              type="text"
              v-if="showAnswerDetail"
              @click="handleBack"
            >
              <el-icon><Back /></el-icon>
            </Button>
          </div>
        </div>
      </template>
      <div
        class="text-(--text-regular)"
        v-if="answerStat && !appStore.isMobile"
      >
        开放时间 {{ answerStat.startTime }} 至
        {{ answerStat.endTime }}
      </div>

      <div
        class="flex items-center px-[10px] text-xs text-(--text-placeholder)"
        v-if="answerStat && appStore.isMobile"
      >
        <div>开放时间:</div>
        <div class="ml-[10px] text-xs">
          {{ answerStat.startTime }} 至 {{ answerStat.endTime }}
        </div>
      </div>

      <div
        class="h-[calc(100%-20px)] px-[10px]"
        ref="container"
        v-auto-animate
        v-if="answerStat"
      >
        <Form
          ref="formRef"
          :model="answerStat"
          label-width="200px"
          label-position="left"
          v-auto-animate
          :autoItemWidth="true"
          require-asterisk-position="left"
          class="h-full"
        >
          <CustomFormItem
            v-model="answerStat.totalScore"
            showType="dialog"
            prop="title"
            label="总分"
            form-type=""
          >
            <div>
              <Tag type="primary">{{ answerStat.totalScore }}分</Tag>
            </div>
          </CustomFormItem>

          <CustomFormItem
            v-model="answerStat.passScore"
            showType="dialog"
            prop="title"
            label="合格分"
            form-type=""
          >
            <div>
              <Tag type="success">{{ answerStat.passScore }}分</Tag>
            </div>
          </CustomFormItem>

          <CustomFormItem
            v-model="answerStat.totalQuestion"
            showType="dialog"
            prop="title"
            label="题目数量"
            form-type=""
          >
            <div class="font-bold">{{ answerStat.totalQuestion }}题</div>
          </CustomFormItem>

          <CustomFormItem
            v-model="answerStat.duration"
            showType="dialog"
            prop="title"
            label="答题时间"
            form-type=""
          >
            <div class="font-bold">
              {{ formatSeconds(answerStat.duration) }}
            </div>
          </CustomFormItem>

          <CustomFormItem
            v-model="answerStat.maxRepeatExamCount"
            showType="dialog"
            prop="title"
            label="补考次数"
            form-type=""
          >
            <div class="font-bold">
              {{ answerStat.userRepeatExamCount }}/{{
                answerStat.maxRepeatExamCount
              }}次
            </div>
          </CustomFormItem>

          <CustomFormItem
            v-if="Exam.userSelect.length > 0"
            v-model="answerStat.joinUserIds"
            showType="dialog"
            prop="title"
            label="参与人"
            :disabled="true"
            form-type="userSelect"
            :options="Exam.userSelect"
            :userNicknameMap="Exam.userNicknameMap"
          />
          <CustomFormItem
            v-else
            v-model="answerStat.joinUserIds"
            showType="dialog"
            prop="title"
            label="参与人"
            :disabled="true"
            form-type=""
          >
            <div class="font-bold">{{ answerStat.joinUserIds.length }}人</div>
          </CustomFormItem>
        </Form>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { Back } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'

import {
  computed,
  defineEmits,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import {
  BaseDialog,
  Button,
  CustomFormItem,
  Form,
  Input,
  Tag,
} from '@monorepo/ui'

import { useAppStore } from '@oa/store'
import { useExamStore } from '@oa/store/modules/exam'
import eventbus from '@oa/utils/eventbus'

import { formatSeconds, getDuration } from '../utils/index'

const Exam = useExamStore()

const container = ref<HTMLDivElement>()

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const appStore = useAppStore()

const showAnswerDetail = ref(false)
const isFullScreen = ref(appStore.isMobile)

watch([() => appStore.isMobile], () => {
  if (appStore.isMobile) {
    showFullScreen.value = true
  }
})

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'handleReExam', row: any): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (!_visible.value) {
    _visible.value = false
    setTimeout(() => {
      answerStat.value = null
      showAnswerDetail.value = false
      isFullScreen.value = false
      showFullScreen.value = true
    }, 500)
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const answerStat = ref<any>()
const isShowRightClose = ref(true)
const init = () => {
  if (appStore.isMobile) {
    isFullScreen.value = true
    showFullScreen.value = false
  }
}
onMounted(() => {
  init()
  eventbus.$on('answerSynopsis', (res: any) => {
    answerStat.value = res
    init()
    _visible.value = true
  })
})
onBeforeUnmount(() => {
  eventbus.$off('answerSynopsis')
})

const getTime = (row: any) => {
  return getDuration(row.startTime, row.endTime)
}

const showFullScreen = ref(true)

const handleReExam = () => {
  emit('handleReExam', answerStat.value)
  setTimeout(() => {
    _visible.value = false
  }, 500)
}

const handleBack = () => {
  showAnswerDetail.value = false
  if (appStore.isMobile) {
    showFullScreen.value = false
    isFullScreen.value = true
  } else {
    isFullScreen.value = false
    showFullScreen.value = true
  }
}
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

:deep(.mobile-test-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
  .right-header {
    padding-left: 10px;
    border-top-left-radius: 8px !important;
    border-top-right-radius: 8px !important;
    background-color: var(--fill-base) !important;
  }
  .right-content {
    background-color: var(--fill-base) !important;
  }
  .right-footer {
    border-bottom-left-radius: 8px !important;
    border-bottom-right-radius: 8px !important;

    background-color: var(--fill-base) !important;

    justify-content: center !important;
  }
  .right-container {
    padding: 10px !important;

    .el-form-item {
      // flex-direction: row;
    }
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
