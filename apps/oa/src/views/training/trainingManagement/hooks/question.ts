import { ref } from 'vue'

import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

import { saveExamQuestionBankApi } from '@oa/api/exam'
import { saveTrainingApi } from '@oa/api/training'

// 题库
export const useQuestionBank = () => {
  const addOrUpdateQuestionBankDialogVisible = ref(false)

  const handleOpenAddOrUpdateQuestionBankDialog = () => {
    addOrUpdateQuestionBankDialogVisible.value = true
  }

  const form = ref<any>({
    id: '',
    title: '',
    categoryId: '',
    assignAll: false,
    _assignInfo: [],
    assignInfo: [],
    courseList: [],
    dateRange: [],
    beforeNotifyMinute: 15,
  })

  const formRef = ref<FormInstance>()

  const rules = ref({
    title: [
      {
        required: true,
        message: '请输入题库名称',
        trigger: ['blur', 'change'],
      },
    ],
    assignAll: [
      { required: true, message: '请选择是否分配给全体员工', trigger: 'blur' },
    ],
    categoryId: [
      {
        required: true,
        message: '请选择所属分类',
        trigger: ['change'],
      },
    ],
    _assignInfo: [
      { required: true, message: '请选择培训人员', trigger: 'change' },
    ],
    courseList: [{ required: true, message: '请选择课程', trigger: 'change' }],
    dateRange: [
      { required: true, message: '请选择培训时间段', trigger: 'change' },
    ],
    beforeNotifyMinute: [
      {
        required: true,
        message: '请输入提前通知时间（分钟）',
        trigger: 'blur',
      },
    ],
  })

  const resetForm = () => {
    form.value = {
      id: '',
      title: '',
      categoryId: '',
      assignAll: false,
      _assignInfo: [],
      assignInfo: [],
      courseList: [],
      dateRange: [],
      beforeNotifyMinute: 15,
    }
  }

  const saveLoading = ref(false)

  const submit = async (fun?: () => void) => {
    if (!formRef.value) return
    await formRef.value?.validate(async (valid, fields) => {
      if (valid) {
        console.log(form.value)
        saveLoading.value = true

        const {
          id,
          title,
          categoryId,
          assignAll,
          assignInfo,
          dateRange,
          beforeNotifyMinute,
          courseList,
        } = form.value

        const _categoryId = Array.isArray(categoryId)
          ? categoryId[categoryId.length - 1]
          : categoryId

        const { status } = await saveTrainingApi({
          id: id || void 0,
          title: title,
          categoryId: _categoryId,
          trainStartTime: dateRange[0],
          trainEndTime: dateRange[1],
          beforeNotifyMinute,
          assignInfo: assignAll ? [] : assignInfo,
          courseList: courseList.map((item: any) => item.id),
          assignAll: assignAll,
        })
        if (status) {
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
