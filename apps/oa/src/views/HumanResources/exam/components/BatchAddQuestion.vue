<template>
  <div>
    <Upload
      v-if="!file"
      :showActionButtons="true"
      :drag="true"
      :auto-upload="false"
      @change="handleChange"
    />

    <div
      v-else
      class="flex min-h-[180px] w-full cursor-no-drop items-center justify-center border border-dashed border-(--border-dark) bg-(--fill-base) text-(--el-color-primary)"
    >
      {{ file.name }}
      <el-icon class="ml-[10px] animate-spin"><Loading /></el-icon>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Loading } from '@element-plus/icons-vue'

import { defineEmits, ref } from 'vue'

import { Upload } from '@monorepo/ui'

import { uploadExcelApi } from '@oa/api/exam'
import { QuestionType } from '@oa/views/HumanResources/exam/enum'

const emit = defineEmits(['showLoading', 'showQuestionList'])

const questionList = ref<any[]>([])

const file = ref()
const handleChange = (_file: any) => {
  //   emit('showLoading')
  console.log(_file, '_file')

  file.value = _file
  uploadExcelApi(_file.raw)
    .then((res) => {
      questionList.value = []
      console.log(res, 'res')
      file.value = null
      if (res.status) {
        res.info.forEach((item) => {
          // 单选
          if (item.type === QuestionType.SINGLE_CHOICE) {
            let options = item.options
            if (item.options.includes('[')) {
              options = JSON.parse(item.options)
            }
            questionList.value.push({
              ...item,
              options: options,
            })
          }
          // 多选
          if (item.type === QuestionType.MULTIPLE_CHOICE) {
            let options = item.options
            let answer = item.answer
            if (item.options.includes('[')) {
              options = JSON.parse(item.options)
            }

            if (item.answer.includes('[')) {
              answer = JSON.parse(item.answer)
            }
            questionList.value.push({
              ...item,
              options: options,
              answer: answer,
            })
          }
          // 判断
          if (item.type === QuestionType.JUDGMENT) {
            let options = item.options
            if (item.options.includes('[')) {
              options = JSON.parse(item.options)
            }
            questionList.value.push({
              ...item,
              options: options,
            })
          }
          // 填空
          if (item.type === QuestionType.FILL_BLANK) {
            let answer = item.answer
            if (item.answer.includes('[')) {
              answer = JSON.parse(item.answer)
            }
            questionList.value.push({
              ...item,
              answer: answer,
            })
          }
        })
      }
      emit('showQuestionList', questionList.value)
    })
    .catch((err) => {
      console.log(err, 'err')
      file.value = null
    })
}
</script>

<style scoped lang="scss">
:deep(.el-upload-list) {
  display: none;
}
:deep(.action-buttons) {
  display: none !important;
}
</style>
