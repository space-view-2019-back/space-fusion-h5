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
          class="flex flex-1"
          :class="{
            'items-center': !appStore.isMobile,
          }"
        >
          <div
            class="flex flex-1 font-bold"
            :class="{
              'w-full': appStore.isMobile,
            }"
          >
            <div class="flex items-center">
              <template v-if="appStore.isMobile">[填空题]</template>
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
              填空题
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
          class="ml-[10px] min-w-[100px] flex-1 font-bold"
          contenteditable="true"
          @blur="handleSubjectBlur"
          @keydown="handleSubjectKeydown"
        >
          {{ question.title }}
        </div>
      </div>
    </div>
    <div class="options mt-[20px] max-h-[300px] overflow-y-auto">
      <div v-if="question.type == QuestionType.FILL_BLANK">
        <div
          v-for="(answer, subIndex) in question.answer"
          :key="answer"
          class="mb-[10px] flex h-[40px] items-center border-b border-(--border-dark) px-[10px]"
        >
          <div
            class="editable-box ml-[10px] h-full w-full text-sm leading-[40px]"
            :contenteditable="type == 'add' || type == 'test'"
            @blur="handleAnswerBlur($event, subIndex)"
            @keydown="handleAnswerKeydown($event, subIndex)"
            :data-placeholder="`请输入答案`"
            :class="{
              correct: isCorrect(answer),
              error: isError(answer),
            }"
          >
            {{ answer }}
          </div>

          <div class="w-[110px]" v-if="type == 'add'">
            <div class="flex items-center justify-end">
              <Button
                type="info"
                size="small"
                text
                class="!ml-[5px] !p-[6px]"
                v-if="!subIndex"
                @click="handleAddOption"
              >
                <svg-icon
                  icon-class="add"
                  size="14"
                  color="var(--success-color)"
                />
              </Button>

              <Button
                type="info"
                size="small"
                text
                class="!ml-[5px] !p-[6px]"
                @click="handleRemoveOption(subIndex)"
              >
                <svg-icon
                  icon-class="remove"
                  size="20"
                  color="var(--error-color)"
                />
              </Button>
            </div>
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
          @keydown="handleAnalysisKeydown"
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
    type: 'test' | 'edit' | 'add' | 'answer'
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
    if (props.question.type == QuestionType.FILL_BLANK) {
      if (props.type == 'test' || props.type == 'answer') {
        if (props.question.userAnswer) {
          if (props.question.userAnswer.includes('[')) {
            props.question.answer = JSON.parse(props.question.userAnswer)
          } else {
            props.question.answer = [props.question.userAnswer]
          }
        } else {
          if (Number(props.question.fillBlankGridNum) > 0) {
            props.question.answer = Array(
              Number(props.question.fillBlankGridNum)
            ).fill('')
          } else {
            props.question.answer = ['']
          }
        }

        if (props.type == 'answer') {
          if (props.question.correctAnswer.includes('[')) {
            props.question.correctAnswer = JSON.parse(
              props.question.correctAnswer
            )
          }
        }
      }

      if (!props.question.answer || !Array.isArray(props.question.answer)) {
        props.question.answer = ['']
      }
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

const handleSubjectKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    e.stopPropagation()
  }
}

const handleAnswerBlur = async (e: KeyboardEvent, index: number) => {
  const content = e.target?.outerText?.trim() || ''
  props.question.answer[index] = content

  if (props.type == 'test') {
    const query = {
      id: props.question.id,
      type: props.question.type,
      answerDTO: {
        fillBlankAnswer: {
          answer: props.question.answer,
        },
      },
    }
    await answerApi(query)
  }
}

const handleAnswerKeydown = (e: KeyboardEvent, index: number) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    e.stopPropagation()
  }
}

const handleAnalysisBlur = (e: KeyboardEvent) => {
  const content = e.target?.outerText?.trim() || ''
  props.question.analysis = content
}

const handleAnalysisKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    e.stopPropagation()
  }
}

const handleAddOption = () => {
  props.question.answer.push(`答案${props.question.answer.length + 1}`)
}

const handleRemoveOption = (index: number) => {
  if (props.question.answer.length === 1) {
    return
  }
  props.question.answer.splice(index, 1)
}

const getAnswer = () => {
  if (props.type == 'answer') {
    return props.question.correctAnswer.join('，')
  }

  if (Array.isArray(props.question.answer)) {
    return props.question.answer.join('，')
  }
  return props.question.answer
}

const isCorrect = (answer: string) => {
  if (props.type == 'answer') {
    if (props.question.correctAnswer.includes(answer)) {
      return true
    }
  }
}

const isError = (answer: string) => {
  if (props.type == 'answer') {
    if (!props.question.correctAnswer.includes(answer)) {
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

.editable-box[contenteditable='true']:empty::before {
  content: attr(data-placeholder);
  color: var(--text-placeholder);
  pointer-events: none;
}

:deep(.correct) {
  color: var(--success-color);
}

:deep(.error) {
  color: var(--error-color);
}
</style>
