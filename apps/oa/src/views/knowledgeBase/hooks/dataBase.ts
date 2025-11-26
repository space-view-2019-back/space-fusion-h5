import { ref } from 'vue'

import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

import { saveRegDataset } from '@oa/api/reg-dataset'
import type { SaveRagDatasetDTO } from '@oa/api/reg-dataset/types'
import eventbus from '@oa/utils/eventbus'

export const useDataBase = () => {
  const form = ref<SaveRagDatasetDTO>({
    name: '',
    collaboratorIdList: [],
    viewerIdList: [],
    remark: '',
    viewType: '0',
  })

  const rules: any = {
    name: [{ required: true, message: '请输入知识库名称' }],
    collaboratorIdList: [{ required: true, message: '请选择协作人员' }],
    viewerIdList: [{ required: true, message: '请选择查看人员' }],
  }

  const formRef = ref<FormInstance>()
  const saveLoading = ref(false)
  const submitTreatHandle = async (fun?: () => void) => {
    if (!formRef.value) return
    await formRef.value?.validate((valid, fields) => {
      if (valid) {
        console.log('submit!')
        saveLoading.value = true
        saveRegDataset(form.value).then((res) => {
          if (res.code === 200) {
            if (form.value.id) {
              ElMessage.success('保存成功')
            } else {
              ElMessage.success('创建成功')
            }
            fun?.()
            resetForm()
            eventbus.$emit('getRegDatasetList')
            saveLoading.value = false
          }
        })
      } else {
        console.log('error submit!', fields)
      }
    })
  }

  const resetForm = () => {
    form.value = {
      name: '',
      collaboratorIdList: [],
      viewerIdList: [],
      remark: '',
      id: undefined,
      viewType: '0',
    }
  }
  return {
    form,
    rules,
    formRef,
    submitTreatHandle,
    saveLoading,
    resetForm,
  }
}
