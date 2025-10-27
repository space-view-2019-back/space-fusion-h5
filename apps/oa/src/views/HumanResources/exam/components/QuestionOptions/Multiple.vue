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
              <template v-if="appStore.isMobile">[多选题]</template>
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
            class="flex w-[200px] justify-end"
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
              多选题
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
          @focus="handleSubjectFocus"
          @keydown="handleSubjectKeydown"
        >
          {{ question.title }}
        </div>
      </div>
    </div>
    <div class="options mt-[20px] max-h-[300px] overflow-y-auto">
      <div v-if="question.type == QuestionType.MULTIPLE_CHOICE">
        <el-checkbox-group v-model="question.answer">
          <div
            v-for="(option, subIndex) in question.options"
            :key="option.value"
            class="mb-[10px] flex h-[40px] items-center border-b border-(--border-dark) px-[10px]"
            :class="{ 'question-option': type == 'test' }"
            @click="handleOptionClick(option, subIndex)"
          >
            <Checkbox
              label=""
              :value="option.key"
              :disabled="type == 'answer'"
              :class="{
                correct: isCorrect(option),
                error: isError(option),
              }"
              @click="handleOptionClick(option, subIndex)"
            />
            <!-- <span class="text-sm text-red-500">{{ type }}</span> -->
            <div class="ml-[10px] flex h-full w-full text-sm leading-[40px]">
              <div>{{ option.key }}</div>

              <div
                v-if="type == 'test' || type == 'answer'"
                class="ml-[10px] flex-1"
              >
                {{ option.value }}
              </div>
              <div
                v-else
                class="ml-[10px] flex-1"
                contenteditable="true"
                @blur="handleOptionBlur($event, subIndex)"
                @focus="handleOptionFocus($event, subIndex)"
                @keydown="handleOptionKeydown($event, subIndex)"
              >
                {{ option.value }}
              </div>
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
        </el-checkbox-group>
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
import { answerApi } from '@oa/api/exam'
import { useAppStore } from '@oa/store'
import { QuestionType } from '@oa/views/HumanResources/exam/enum'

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

const appStore = useAppStore()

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

watch(
  [() => props.question.type],
  () => {
    if (props.question.type == QuestionType.MULTIPLE_CHOICE) {
      if (props.type == 'test' || props.type == 'answer') {
        if (props.question.userAnswer) {
          if (props.question.userAnswer.includes('[')) {
            props.question.answer = JSON.parse(props.question.userAnswer)
          } else {
            props.question.answer = [props.question.userAnswer]
          }
        } else {
          props.question.answer = []
        }

        if (props.question.options.includes('[')) {
          props.question.options = JSON.parse(props.question.options)
        }

        if (props.type == 'answer') {
          if (props.question.correctAnswer.includes('[')) {
            props.question.correctAnswer = JSON.parse(
              props.question.correctAnswer
            )
          }
        }

        return
      }

      // 判断字符串是否是A-Z
      if (typeof props.question.answer === 'string') {
        props.question.answer = []
      }

      // const isLetter = /^[A-Z]+$/.test(props.question.answer)
      // if (!isLetter) {
      //   props.question.answer = []
      // }

      // if (typeof props.question.answer === 'string') {
      //   props.question.answer = []
      // }
      // if (props.question.options.length == 0) {
      //   const letter = String.fromCharCode(65 + props.question.options.length) // 65 is ASCII for 'A'
      //   props.question.options.push({
      //     key: letter,
      //     value: `选项${letter}`,
      //   })
      // }
    }
  },
  {
    deep: true,
    immediate: true,
  }
)

const resetOptionKeys = () => {
  if (props.question.options) {
    props.question.options.forEach((option, index) => {
      option.key = String.fromCharCode(65 + index) // 65 is ASCII for 'A'
    })
  }
}

const handleOptionBlur = (e: KeyboardEvent, index: number) => {
  console.log('handleOptionBlur')
  const content = e.target?.outerText?.trim() || ''
  props.question.options[index].value = content
}

const handleAnalysisBlur = (e: KeyboardEvent) => {
  console.log('handleAnalysisBlur')
  const content = e.target?.outerText?.trim() || ''
  props.question.analysis = content
}

const handleOptionFocus = () => {
  console.log('handleOptionFocus')
}

const handleOptionKeydown = (e: KeyboardEvent, index: number) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    e.stopPropagation()
  }
}

const handleSubjectBlur = (e: KeyboardEvent) => {
  const content = e.target?.outerText?.trim() || ''
  props.question.title = content
}

const handleSubjectFocus = () => {
  console.log('handleSubjectFocus')
}

const handleSubjectKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    e.stopPropagation()
  }
}

const handleAddOption = () => {
  const letter = String.fromCharCode(65 + props.question.options.length) // 65 is ASCII for 'A'
  props.question.options.push({
    key: letter,
    value: `选项${letter}`,
  })

  resetOptionKeys()
}

const handleRemoveOption = (index: number) => {
  if (props.question.options.length === 1) {
    return
  }

  // 如果删除的选项是答案，则删除答案
  if (props.question.answer.includes(props.question.options[index].key)) {
    props.question.answer = props.question.answer.filter(
      (item: string) => item !== props.question.options[index].key
    )
  }
  props.question.options.splice(index, 1)
}

const getAnswer = () => {
  if (props.type == 'answer') {
    if (Array.isArray(props.question.correctAnswer)) {
      return props.question.correctAnswer.join(',')
    }
    return props.question.correctAnswer
  }

  if (Array.isArray(props.question.answer)) {
    return props.question.answer.join(',')
  }
  return props.question.answer
}

const handleOptionClick = async (option: any, index: number) => {
  if (props.type == 'add') {
    if (props.question.answer.includes(option.key)) {
      props.question.answer = props.question.answer.filter(
        (item: string) => item !== option.key
      )
    } else {
      props.question.answer.push(option.key)
    }
    return
  }

  if (props.type == 'test') {
    if (!props.question.answer) return
    if (props.question.answer.includes(option.key)) {
      props.question.answer = props.question.answer.filter(
        (item: string) => item !== option.key
      )
    } else {
      props.question.answer.push(option.key)
    }

    const query = {
      id: props.question.id,
      type: props.question.type,
      answerDTO: {
        multipleChoiceAnswer: {
          answer: props.question.answer,
        },
      },
    }
    await answerApi(query)
  }
}

const isCorrect = (row: any) => {
  if (props.type == 'answer') {
    if (
      Array.isArray(props.question.correctAnswer) &&
      Array.isArray(props.question.answer)
    ) {
      // if (props.question.answer.includes(row.key)) {
      if (props.question.correctAnswer.includes(row.key)) {
        return true
      }
      // }
      return false
    }
    return false
  }
}

const isError = (row: any) => {
  if (props.type == 'answer') {
    if (
      Array.isArray(props.question.correctAnswer) &&
      Array.isArray(props.question.answer)
    ) {
      if (props.question.answer.includes(row.key)) {
        if (!props.question.correctAnswer.includes(row.key)) {
          return true
        }
      }

      // else if (props.question.correctAnswer.includes(row.key)) {
      //   return true
      // }
      return false
    }
    return false
  }
}
</script>

<style scoped lang="scss">
:deep(.el-checkbox) {
  pointer-events: none;
}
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
  color: var(--success-color);

  .el-checkbox__inner {
    border-color: var(--success-color) !important;

    &::after {
      border-color: var(--success-color) !important;
    }
  }
}

:deep(.error) {
  .el-checkbox__inner {
    border-color: var(--error-color) !important;

    &::after {
      border-color: var(--error-color) !important;
    }
  }
}
</style>
