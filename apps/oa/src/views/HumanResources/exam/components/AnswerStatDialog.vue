<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="showFullScreen"
      :isFullScreen="isFullScreen"
      destroy-on-close
      :customClass="
        !appStore.isMobile ? 'classify-dialog' : 'mobile-test-dialog'
      "
    >
      <template #right-header>
        <div class="flex flex-1 items-center justify-between">
          <div class="text-xl font-bold text-(--text-primary)">考试概况</div>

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
      <div class="h-[calc(100%-20px)] px-[10px]" ref="container" v-auto-animate>
        <div v-if="!showAnswerDetail">
          <div
            class="mt-[20px] flex rounded-[8px] border border-(--border-dark) px-[20px] py-[40px]"
            :class="{ 'flex-wrap !px-0 !py-[20px]': appStore.isMobile }"
            v-if="
              answerStat &&
              answerStat.answerRecordVoList &&
              answerStat.answerRecordVoList.answerRecordVoList
            "
          >
            <!-- 最终得分 -->
            <div
              class="flex-1 text-center"
              :class="{ 'mb-[10px] flex-1/2': appStore.isMobile }"
            >
              <div class="text-lg">最终得分</div>
              <div
                class="text-lg font-bold"
                :class="[
                  answerStat.answerRecordVoList.whetherPass
                    ? 'text-(--success-color)'
                    : 'text-(--error-color)',
                  appStore.isMobile ? 'mt-[10px]' : 'mt-[20px]',
                ]"
              >
                {{ answerStat.answerRecordVoList.userScore }}
              </div>
            </div>
            <!-- 是否合格 -->
            <div
              class="flex-1 text-center"
              :class="{ 'mb-[10px] flex-1/2': appStore.isMobile }"
            >
              <div class="text-lg">是否合格</div>
              <div
                class="text-lg font-bold"
                :class="[
                  answerStat.answerRecordVoList.whetherPass
                    ? 'text-(--success-color)'
                    : 'text-(--error-color)',
                  appStore.isMobile ? 'mt-[10px]' : 'mt-[20px]',
                ]"
              >
                {{
                  answerStat.answerRecordVoList.whetherPass ? '合格' : '不合格'
                }}
              </div>
            </div>
            <!-- 正确率 -->
            <div
              class="flex-1 text-center"
              :class="{ 'flex-1/2': appStore.isMobile }"
            >
              <div class="text-lg">正确率</div>
              <div
                class="text-lg font-bold"
                :class="[
                  answerStat.answerRecordVoList.whetherPass
                    ? 'text-(--success-color)'
                    : 'text-(--error-color)',
                  appStore.isMobile ? 'mt-[10px]' : 'mt-[20px]',
                ]"
              >
                {{
                  (
                    (answerStat.answerRecordVoList.correctCount /
                      answerStat.answerRecordVoList.totalQuestion) *
                    100
                  ).toFixed(1)
                }}%
              </div>
            </div>
            <!-- 用时 -->
            <div
              class="flex-1 text-center"
              :class="{ 'flex-1/2': appStore.isMobile }"
            >
              <div class="text-lg">用时</div>
              <div
                class="text-lg font-bold"
                :class="[appStore.isMobile ? 'mt-[10px]' : 'mt-[20px]']"
              >
                {{ answerStat.answerRecordVoList.duration }}
              </div>
            </div>
          </div>

          <div class="mt-[40px]">
            <div class="flex flex-wrap justify-between">
              <div class="flex items-center">
                <div class="font-bold">考试时间</div>
              </div>

              <div
                v-if="answerStat && answerStat.answerRecordVoList"
                :class="{ 'w-full': appStore.isMobile }"
              >
                <div
                  class="ml-[20px] text-(--text-placeholder)"
                  :class="{
                    'mt-[10px] !ml-auto w-full text-right': appStore.isMobile,
                  }"
                >
                  <span>{{ answerStat.answerRecordVoList.startTime }}</span>
                  <span class="mx-[10px]">-</span>
                  <span>{{ answerStat.answerRecordVoList.submitTime }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-[40px]">
            <div class="flex justify-between">
              <div class="flex items-center">
                <div class="font-bold">答题详情</div>
                <div class="ml-[20px] flex items-center">
                  <div
                    class="h-[10px] w-[10px] rounded-full border border-(--tag-border-success)"
                  ></div>
                  <div class="ml-[5px] text-xs">正确</div>
                </div>

                <div class="ml-[20px] flex items-center">
                  <div
                    class="h-[10px] w-[10px] rounded-full border border-(--text-placeholder)"
                  ></div>
                  <div class="ml-[5px] text-xs">未答</div>
                </div>

                <div class="ml-[20px] flex items-center">
                  <div
                    class="h-[10px] w-[10px] rounded-full border border-(--error-color)"
                  ></div>
                  <div class="ml-[5px] text-xs">错误</div>
                </div>
              </div>

              <div>
                <Button
                  size="small"
                  type="text"
                  @click="handleShowAnswerDetail"
                >
                  查看答题详情
                </Button>
              </div>
            </div>
            <div
              class="mt-[20px] flex flex-wrap gap-[10px]"
              v-if="
                answerStat &&
                answerStat.answerRecordVoList &&
                answerStat.answerRecordVoList.answerRecordVoList
              "
            >
              <div
                class="h-[30px] w-[30px] rounded-full bg-(--fill-dark) text-center leading-[30px]"
                :class="[getAnswerStatus(item)]"
                :key="index"
                v-for="(item, index) in answerStat.answerRecordVoList
                  .answerRecordVoList"
              >
                {{ index + 1 }}
              </div>
            </div>
          </div>

          <div class="mt-[40px]" v-if="answerStat && answerStat.taskVo">
            <div class="flex justify-between">
              <div class="flex items-center">
                <div class="font-bold">补考次数</div>
                <div class="ml-[20px] text-(--text-placeholder)">
                  {{ answerStat.userRepeatExamCount }} /
                  {{ answerStat.taskVo.maxRepeatExamCount }}次
                </div>
              </div>

              <div>
                <Button
                  size="small"
                  type="text"
                  @click="handleReExam"
                  v-if="!answerStat.answerRecordVoList.whetherPass"
                >
                  去补考
                </Button>
                <Button
                  size="small"
                  type="success"
                  v-if="answerStat.answerRecordVoList.whetherPass"
                >
                  已合格
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div
          class="mt-[20px] h-full"
          v-auto-animate
          v-else-if="
            answerStat &&
            answerStat.answerRecordVoList &&
            answerStat.answerRecordVoList.answerRecordVoList
          "
        >
          <TestContent
            :questionList="answerStat.answerRecordVoList.answerRecordVoList"
            type="answer"
            :examId="answerStat.answerRecordVoList.examTaskId"
          />
        </div>

        <div class="absolute right-0 bottom-0">
          <Button
            size="small"
            v-if="appStore.isMobile && showAnswerDetail"
            @click="handleBack"
            circle
          >
            <el-icon><Back /></el-icon>
          </Button>
        </div>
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

import { BaseDialog, Button, Input } from '@monorepo/ui'

import { AnswerRecordVoList, AnswerStat } from '@oa/api/exam/types'
import { useAppStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'

import { getDuration } from '../utils/index'
import TestContent from './TestContent.vue'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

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
const rowData = ref<any>()
onMounted(() => {
  eventbus.$on('answerStat', (_data: any) => {
    console.log(_data, 'answerStat')

    const data = _data.data
    answerStat.value = {
      ...data,
      answerRecordVoList:
        (data.recordVoList[data.recordVoList.length - 1] && {
          ...data.recordVoList[data.recordVoList.length - 1],
          duration: getTime(data.recordVoList[data.recordVoList.length - 1]),
        }) ||
        {},
    }

    rowData.value = _data.row
    _visible.value = true
  })
})
onBeforeUnmount(() => {
  eventbus.$off('answerStat')
})

const getTime = (row: any) => {
  return getDuration(row.startTime, row.submitTime)
}

const getAnswerStatus = (row: AnswerRecordVoList) => {
  // 未作答
  if (!row.userAnswer) {
    return 'border-(--text-placeholder) border  bg-(--fill-light)'
  }

  if (row.isCorrect) {
    return 'border-(--tag-border-success) border'
  } else {
    return 'border-(--error-color) border text-(--error-color)'
  }
}

const showFullScreen = ref(true)
const handleShowAnswerDetail = () => {
  showAnswerDetail.value = true
  isFullScreen.value = true
  showFullScreen.value = false
}

const handleReExam = () => {
  emit('handleReExam', rowData.value)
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
  .right-container {
    padding: 10px !important;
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
