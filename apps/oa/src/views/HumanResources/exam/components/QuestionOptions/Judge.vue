<template>
  <div class="h-full">
    <div class="title flex items-center">
      <div class="flex w-full">
        <div class="mr-[10px] font-bold whitespace-nowrap">{{ index }} .</div>
        <div class="flex" v-if="type == 'add'">
          <Select
            v-model="question.type"
            placeholder="请选择题型"
            size="small"
            style="width: 80px"
          >
            <SelectOption :value="QuestionType.SINGLE_CHOICE" label="单选题" />
            <SelectOption
              :value="QuestionType.MULTIPLE_CHOICE"
              label="多选题"
            />
            <SelectOption :value="QuestionType.FILL_BLANK" label="填空题" />
            <SelectOption :value="QuestionType.JUDGMENT" label="判断题" />
          </Select>
        </div>

        <!-- 题干 -->
        <div
          v-if="type == 'test' || type == 'answer'"
          class="flex flex-1 items-center"
          :class="{
            'w-full': appStore.isMobile,
          }"
        >
          <div class="flex flex-1 font-bold">
            <div class="">
              <template v-if="appStore.isMobile">[判断题]</template>
              {{ question.title }}
            </div>

            <div v-if="appStore.isMobile">
              <Tag
                type="info"
                size="small"
                color="var(--border-lighter)"
                class="ml-[10px] !border-none"
                effect="light"
              >
                {{ question.score }} 分
              </Tag>
            </div>
          </div>
          <div
            class="flex justify-end"
            :class="{
              'w-[200px]': !appStore.isMobile,
            }"
            v-if="!appStore.isMobile"
          >
            <Tag
              type="info"
              size="small"
              color="var(--border-lighter)"
              class="!border-none"
              effect="light"
            >
              判断题
            </Tag>
            <Tag
              type="info"
              size="small"
              color="var(--border-lighter)"
              class="ml-[10px] !border-none"
              effect="light"
            >
              {{ question.score }} 分
            </Tag>
          </div>
        </div>
        <div
          v-else
          class="ml-[10px] font-bold"
          contenteditable="true"
          @blur="handleSubjectBlur"
          @keydown="handleSubjectKeydown"
        >
          {{ question.title }}
        </div>
      </div>
    </div>
    <div class="options mt-[20px] max-h-[300px] overflow-y-auto">
      <div v-if="question.type == QuestionType.JUDGMENT">
        <div
          v-for="(option, subIndex) in question.options"
          :key="option.value"
          class="mb-[10px] flex h-[40px] items-center border-b border-(--border-dark) px-[10px]"
          :class="{ 'question-option': type == 'test' }"
          @click="handleOptionClick(option, subIndex)"
        >
          <Radio
            v-model="question.answer"
            label=""
            :value="option.key"
            :disabled="type == 'answer'"
            :class="{
              correct: isCorrect(option),
              error: isError(option),
            }"
          />

          <div v-if="type == 'test'" class="ml-[10px] flex-1">
            {{ option.value }}
          </div>
          <div
            v-else
            class="ml-[10px] w-full"
            :contenteditable="type == 'add'"
            @blur="handleAnswerBlur($event, subIndex)"
          >
            {{ option.value }}
          </div>
        </div>
      </div>
    </div>
    <div
      class="mt-[20px] rounded-[8px] bg-(--form-label) p-[20px]"
      v-if="type != 'test'"
    >
      <div v-if="type == 'answer'" class="flex items-center">
        <div>
          <div
            class="text-bold flex items-center"
            v-if="props.question.isCorrect"
          >
            <el-icon size="16" color="var(--tag-border-success)">
              <CircleCheckFilled />
            </el-icon>
            <div class="ml-[5px]">
              回答正确 ( {{ props.question.score }} 分 )
            </div>
          </div>
          <div class="text-bold flex items-center" v-else>
            <el-icon size="16" color="var(--error-color)">
              <CircleCloseFilled />
            </el-icon>
            <div class="ml-[5px]">回答错误 ( 0 分 )</div>
          </div>
        </div>
      </div>
      <div class="answer mt-[10px] text-xs" v-if="type != 'test'">
        正确答案：
        <span class="text-bold text-(--success-color)">{{ getAnswer() }}</span>
      </div>
      <div class="analysis mt-[20px] flex text-xs" v-if="type != 'test'">
        <div class="">解析：</div>
        <div
          class="flex-1"
          :contenteditable="type == 'add'"
          @blur="handleAnalysisBlur"
        >
          {{ question.analysis || '-' }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CircleCheckFilled, CircleCloseFilled } from '@element-plus/icons-vue'

import { ref, watch } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  Checkbox,
  Input,
  Radio,
  Select,
  SelectOption,
  Tag,
} from '@monorepo/ui'

import { answerApi } from '@/api/exam'
import { useAppStore } from '@/store/modules/app'
import { QuestionType } from '@/views/HumanResources/exam/enum'

const props = withDefaults(
  defineProps<{
    type: 'add' | 'edit' | 'test' | 'answer'
    question?: any
    index?: number
  }>(),
  {
    type: 'add',
    question: () => ({}),
    index: 1,
  }
)

const appStore = useAppStore()

watch(
  [() => props.question.type],
  () => {
    if (props.question.type == QuestionType.JUDGMENT) {
      if (props.type == 'test' || props.type == 'answer') {
        if (props.question.userAnswer) {
          props.question.answer = props.question.userAnswer
        } else {
          props.question.answer = ''
        }

        if (props.question.options.includes('[')) {
          props.question.options = JSON.parse(props.question.options)
        }

        return
      }

      if (typeof props.question.answer != 'string') {
        props.question.answer = ''
      }

      props.question.options = [
        {
          key: 'A',
          value: '正确',
        },
        {
          key: 'B',
          value: '错误',
        },
      ]
    }
  },
  {
    deep: true,
    immediate: true,
  }
)

const handleSubjectBlur = (e: KeyboardEvent) => {
  const content = e.target?.outerText?.trim() || ''
  props.question.title = content
}

const handleAnswerBlur = (e: KeyboardEvent, index: number) => {
  const content = e.target?.outerText?.trim() || ''
  props.question.options[index].value = content
}

const handleAnalysisBlur = (e: KeyboardEvent) => {
  const content = e.target?.outerText?.trim() || ''
  props.question.analysis = content
}

const handleSubjectKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    e.stopPropagation()
  }
}

const getAnswer = () => {
  if (props.type == 'answer') {
    return props.question.correctAnswer
  }

  return props.question.options?.find(
    (option: any) => option.key === props.question.answer
  )?.value
}

const handleOptionClick = async (option: any, index: number) => {
  if (props.type == 'test') {
    props.question.answer = option.key

    const query = {
      id: props.question.id,
      type: props.question.type,
      answerDTO: {
        judgmentAnswer: {
          answer: props.question.answer,
        },
      },
    }
    await answerApi(query)
  }
}

const isCorrect = (option: any) => {
  if (props.type == 'answer') {
    if (
      props.question.correctAnswer == option.key &&
      props.question.answer == option.key
    ) {
      return true
    }
  }
}

const isError = (option: any) => {
  if (props.type == 'answer' && props.question.answer) {
    if (
      props.question.correctAnswer != option.key &&
      props.question.answer == option.key
    ) {
      return true
    }
  }
}
</script>

<style scoped lang="scss">
:deep(.el-radio) {
  height: 100%;
  margin-right: 0;

  .el-radio__label {
    display: none;
  }
}

.options {
  .question-option {
    &:hover {
      border-radius: 8px;
      cursor: pointer;
      background-color: var(--border-lighter);
    }
  }
}

:deep(.correct) {
  .el-radio__inner {
    background-color: var(--success-color) !important;

    &::after {
      height: 4px;
      left: 50%;
      position: absolute;
      top: 50%;
      transform: translate(-50%, -50%);
      transition: transform 0.15s ease-in;
      width: 4px;
    }
  }
}

:deep(.error) {
  .el-radio__inner {
    background-color: var(--error-color) !important;
  }
}
</style>
