import { ref } from 'vue'

import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

import { SaveCourse, saveCourseApi } from '@/api/course'
import { saveExamQuestionBankApi } from '@/api/exam'

// 题库
export const useQuestionBank = () => {
  const addOrUpdateQuestionBankDialogVisible = ref(false)

  const handleOpenAddOrUpdateQuestionBankDialog = () => {
    addOrUpdateQuestionBankDialogVisible.value = true
  }

  const form = ref<SaveCourse>({
    id: '',
    title: '',
    categoryId: '',
    assignAll: false,
    _assignInfo: [],
    assignInfo: [],
    courseContentList: [],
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
      { required: true, message: '请选择所属分类', trigger: 'blur' },
    ],
    _assignInfo: [
      { required: true, message: '请选择培训人员', trigger: 'change' },
    ],
    courseContentList: [
      { required: true, message: '请上传课程', trigger: 'change' },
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
      courseContentList: [],
    }
  }

  const saveLoading = ref(false)

  const submit = async (fun?: () => void) => {
    if (!formRef.value) return
    await formRef.value?.validate(async (valid, fields) => {
      if (valid) {
        saveLoading.value = true
        const { id, title, categoryId, assignAll, assignInfo } = form.value

        const _categoryId = Array.isArray(categoryId)
          ? categoryId[categoryId.length - 1]
          : categoryId

        const query = {
          id: id || void 0,
          title: title,
          categoryId: _categoryId,
          assignAll: assignAll,
          assignInfo: assignAll ? [] : assignInfo,
          courseContentList: form.value.courseContentList,
        } as SaveCourse

        const { status } = await saveCourseApi(query)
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
