<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="isFullScreen"
      destroy-on-close
      submitText="提交"
      customClass="classify-dialog"
      @confirm="handleUploadFile"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ type === 'add' ? '添加题目' : '题目总览' }}
          </div>
        </div>
      </template>
      <div class="mt-[20px] h-[calc(100%-30px)]" ref="container">
        <div class="h-full w-full" v-if="!questionList.length">
          <div>
            <FormItem v-if="form.addType === 'multiple'" label="批量添加模板">
              <div
                class="ml-auto flex !w-1/2"
                :class="{ 'justify-end': !appStore.isMobile }"
              >
                <Button
                  size="small"
                  type="primary"
                  @click="handleDownloadTemplate"
                >
                  下载模版
                </Button>
              </div>
            </FormItem>
          </div>

          <div v-show="form.addType === 'single'" class="h-[calc(100%-70px)]">
            <QuestionItem
              type="add"
              :question="item"
              v-for="item in question"
              :key="item.id"
            />
          </div>
          <div v-show="form.addType === 'multiple'">
            <BatchAddQuestion
              @show-loading="showLoading"
              @show-question-list="showQuestionList"
            />
          </div>
        </div>

        <div v-else class="flex h-full w-full">
          <!-- 左侧题目导航 -->
          <div
            class="!h-full w-[300px] items-start overflow-y-auto select-none"
          >
            <div
              class="mt-[20px]"
              v-if="indexMap[QuestionType.SINGLE_CHOICE].length"
            >
              <div class="flex">
                <div class="">单选题</div>
                <div class="ml-[10px] text-(--text-placeholder)">
                  共{{ indexMap[QuestionType.SINGLE_CHOICE].length }}题
                </div>
              </div>

              <div
                v-for="item in indexMap[QuestionType.SINGLE_CHOICE]"
                :key="item"
                class="user-select-none mt-[10px] mr-[10px] mb-[10px] inline-block h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full border border-(--border-dark) text-center leading-[30px]"
                @click="handleQuestionItemClick(item)"
              >
                {{ item + 1 }}
              </div>
            </div>
            <div
              class="mt-[20px]"
              v-if="indexMap[QuestionType.MULTIPLE_CHOICE].length"
            >
              <div class="flex">
                <div class="">多选题</div>
                <div class="ml-[10px] text-(--text-placeholder)">
                  共{{ indexMap[QuestionType.MULTIPLE_CHOICE].length }}题
                </div>
              </div>

              <div
                v-for="item in indexMap[QuestionType.MULTIPLE_CHOICE]"
                :key="item"
                class="user-select-none mt-[10px] mr-[10px] mb-[10px] inline-block h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full border border-(--border-dark) text-center leading-[30px]"
                @click="handleQuestionItemClick(item)"
              >
                {{ item + 1 }}
              </div>
            </div>
            <div
              class="mt-[20px]"
              v-if="indexMap[QuestionType.JUDGMENT].length"
            >
              <div class="flex">
                <div class="">判断题</div>
                <div class="ml-[10px] text-(--text-placeholder)">
                  共{{ indexMap[QuestionType.JUDGMENT].length }}题
                </div>
              </div>

              <div
                v-for="item in indexMap[QuestionType.JUDGMENT]"
                :key="item"
                class="user-select-none mt-[10px] mr-[10px] mb-[10px] inline-block h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full border border-(--border-dark) text-center leading-[30px]"
                @click="handleQuestionItemClick(item)"
              >
                {{ item + 1 }}
              </div>
            </div>
            <div
              class="mt-[20px]"
              v-if="indexMap[QuestionType.FILL_BLANK].length"
            >
              <div class="flex">
                <div class="">填空题</div>
                <div class="ml-[10px] text-(--text-placeholder)">
                  共{{ indexMap[QuestionType.FILL_BLANK].length }}题
                </div>
              </div>

              <div
                v-for="item in indexMap[QuestionType.FILL_BLANK]"
                :key="item"
                class="user-select-none mt-[10px] mr-[10px] mb-[10px] inline-block h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full border border-(--border-dark) text-center leading-[30px]"
                @click="handleQuestionItemClick(item)"
              >
                {{ item + 1 }}
              </div>
            </div>
          </div>

          <!-- 右侧题目列表 - 使用虚拟滚动 -->
          <div class="ml-[100px] h-full flex-1">
            <ScrollBox
              ref="virtualScrollerRef"
              :items="questionList"
              :container-height="height - 40"
              :estimated-item-height="200"
              :overscan="3"
              class="p-[20px]"
            >
              <template #default="{ item: question, index }">
                <div class="relative mb-[100px]">
                  <QuestionItem
                    type="add"
                    :question="question"
                    :index="index + 1"
                    @delete="handleDelete(index)"
                  />
                </div>
              </template>
            </ScrollBox>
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
  FormItem,
  Input,
} from '@monorepo/ui'

import { addQuestionApi } from '@oa/api/exam'
import { useAppStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { QuestionType } from '@oa/views/HumanResources/exam/enum'

import BatchAddQuestion from './BatchAddQuestion.vue'
import QuestionItem from './QuestionItem.vue'
import ScrollBox from './ScrollBox.vue'

// 引入虚拟滚动组件

const container = ref<HTMLDivElement>()
const virtualScrollerRef = ref()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
    questionBank: any
  }>(),
  {
    visible: false,
    questionBank: {},
  }
)

const appStore = useAppStore()

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh', refresh: boolean): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
  if (!props.visible) {
    setTimeout(() => {
      type.value = 'add'
      isFullScreen.value = false
      questionList.value = []
      indexMap.value = {
        1: [],
        2: [],
        3: [],
        4: [],
      }
    }, 500)
  }
})

const form = ref({
  addType: 'multiple',
})

const question = ref([
  {
    id: 3,
    title: '判断题, 点击此处编辑题目',
    options: [
      {
        key: 'A',
        value: '正确',
      },
      {
        key: 'B',
        value: '错误',
      },
    ],
    type: QuestionType.JUDGMENT,
    answer: 'A',
    required: true,
    analysis: '分析这道题目的答案  (点击此处编辑答案解析)',
  },
])

const loading = ref(false)
const showLoading = () => {
  loading.value = true
}

const isFullScreen = ref(false)

// 校验函数
const checkQuestion = (): number => {
  let errorIndex = -1

  questionList.value.forEach((item, index) => {
    // 校验题目
    if (!item.title) {
      errorIndex = index
    }
    // 校验答案
    if (
      item.type === QuestionType.SINGLE_CHOICE ||
      item.type === QuestionType.JUDGMENT
    ) {
      if (!item.answer) {
        errorIndex = index
      }
    }
    if (
      item.type === QuestionType.MULTIPLE_CHOICE ||
      item.type === QuestionType.FILL_BLANK
    ) {
      if (!Array.isArray(item.answer)) {
        errorIndex = index
      } else if (item.answer.length === 0) {
        errorIndex = index
      }
    }

    // 校验选项
    if (
      item.type === QuestionType.SINGLE_CHOICE ||
      item.type === QuestionType.MULTIPLE_CHOICE ||
      item.type === QuestionType.JUDGMENT
    ) {
      if (!Array.isArray(item.options)) {
        errorIndex = index
      } else if (item.options.length == 0) {
        errorIndex = index
      } else {
        item.options.forEach((item: any) => {
          if (!item.value) {
            errorIndex = index
          }
        })
      }
    }
    if (item.type === QuestionType.FILL_BLANK) {
      if (!Array.isArray(item.answer)) {
        errorIndex = index
      } else if (item.answer.length == 0) {
        errorIndex = index
      } else {
        item.answer.forEach((item: any) => {
          if (!item) {
            errorIndex = index
          }
        })
      }
    }
  })

  return errorIndex
}

const handleUploadFile = async () => {
  if (!questionList.value.length) {
    return
  }

  console.log(questionList.value, 'questionList.value---')
  const errorIndex = checkQuestion()
  if (errorIndex != -1) {
    handleQuestionItemClick(errorIndex)
    addAnimate(errorIndex)
    return
  }

  const query = questionList.value.map((item) => {
    const data = {
      ...item,
      bankId: props.questionBank.id,
      optionList: item.options,
      answerDTO: {
        singleChoiceAnswer: {
          answer: QuestionType.SINGLE_CHOICE == item.type ? item.answer : '',
        },
        multipleChoiceAnswer: {
          answer: QuestionType.MULTIPLE_CHOICE == item.type ? item.answer : [],
        },
        judgmentAnswer: {
          answer: QuestionType.JUDGMENT == item.type ? item.answer : '',
        },
        fillBlankAnswer: {
          answer: QuestionType.FILL_BLANK == item.type ? item.answer : [],
        },
        essayAnswer: {
          answer: QuestionType.ESSAY == item.type ? item.answer : '',
        },
      },
    }

    if (item.type === QuestionType.FILL_BLANK) {
      delete data.optionList
    }

    return data
  })

  console.log(query, 'query')

  // @ts-ignore
  const res = await addQuestionApi(query)
  if (res.status) {
    ElMessage.success('添加成功')
    _visible.value = false
    isFullScreen.value = false
    questionList.value = []
    emit('refresh', true)
  } else {
    ElMessage.error('添加失败')
  }
}

const questionList = ref<any[]>([])
const indexMap = ref<Record<string, number[]>>({
  1: [],
  2: [],
  3: [],
  4: [],
})
const showQuestionList = (_questionList: any[]) => {
  isFullScreen.value = true
  questionList.value = _questionList
  resetIndexMap()
}

const type = ref<'add' | 'preview'>('add')
onMounted(() => {
  eventbus.$on('previewQuestionBank', (data: any) => {
    showQuestionList(data.list)
    type.value = data.type
    _visible.value = true
  })
})
onBeforeUnmount(() => {
  eventbus.$off('previewQuestionBank')
})

// 简化的跳转到指定题目函数
const handleQuestionItemClick = async (index: number) => {
  if (virtualScrollerRef.value) {
    // 直接滚动，不需要过多等待
    await virtualScrollerRef.value.scrollToItem(index, 'smooth')

    // 短暂等待后添加动画
    setTimeout(() => {
      addAnimate(index)
    }, 300)
  }
}

const addAnimate = (index: number) => {
  const questionItem = document.getElementById(`question-item-${index}`)
  if (!questionItem) return

  console.log('questionItem', questionItem)
  // 清理旧动画并添加新动画
  questionItem.classList.remove('blinking-container')

  // 下一帧添加动画类
  requestAnimationFrame(() => {
    questionItem.classList.add('blinking-container')
  })

  // 2秒后清理
  setTimeout(() => {
    questionItem.classList.remove('blinking-container')
  }, 2000)
}

const resetIndexMap = () => {
  indexMap.value = {
    1: [],
    2: [],
    3: [],
    4: [],
  }
  questionList.value.forEach((item, index) => {
    indexMap.value[item.type].push(index)
  })
}

const handleDelete = (index: number) => {
  questionList.value.splice(index, 1)
  resetIndexMap()
}

const handleDownloadTemplate = () => {
  const a = document.createElement('a')
  a.href = 'https://fusion.qxsjcloud.com:9988/file/题库导入题目模板.xlsx?v=001'
  a.download = '题库导入题目模板.xlsx'
  a.click()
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

<style lang="scss">
/* 闪烁动画 */
.blinking-container {
  &::after {
    content: ' ';
    position: absolute;
    top: -10px;
    left: -10px;
    right: -10px;
    bottom: -10px;
    background: transparent;
    border: 3px solid #ff6b6b;
    border-radius: 15px;
    animation: blink-smooth-v1 2s ease-in-out infinite;
    pointer-events: none;
  }
}
@keyframes blink-smooth-v1 {
  0%,
  100% {
    opacity: 0.3;
    border-color: #ff6b6b;
  }
  25% {
    opacity: 0.7;
    border-color: #ffa500;
  }
  50% {
    opacity: 1;
    border-color: #4ecdc4;
  }
  75% {
    opacity: 0.7;
    border-color: #45b7d1;
  }
}
</style>
