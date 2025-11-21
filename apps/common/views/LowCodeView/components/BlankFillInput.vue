<template>
  <div class="blank-fill-container">
    <!-- 模板编辑模式：用于设置题目 -->
    <div v-if="mode === 'template'" class="template-mode">
      <Textarea
        v-model="templateText"
        :rows="6"
        placeholder="请输入题目模板，使用 {blank:1}、{blank:2} 标记填空位置"
        @blur="handleTemplateChange"
      />
      <div class="template-info mt-2">
        <Tag v-if="parseResult.isValid" type="success" size="small">
          有效模板：{{ parseResult.blanks.length }} 个填空
        </Tag>
        <Tag v-else type="danger" size="small">模板错误</Tag>
        <div v-if="parseResult.errors.length > 0" class="errors mt-2">
          <div
            v-for="(error, index) in parseResult.errors"
            :key="index"
            class="error-item text-sm text-red-500"
          >
            {{ error }}
          </div>
        </div>
      </div>
    </div>

    <!-- 答题模式：用户填写答案 -->
    <div v-else-if="mode === 'answer'" class="answer-mode">
      <!-- PC端：内联显示 -->
      <div class="blank-question-inline">
        <template v-for="(segment, index) in templateSegments" :key="index">
          <!-- 静态文本（不可编辑） -->
          <span v-if="segment.type === 'text'" class="text-segment">
            {{ segment.content }}
          </span>
          <!-- 填空输入框（可编辑） -->
          <span
            v-else-if="segment.type === 'blank' && segment.index !== undefined"
            class="blank-input-wrapper"
          >
            <Input
              v-model="answers[segment.index]"
              class="blank-input-inline"
              placeholder="___"
              :disabled="disabled"
              :style="{ width: getInputWidth(segment.index) }"
              @input="handleAnswerChange"
            />
          </span>
        </template>
      </div>

      <!-- 移动端：分离显示 -->
      <!-- <div v-else class="mobile-mode">
        <div class="question-text mb-4">
          {{ templateTextWithPlaceholders }}
        </div>
        <div class="mobile-inputs">
          <div
            v-for="(blank, index) in parseResult.blanks"
            :key="index"
            class="input-item mb-3"
          >
            <div class="input-label mb-1 text-sm text-gray-600">
              第 {{ index + 1 }} 个填空：
            </div>
            <Input
              v-model="answers[index]"
              placeholder="请填写答案"
              @input="handleAnswerChange"
            />
          </div>
        </div>
      </div> -->
    </div>

    <!-- 查看模式：显示已填写的答案（只读） -->
    <div v-else-if="mode === 'view'" class="view-mode">
      <div class="blank-result">
        <template v-for="(segment, index) in templateSegments" :key="index">
          <div class="blank-result-item">
            <span v-if="segment.type === 'text'" class="text-segment">
              {{ segment.content }}
            </span>
            <span
              v-else-if="
                segment.type === 'blank' && segment.index !== undefined
              "
              class="blank-answer"
              :class="{
                filled: answers[segment.index],
                empty: !answers[segment.index],
              }"
            >
              {{ answers[segment.index] || '_____' }}
            </span>
          </div>
        </template>
      </div>
      <div v-if="showStats" class="stats mt-3">
        <Tag :type="validation.isValid ? 'success' : 'warning'" size="small">
          完成度：{{ validation.completionRate.toFixed(0) }}%
        </Tag>
        <Tag v-if="validation.isValid" type="success" size="small" class="ml-2">
          全部完成
        </Tag>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import {
  ElInput as Input,
  ElTag as Tag,
  ElInput as Textarea,
} from 'element-plus'

import { useAppStore } from '../../../store/modules/app'
import { parseBlankTemplate } from '../hooks'

interface Props {
  // 支持两种绑定方式：
  // 1. 完整对象：modelValue = { template: string, answers: string[] }
  // 2. 分离绑定：template prop + modelValue = string[]
  modelValue?:
    | {
        template: string
        answers: string[]
      }
    | string[]
  template?: string // 独立的题目模板（优先级高于 modelValue.template）
  mode?: 'template' | 'answer' | 'view' // 模板编辑/答题/查看
  disabled?: boolean
  showStats?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'answer',
  disabled: false,
  showStats: false,
})

const emit = defineEmits(['update:modelValue', 'change', 'blankFillChange'])

const appStore = useAppStore()

// 智能获取 template 和 answers
const getTemplateFromProps = () => {
  // 优先使用独立的 template prop
  if (props.template) {
    return props.template
  }
  // 否则从 modelValue 对象中获取
  if (props.modelValue && !Array.isArray(props.modelValue)) {
    return props.modelValue.template || ''
  }
  return ''
}

const getAnswersFromProps = () => {
  // 如果 modelValue 是数组
  if (Array.isArray(props.modelValue)) {
    // 如果是空数组或者数组长度不匹配，需要后续初始化
    return props.modelValue
  }
  // 否则从 modelValue 对象中获取
  if (props.modelValue && !Array.isArray(props.modelValue)) {
    return props.modelValue.answers || []
  }
  return []
}

const templateText = ref(getTemplateFromProps())
const answers = ref<string[]>(getAnswersFromProps())

// 解析模板
const parseResult = computed(() => {
  return parseBlankTemplate(templateText.value)
})

// 校验答案
const validation = computed(() => {
  if (!parseResult.value.isValid) {
    return {
      isValid: false,
      errors: ['模板无效'],
      completionRate: 0,
    }
  }

  const blankCount = parseResult.value.blanks.length
  const filledCount = answers.value.filter((a) => a && a.trim() !== '').length
  const completionRate = (filledCount / blankCount) * 100

  const errors: string[] = []
  answers.value.forEach((answer, index) => {
    if (!answer || answer.trim() === '') {
      errors.push(`第 ${index + 1} 个填空未填写`)
    }
  })

  return {
    isValid: errors.length === 0,
    errors,
    completionRate,
  }
})

// 将模板拆分成文本段和填空段（关键：避免用户删除题目）
interface TemplateSegment {
  type: 'text' | 'blank'
  content?: string
  index?: number
}

const templateSegments = computed<TemplateSegment[]>(() => {
  if (!parseResult.value.isValid) {
    return [{ type: 'text', content: '模板格式错误' }]
  }

  const segments: TemplateSegment[] = []
  let lastPosition = 0

  parseResult.value.blanks.forEach((blank, index) => {
    // 添加填空前的文本
    if (blank.position > lastPosition) {
      segments.push({
        type: 'text',
        content: templateText.value.substring(lastPosition, blank.position),
      })
    }

    // 添加填空占位
    segments.push({
      type: 'blank',
      // index: blank.index - 1,
      index,
    })

    lastPosition = blank.position + blank.placeholder.length
  })

  // 添加最后的文本
  if (lastPosition < templateText.value.length) {
    segments.push({
      type: 'text',
      content: templateText.value.substring(lastPosition),
    })
  }

  return segments
})

// 移动端显示：将 {blank:n} 替换为 [n]
const templateTextWithPlaceholders = computed(() => {
  let text = templateText.value
  parseResult.value.blanks.forEach((blank) => {
    text = text.replace(blank.placeholder, `[${blank.index}]`)
  })
  return text
})

// 动态计算输入框宽度
const getInputWidth = (index: number) => {
  const answer = answers.value[index] || ''
  const length = answer.length

  // 如果没有内容，使用最小宽度（能容纳占位符）
  if (length === 0) {
    return '60px'
  }

  // 根据内容长度动态计算宽度
  // 每个字符大约 14px（中文）或 8px（英文），这里取平均值 10px
  // 加上内边距 24px
  const charWidth = 10
  const padding = 24
  const calculatedWidth = Math.max(60, length * charWidth + padding)

  // 设置合理的最大宽度，确保不会超出容器
  // 使用百分比确保响应式，同时限制绝对最大值
  const maxWidth = 300
  return `${Math.min(calculatedWidth, maxWidth)}px`
}

// // 解析模板函数
// function parseBlankTemplate(template: string) {
//   const blankRegex = /\{blank:(\d+)\}/g
//   const blanks: BlankInfo[] = []
//   const errors: string[] = []
//   let match

//   while ((match = blankRegex.exec(template)) !== null) {
//     blanks.push({
//       index: parseInt(match[1]),
//       position: match.index,
//       placeholder: match[0],
//     })
//   }

//   if (blanks.length === 0) {
//     errors.push('模板中没有找到填空位置，请使用 {blank:1}、{blank:2} 标记')
//   }

//   // 检查编号连续性
//   const indices = blanks.map((b) => b.index).sort((a, b) => a - b)
//   for (let i = 0; i < indices.length; i++) {
//     if (indices[i] !== i + 1) {
//       errors.push(`填空编号不连续，期望 ${i + 1}，实际 ${indices[i]}`)
//       break
//     }
//   }

//   // 检查重复
//   const uniqueIndices = new Set(indices)
//   if (uniqueIndices.size !== indices.length) {
//     errors.push('存在重复的填空编号')
//   }

//   return {
//     isValid: errors.length === 0,
//     blanks: blanks.sort((a, b) => a.index - b.index),
//     errors,
//   }
// }

// 模板变化处理
const handleTemplateChange = () => {
  if (parseResult.value.isValid) {
    // 重置答案数组
    answers.value = new Array(parseResult.value.blanks.length).fill('')
    emitChange()
  }
}

// 答案变化处理
const handleAnswerChange = () => {
  emitChange()
}

// 发送变化事件
const emitChange = () => {
  // 如果使用独立的 template prop，只 emit answers 数组
  if (props.template) {
    emit('update:modelValue', answers.value)
    emit('blankFillChange', {
      template: templateText.value,
      answers: answers.value,
      validation: validation.value,
    })
  } else {
    // 否则 emit 完整对象
    const data = {
      template: templateText.value,
      answers: answers.value,
    }
    emit('update:modelValue', data)
    emit('change', { data, validation: validation.value })
  }
}

// 初始化答案数组：如果 modelValue 是空字符串、空数组或长度不匹配，自动生成答案数组
const initializeAnswers = () => {
  const blankCount = parseResult.value.blanks.length

  // 如果模板无效或没有填空，不初始化
  if (!parseResult.value.isValid || blankCount === 0) {
    return
  }

  // 检查是否需要初始化
  let needsInit = false

  if (!props.modelValue) {
    // modelValue 是 undefined 或 null
    needsInit = true
  } else if (Array.isArray(props.modelValue)) {
    // modelValue 是数组：如果是空数组或长度不匹配，需要初始化
    needsInit =
      props.modelValue.length === 0 || props.modelValue.length !== blankCount
  } else if (typeof props.modelValue === 'object') {
    // modelValue 是对象：检查 answers 是否为空或长度不匹配
    const modelAnswers = props.modelValue.answers || []
    needsInit = modelAnswers.length === 0 || modelAnswers.length !== blankCount
  }
  // 如果 answers 本身长度不匹配也需要初始化
  if (answers.value.length !== blankCount) {
    needsInit = true
  }

  if (needsInit) {
    // 生成空答案数组
    answers.value = new Array(blankCount).fill('')
    // 立即发送更新事件，确保父组件同步
    emitChange()
  }
}

// 在模板解析后初始化答案
watch(
  () => parseResult.value,
  () => {
    initializeAnswers()
  },
  { immediate: true }
)

// 监听外部数据变化
watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal) {
      if (Array.isArray(newVal)) {
        // modelValue 是数组，只更新 answers
        answers.value = newVal
      } else {
        // modelValue 是对象，更新 template 和 answers
        if (!props.template) {
          templateText.value = newVal.template || ''
        }
        answers.value = newVal.answers || []
      }
    }
  },
  { deep: true }
)

// 监听独立的 template prop 变化
watch(
  () => props.template,
  (newVal) => {
    if (newVal !== undefined) {
      templateText.value = newVal
    }
  }
)

// 监听 blanks 数量变化，调整 answers 数组
watch(
  () => parseResult.value.blanks.length,
  (newLength) => {
    if (answers.value.length !== newLength) {
      const oldAnswers = [...answers.value]
      answers.value = new Array(newLength).fill('')
      // 保留已有的答案
      oldAnswers.forEach((answer, index) => {
        if (index < newLength) {
          answers.value[index] = answer
        }
      })
    }
  }
)

// 暴露校验方法
defineExpose({
  validate: () => validation.value,
  getData: () => ({
    template: templateText.value,
    answers: answers.value,
  }),
})
</script>

<style scoped lang="scss">
.blank-fill-container {
  width: 100%;

  .template-mode {
    .template-info {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;

      .errors {
        width: 100%;
        padding: 8px;
        background-color: #fef0f0;
        border-radius: 4px;

        .error-item {
          line-height: 1.5;
        }
      }
    }
  }

  .answer-mode {
    .blank-question-inline {
      line-height: 2;
      font-size: 14px;
      word-wrap: break-word;
      word-break: break-word;

      .text-segment {
        display: inline;
        white-space: pre-wrap;
        word-break: break-word;
      }

      .blank-input-wrapper {
        display: inline-block;
        vertical-align: baseline;
        margin: 0 2px;
      }

      .blank-input-inline {
        display: inline-block;
        vertical-align: baseline;
        transition: width 0.2s ease;

        :deep(.el-input__wrapper) {
          border: none;
          border-bottom: 1px solid var(--border-base);
          border-radius: 0;
          background-color: var(--fill-darker);
          box-shadow: none;
          padding: 2px 8px;

          &:hover,
          &.is-focus {
            border-bottom-color: var(--primary-color);
            background-color: var(--fill-lighter);
          }
        }

        :deep(.el-input__inner) {
          text-align: center;
        }
      }
    }

    .mobile-mode {
      .question-text {
        line-height: 1.8;
        font-size: 14px;
        color: var(--text-primary);
        white-space: pre-wrap;
        word-break: break-word;
      }

      .mobile-inputs {
        .input-item {
          .input-label {
            font-weight: 500;
          }
        }
      }
    }
  }

  .view-mode {
    .blank-result {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px;
      line-height: 2;
      font-size: 14px;

      .blank-result-item {
        display: flex;
        align-items: center;
        gap: 4px;
        height: 100%;
      }

      .text-segment {
        white-space: pre-wrap;
        word-break: break-word;
      }

      .blank-answer {
        display: inline-block;
        padding: 2px 8px;
        border-radius: 2px;
        font-weight: 500;

        &.filled {
          color: var(--primary-color);
          background-color: var(--primary-color-light);
        }

        &.empty {
          color: var(--text-placeholder);
        }
      }
    }

    .stats {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
  }
}
</style>
