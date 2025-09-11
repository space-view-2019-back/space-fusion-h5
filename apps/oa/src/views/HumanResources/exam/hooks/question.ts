import { ref } from 'vue'

import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

import { saveExamQuestionBankApi } from '@oa/api/exam'
import { DifficultyLevel } from '@oa/api/exam/types'

// 题库
export const useQuestionBank = () => {
  const addOrUpdateQuestionBankDialogVisible = ref(false)

  const handleOpenAddOrUpdateQuestionBankDialog = () => {
    addOrUpdateQuestionBankDialogVisible.value = true
  }

  const form = ref({
    id: '',
    name: '',
    categoryId: '',
    difficultyLevel: DifficultyLevel.Simple,
  })

  const formRef = ref<FormInstance>()

  const rules = ref({
    name: [{ required: true, message: '请输入题库名称', trigger: 'blur' }],
    difficultyLevel: [
      { required: true, message: '请选择易难程度', trigger: 'blur' },
    ],
    categoryId: [
      { required: true, message: '请选择所属分类', trigger: 'blur' },
    ],
  })

  const resetForm = () => {
    form.value = {
      id: '',
      name: '',
      categoryId: '',
      difficultyLevel: DifficultyLevel.Simple,
    }
  }

  const saveLoading = ref(false)

  const submit = async (fun?: () => void) => {
    if (!formRef.value) return
    await formRef.value?.validate(async (valid, fields) => {
      if (valid) {
        saveLoading.value = true

        const { categoryId, difficultyLevel, name, id } = form.value

        const res = await saveExamQuestionBankApi({
          difficultyLevel,
          name,
          id,
          // @ts-ignore
          categoryId: Array.isArray(categoryId)
            ? categoryId[categoryId.length - 1]
            : categoryId,
        })
        if (res.status) {
          ElMessage.success('保存成功')
          fun?.()
        }
        saveLoading.value = false
      } else {
        console.log('error submit!', fields)
      }
    })
  }

  return {
    addOrUpdateQuestionBankDialogVisible,
    handleOpenAddOrUpdateQuestionBankDialog,
    form,
    rules,
    saveLoading,
    submit,
    formRef,
    resetForm,
  }
}

// 题目
export const useQuestion = () => {
  const addOrUpdateQuestionDialogVisible = ref(false)

  const handleOpenAddOrUpdateQuestionDialog = () => {
    addOrUpdateQuestionDialogVisible.value = true
  }

  return {
    addOrUpdateQuestionDialogVisible,
    handleOpenAddOrUpdateQuestionDialog,
  }
}
