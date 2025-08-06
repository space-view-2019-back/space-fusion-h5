<template>
  <div class="h-full w-full">
    <div class="flex h-full w-full">
      <div
        class="w-[300px] items-start overflow-y-auto rounded-[12px] bg-(--fill-base) p-[10px]"
        v-if="!appStore.isMobile"
      >
        <div v-if="indexMap[QuestionType.SINGLE_CHOICE].length">
          <div class="flex">
            <div class="">单选题</div>
            <div class="ml-[10px] text-(--text-placeholder)">
              共{{ indexMap[QuestionType.SINGLE_CHOICE].length }}题
            </div>
          </div>

          <div
            v-for="item in indexMap[QuestionType.SINGLE_CHOICE]"
            :key="item"
            class="mt-[10px] mr-[10px] mb-[10px] inline-block h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full border border-(--border-dark) text-center leading-[28px]"
            @click="handleQuestionItemClick(item)"
            :class="[getQuestionItemClass(item, QuestionType.SINGLE_CHOICE)]"
            style="user-select: none"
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
            class="user-select-none mt-[10px] mr-[10px] mb-[10px] inline-block h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full border border-(--border-dark) text-center leading-[28px]"
            @click="handleQuestionItemClick(item)"
            :class="[getQuestionItemClass(item, QuestionType.MULTIPLE_CHOICE)]"
            style="user-select: none"
          >
            {{ item + 1 }}
          </div>
        </div>
        <div class="mt-[20px]" v-if="indexMap[QuestionType.JUDGMENT].length">
          <div class="flex">
            <div class="">判断题</div>
            <div class="ml-[10px] text-(--text-placeholder)">
              共{{ indexMap[QuestionType.JUDGMENT].length }}题
            </div>
          </div>

          <div
            v-for="item in indexMap[QuestionType.JUDGMENT]"
            :key="item"
            class="user-select-none mt-[10px] mr-[10px] mb-[10px] inline-block h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full border border-(--border-dark) text-center leading-[28px]"
            @click="handleQuestionItemClick(item)"
            :class="[getQuestionItemClass(item, QuestionType.JUDGMENT)]"
            style="user-select: none"
          >
            {{ item + 1 }}
          </div>
        </div>
        <div class="mt-[20px]" v-if="indexMap[QuestionType.FILL_BLANK].length">
          <div class="flex">
            <div class="">填空题</div>
            <div class="ml-[10px] text-(--text-placeholder)">
              共{{ indexMap[QuestionType.FILL_BLANK].length }}题
            </div>
          </div>

          <div
            v-for="item in indexMap[QuestionType.FILL_BLANK]"
            :key="item"
            class="user-select-none mt-[10px] mr-[10px] mb-[10px] inline-block h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full border border-(--border-dark) text-center leading-[28px]"
            @click="handleQuestionItemClick(item)"
            :class="[getQuestionItemClass(item, QuestionType.FILL_BLANK)]"
            style="user-select: none"
          >
            {{ item + 1 }}
          </div>
        </div>
      </div>

      <div
        class="h-full flex-1 overflow-y-auto rounded-[12px] bg-(--fill-base) p-[20px]"
        :class="{
          'ml-[20px]': !appStore.isMobile,
        }"
      >
        <QuestionItem
          class="relative mb-[100px] w-full"
          :question="item"
          v-for="(item, index) in questionList"
          :key="index"
          :index="index + 1"
          :id="`question-item-${index}`"
          @delete="handleDelete(index)"
          :type="type"
        />
      </div>

      <!-- 时间 | 提交 -->
      <div
        class="ml-[20px] h-auto text-center"
        v-if="type == 'test' && !appStore.isMobile"
        :class="{
          'w-[300px]': !appStore.isMobile,
        }"
      >
        <!-- 计时 -->
        <div class="rounded-[12px] bg-(--fill-base) p-[20px]">
          <div class="time-container py-[5px] text-(--text-regular)">
            <span>剩余时间：</span>
            <span>{{ h }}</span>
            <span class="mx-[10px]">:</span>
            <span>{{ m }}</span>
            <span class="mx-[10px]">:</span>
            <span>{{ r }}</span>
          </div>
          <!-- 提交 -->
          <div class="mt-[10px]">
            <Button
              type="primary"
              class="w-full"
              @click="handleSubmitDialogVisible"
            >
              交卷
            </Button>
          </div>
        </div>
      </div>
    </div>

    <ConfirmDialog
      v-model:visible="submitDialogVisible"
      :confirm-text="`确定`"
      :title="`确定交卷吗？`"
      :confirm-type="`primary`"
      @confirm="handleSubmit"
      :loading="deleteLoading"
      :isMobile="appStore.isMobile"
      append-to-body
    />
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  defineEmits,
  defineExpose,
  defineProps,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  withDefaults,
} from 'vue'

import { ElMessage } from 'element-plus'

import { Button, ConfirmDialog } from '@monorepo/ui'

import { submitExamApi } from '@/api/exam'
import { useAppStore } from '@/store/modules/app'
import { QuestionType } from '@/views/HumanResources/exam/enum'

import QuestionItem from './QuestionItem.vue'

const props = withDefaults(
  defineProps<{
    questionList: any[]
    type: 'test' | 'edit' | 'add' | 'answer'
    examId?: string
    data?: any
  }>(),
  {
    questionList: () => [],
    type: 'test',
    examId: '',
    data: () => ({}),
  }
)

const emit = defineEmits(['submit'])

const appStore = useAppStore()

const indexMap = ref<Record<string, number[]>>({
  1: [],
  2: [],
  3: [],
  4: [],
})

const resetIndexMap = () => {
  indexMap.value = {
    1: [],
    2: [],
    3: [],
    4: [],
  }
  props.questionList.forEach((item, index) => {
    indexMap.value[item.type].push(index)
  })
}

const handleQuestionItemClick = (index: number) => {
  const questionItem = document.getElementById(`question-item-${index}`)
  questionItem?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

const handleDelete = (index: number) => {
  props.questionList.splice(index, 1)
  resetIndexMap()
}

/**
 * 检查是否所有题目都已作答
 */
const checkedFullAnswer = () => {
  return props.questionList.findIndex((e, index) => {
    if (!getQuestionItemClass(index, e.type)) {
      return true
    }
  })
}

watch(
  [() => props.questionList],
  () => {
    resetIndexMap()

    console.log(props.questionList, '----------------')
  },
  {
    deep: true,
    immediate: true,
  }
)

const time = ref(7200) // 2 hours in seconds
let timer: number | null = null

const h = ref()
const m = ref()
const r = ref()
const formatTime = (seconds: number) => {
  h.value = Math.floor(seconds / 3600)
  m.value = Math.floor((seconds % 3600) / 60)
  r.value = seconds % 60

  h.value = String(h.value).padStart(2, '0')
  m.value = String(m.value).padStart(2, '0')
  r.value = String(Number(r.value).toFixed(0)).padStart(2, '0')
}

onMounted(() => {
  if (props.data.userExamStartTime) {
    const userExamStartTime = new Date(props.data.userExamStartTime)
    const now = new Date()
    const duration = now.getTime() - userExamStartTime.getTime()
    time.value = props.data.duration - duration / 1000
  }

  formatTime(time.value)
  timer = setInterval(() => {
    if (time.value > 0) {
      time.value--
      formatTime(time.value)
    } else {
      if (timer) {
        clearInterval(timer)
        timer = null
      }
      handleSubmit(true)
    }
  }, 1000)
})

onBeforeUnmount(() => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
})

const handleSubmit = async (init?: boolean) => {
  const index = checkedFullAnswer()
  if (index != -1) {
    if (!init) {
      ElMessage.error(`第${index + 1}题未作答`)
    }

    submitDialogVisible.value = false
    handleQuestionItemClick(index)
    return
  }
  if (!props.examId) {
    return
  }
  try {
    deleteLoading.value = true
    const res = await submitExamApi(props.examId)
    if (res.code === 200) {
      ElMessage.success('交卷成功')
      submitDialogVisible.value = false
      emit('submit')
    }
  } catch (error) {
    ElMessage.error('交卷失败')
  } finally {
    deleteLoading.value = false
  }
}

const submitDialogVisible = ref(false)
const deleteLoading = ref(false)

const handleSubmitDialogVisible = () => {
  submitDialogVisible.value = true
}

const getQuestionItemClass = (index: number, questionType: number) => {
  if (props.type == 'test') {
    if (questionType == QuestionType.SINGLE_CHOICE) {
      return props.questionList[index].answer
        ? 'bg-(--el-color-primary) text-white'
        : ''
    }
    if (questionType == QuestionType.MULTIPLE_CHOICE) {
      return props.questionList[index].answer?.length
        ? 'bg-(--el-color-primary) text-white'
        : ''
    }
    if (questionType == QuestionType.JUDGMENT) {
      return props.questionList[index].answer
        ? 'bg-(--el-color-primary) text-white'
        : ''
    }
    if (questionType == QuestionType.FILL_BLANK) {
      return props.questionList[index].answer?.some((item: string) => {
        return item.trim()
      })
        ? 'bg-(--el-color-primary) text-white'
        : ''
    }
  }
  if (props.type == 'answer') {
    return props.questionList[index].isCorrect
      ? '!bg-(--tag-border-success) text-white'
      : '!bg-(--error-color) text-white'
  }
  return ''
}

defineExpose({
  submitDialogVisible,
})
</script>

<style scoped lang="scss">
.time-container {
  font-size: 20px;
}
</style>
