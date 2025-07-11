<template>
  <div class="h-full">
    <div class="title flex items-center">
      <div class="flex w-full">
        <div class="mr-[10px] font-bold whitespace-nowrap">{{ index }} .</div>
        <div class="" v-if="type == 'add'">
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
              <template v-if="appStore.isMobile">[单选题]</template>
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
              单选题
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
          class="float-left ml-[10px] font-bold"
          contenteditable="true"
          @blur="handleSubjectBlur"
          @keydown="handleSubjectKeydown"
        >
          {{ question.title }}
        </div>
      </div>
    </div>
    <div class="options mt-[20px] max-h-[300px] overflow-y-auto">
      <div v-if="question.type == QuestionType.SINGLE_CHOICE">
        <div
          v-for="(option, subIndex) in question.options"
          :key="option.value"
          class="mb-[10px] flex h-[40px] items-center border-b border-(--border-dark) px-[10px]"
          :class="{ 'question-option': type == 'test' }"
          @click="handleOptionClick(option, subIndex)"
        >
          <Radio
            v-model="question.answer"
            :value="option.key"
            label=""
            :disabled="type == 'answer'"
            :class="{
              correct: isCorrect(option),
              error: isError(option),
            }"
          />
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
            <div class="ml-[5px] text-(--text-secondary)">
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
        <span class="text-bold text-(--success-color)">
          {{ getAnswer() }}
        </span>
      </div>
      <div class="analysis mt-[20px] flex text-xs" v-if="type != 'test'">
        <div class="">解析：</div>
        <div
          class="flex-1"
          :contenteditable="type == 'add'"
          @blur="handleAnalysisBlur"
        >
          {{ question.analysis }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CircleCheckFilled, CircleCloseFilled } from '@element-plus/icons-vue'

import { onMounted, ref, watch } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Radio, Select, SelectOption, Tag } from '@monorepo/ui'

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
    if (props.question.type == QuestionType.SINGLE_CHOICE) {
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

const handleOptionBlur = (e: KeyboardEvent, index: number) => {
  const content = e.target?.outerText?.trim() || ''
  props.question.options[index].value = content
}

const handleSubjectKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    e.stopPropagation()
  }
}

const resetOptionKeys = () => {
  if (props.question.options) {
    props.question.options.forEach((option: any, index: number) => {
      option.key = String.fromCharCode(65 + index) // 65 is ASCII for 'A'
    })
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

const handleAnalysisBlur = (e: KeyboardEvent) => {
  const content = e.target?.outerText?.trim() || ''
  props.question.analysis = content
}

const handleRemoveOption = (index: number) => {
  if (props.question.options.length === 1) {
    return
  }
  props.question.options.splice(index, 1)
}

const getAnswer = () => {
  if (props.type == 'answer') {
    return props.question.correctAnswer
  }

  return props.question.answer
}

const handleOptionClick = async (option: any, index: number) => {
  if (props.type == 'test') {
    props.question.answer = option.key

    const query = {
      id: props.question.id,
      type: props.question.type,
      answerDTO: {
        singleChoiceAnswer: {
          answer: props.question.answer,
        },
      },
    }
    await answerApi(query)
  }
}

const isCorrect = (option: any) => {
  if (props.type == 'answer') {
    if (props.question.answer) {
      if (props.question.answer == option.key) {
        if (props.question.correctAnswer == option.key) {
          return true
        }
      }
    }
  }
}

const isError = (option: any) => {
  if (props.type == 'answer') {
    if (props.question.answer) {
      if (props.question.answer == option.key) {
        if (props.question.correctAnswer != option.key) {
          return true
        }
      }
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
  }
}

:deep(.error) {
  .el-radio__inner {
    background-color: var(--error-color) !important;
  }
}
</style>
