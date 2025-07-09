import { ref } from 'vue'

import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

import { saveExamQuestionBankApi } from '@/api/exam'

// 题库
export const useQuestionBank = () => {
  const addOrUpdateQuestionBankDialogVisible = ref(false)

  const handleOpenAddOrUpdateQuestionBankDialog = () => {
    addOrUpdateQuestionBankDialogVisible.value = true
  }

  const form = ref<any>({
    id: '',
    name: '',
    categoryId: '',
    courseList: [],
    dateRange: [],
    trainType: '1',
    trainUserIds: [],
    beforeNotifyMinute: 15,
  })

  const formRef = ref<FormInstance>()

  const rules = ref({
    name: [
      {
        required: true,
        message: '请输入培训主题',
        trigger: ['blur', 'change'],
      },
    ],
    categoryId: [
      {
        required: true,
        message: '请选择所属分类',
        trigger: 'change',
      },
    ],
    courseList: [
      {
        required: true,
        message: '请选择培训内容',
        trigger: 'change',
      },
    ],
    dateRange: [
      { required: true, message: '请选择培训时间段', trigger: 'change' },
    ],
    trainUserIds: [
      { required: true, message: '请选择培训人员', trigger: 'change' },
    ],
  })

  const resetForm = () => {
    form.value = {
      id: '',
      name: '',
      categoryId: '',
      courseList: [],
      dateRange: [],
      trainType: '1',
      trainUserIds: [],
      beforeNotifyMinute: 15,
    }
  }

  const saveLoading = ref(false)

  const submit = async (fun?: () => void) => {
    if (!formRef.value) return
    await formRef.value?.validate(async (valid, fields) => {
      if (valid) {
        console.log(form.value)
        return
        saveLoading.value = true

        const { categoryId, name, id } = form.value

        const res = await saveExamQuestionBankApi({
          name,
          id,
          // @ts-ignore
          categoryId: Array.isArray(categoryId)
            ? categoryId[categoryId.length - 1]
            : categoryId,
        } as any)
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
