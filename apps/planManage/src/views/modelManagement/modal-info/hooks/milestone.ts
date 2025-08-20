import {
  batchSaveNodeApi,
  nodeAnalysisApi,
  nodeTemplateApi,
  queryNodeListApi,
  removeNode,
  saveNodeInfoApi,
} from '@planManage/api/model/index'
import EventBus from '@planManage/utils/eventbus'
import { exportExcel } from '@planManage/utils/exportFile'

import { onMounted, onUnmounted, reactive, ref, watch } from 'vue'

import type { FormInstance, FormRules } from 'element-plus'
import type { UploadProps, UploadUserFile } from 'element-plus'

/**
 * 新增合同信息
 */
export const useAddContract = () => {
  const visible = ref(false)
  const submitLoading = ref(false)

  const from = ref({
    planCompleteTime: '', // 计划完成时间
    name: '', // 计划名称
    completeType: '', // 完成方式
    modelId: '', // 型号ID
    id: '', // 合同计划ID  必填-false
    contractId: '', // 合同ID
    devStage: '', // 研发阶段
  })

  const rules = ref<FormRules>({
    contractId: [{ required: true, message: '', trigger: 'blur' }],
    planCompleteTime: [{ required: true, message: '', trigger: 'blur' }],
    name: [{ required: true, message: '', trigger: 'blur' }],
    completeType: [{ required: true, message: '', trigger: 'blur' }],
    devStage: [{ required: true, message: '', trigger: 'blur' }],
  })

  const submit = async (contractFrom: FormInstance) => {
    submitLoading.value = true
    contractFrom.validate(async (valid) => {
      if (!valid) {
        return
      }
      const queryData = { ...from.value }
      //@ts-ignore
      if (queryData.id) {
        //@ts-ignore
        delete queryData['_X_ROW_KEY']
      }

      const res = await saveNodeInfoApi(queryData)
      if (res.success) {
        ElMessage.success(`${from.value.id ? '修改' : '新增'}成功`)
        visible.value = false
        EventBus.$emit('getMilestoneList')
      }
    })
    submitLoading.value = false
  }

  const reset = () => {
    from.value = {
      planCompleteTime: '', // 计划完成时间
      name: '', // 计划名称
      completeType: '', // 完成方式
      modelId: '', // 型号ID
      id: '', // 合同计划ID  必填-false
      contractId: '', // 合同ID
      devStage: '', // 研发阶段
    }
  }

  const close = () => {
    visible.value = false
  }

  const show = () => {
    visible.value = true
  }

  return {
    visible,
    from,
    rules,
    submit,
    close,
    show,
    reset,
    submitLoading,
  }
}

/**
 * 查询合同信息列表
 */
interface ContractListType {
  checkNode: boolean
  completeType: string
  createTime: string
  createUserId: number
  description: string
  id: number
  modelVersionId: number
  name: string
  planCompleteTime: string
  status: string
  updateTime: string
  updateUserId: number
}

/**
 * 查询合同信息列表
 */
export const useQueryMilestoneList = () => {
  const milestoneForm = reactive({
    description: '',
    modelId: '',
    devStage: '',
  })

  const dataList = ref<ContractListType[]>([])

  watch([() => milestoneForm.devStage], () => {
    getData()
  })

  const getData = async () => {
    console.log(milestoneForm.devStage, 'milestoneForm.devStage')

    // const [start, end] = milestoneForm.devStage
    const res = await queryNodeListApi({
      //@ts-ignore
      modelId: milestoneForm.modelId,
      devStage: milestoneForm.devStage,
    })
    if (res.success) {
      console.log(res, 'res')

      dataList.value = res.info
    }
  }

  onMounted(() => {
    EventBus.$on('getMilestoneList', () => {
      getData()
    })
  })

  onUnmounted(() => {
    EventBus.$off('getMilestoneList')
  })

  return {
    milestoneForm,
    getData,
    dataList,
  }
}

/**
 * 删除里程碑信息
 */
export const dleMilestone = async (id: string) => {
  const res = await removeNode({ dataId: id })
  if (res.success) {
    ElMessage.success('删除成功')
    EventBus.$emit('getMilestoneList')
  }
}

/**
 * 导出合同信息模板
 */
export const ExportMilestoneTemplate = async (fun: Function) => {
  const res = await nodeTemplateApi()
  exportExcel(res.data, res, fun)
}

/**
 * 导入弹窗
 */
export const useImportContract = () => {
  const visible = ref(false)
  const uploadLoading = ref(false)
  const uploadAllLoading = ref(false)
  const uploadList = ref([])
  const from = ref({
    excel: '',
  })
  const fileList = ref<UploadUserFile[]>([])

  const submit = async () => {
    visible.value = false
  }

  const close = () => {
    visible.value = false
  }

  const downloadModal = () => {}

  const changeUploadFile: UploadProps['onChange'] = (uploadFile: any) => {
    if (uploadFile.size / 1024 / 1024 > 100) {
      ElMessage.error('上次文件不能超过100MB!')
      return false
    }
    fileList.value.push(uploadFile.raw)
    uploadLoading.value = true
    upload()
  }

  /**
   * 上传文件
   */
  const upload = async () => {
    const formData = new FormData()

    formData.append('file', fileList.value[0])
    const res = await nodeAnalysisApi(formData)
    if (res.success) {
      uploadList.value = res.info
    }
    uploadLoading.value = false
  }

  /**
   * 重新上传
   */
  const reUpload = () => {
    uploadList.value = []
    fileList.value = []
  }

  /**
   * 批量上传
   */
  const batchSaveContract = async (modelId: string) => {
    uploadAllLoading.value = true
    const res = await batchSaveNodeApi({
      excelList: uploadList.value,
      modelId,
    })
    if (res.success) {
      ElMessage.success('批量上传成功')
      EventBus.$emit('getMilestoneList')
      close()
    }
    uploadAllLoading.value = false
  }

  const height = ref(0)
  onMounted(() => {
    height.value = document.body.clientHeight * 0.3
  })

  const show = () => {
    visible.value = true
  }

  return {
    visible,
    from,
    submit,
    close,
    show,
    height,
    uploadList,
    fileList,
    uploadLoading,
    uploadAllLoading,
    changeUploadFile,
    reUpload,
    batchSaveContract,
  }
}
