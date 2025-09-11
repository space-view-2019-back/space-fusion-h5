<template>
  <div class="flex flex-wrap">
    <QuestionSingle
      :type="type"
      :question="question"
      :index="index"
      :id="`question-item-${index - 1}`"
      class="relative"
      v-if="question.type === QuestionType.SINGLE_CHOICE"
      :class="{
        'w-[calc(100%-300px)]': props.type != 'test',
        'w-full': props.type == 'test' || props.type == 'answer',
      }"
    />
    <QuestionSingleMultiple
      :type="type"
      :question="question"
      :index="index"
      :id="`question-item-${index - 1}`"
      class="relative"
      v-if="question.type === QuestionType.MULTIPLE_CHOICE"
      :class="{
        'w-[calc(100%-300px)]': props.type != 'test',
        'w-full': props.type == 'test' || props.type == 'answer',
      }"
    />
    <QuestionFill
      :type="type"
      :question="question"
      :index="index"
      :id="`question-item-${index - 1}`"
      class="relative"
      v-if="question.type === QuestionType.FILL_BLANK"
      :class="{
        'w-[calc(100%-300px)]': props.type != 'test',
        'w-full': props.type == 'test' || props.type == 'answer',
      }"
    />
    <QuestionJudge
      :type="type"
      :question="question"
      :index="index"
      :id="`question-item-${index - 1}`"
      class="relative"
      v-if="question.type === QuestionType.JUDGMENT"
      :class="{
        'w-[calc(100%-300px)]': props.type != 'test',
        'w-full': props.type == 'test' || props.type == 'answer',
      }"
    />
    <div
      class="ml-[40px] w-[250px] rounded-[5px]"
      v-if="type == 'add' || type == 'edit'"
    >
      <Button
        type="info"
        size="small"
        text
        class="!ml-[5px] !p-[6px]"
        @click="handleDelete"
      >
        <svg-icon icon-class="remove" size="20" color="var(--error-color)" />
      </Button>
    </div>

    <ConfirmDialog
      v-model:visible="deleteDialogVisible"
      :confirm-text="`确定`"
      :title="`确定删除【${question.title}】吗？`"
      :confirm-type="`danger`"
      @confirm="deleteQuestion"
      :loading="deleteLoading"
      append-to-body
    />
  </div>
</template>

<script setup lang="ts">
import { defineProps, ref, withDefaults } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, ConfirmDialog } from '@monorepo/ui'

import { deleteQuestionApi } from '@oa/api/exam'
import { QuestionType } from '@oa/views/HumanResources/exam/enum'

import QuestionFill from './QuestionOptions/Fill.vue'
import QuestionJudge from './QuestionOptions/Judge.vue'
import QuestionSingleMultiple from './QuestionOptions/Multiple.vue'
import QuestionSingle from './QuestionOptions/Single.vue'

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
const emit = defineEmits<{
  (e: 'delete', index: number): void
}>()

const handleDelete = async () => {
  deleteDialogVisible.value = true
}

const deleteQuestion = async () => {
  deleteLoading.value = true
  const res = await deleteQuestionApi([props.question.id])
  if (res.status) {
    ElMessage.success('删除成功')
    deleteDialogVisible.value = false
    deleteLoading.value = false
    emit('delete', props.index)
  }
}

const deleteDialogVisible = ref(false)
const deleteLoading = ref(false)
</script>

<style scoped lang="scss"></style>
