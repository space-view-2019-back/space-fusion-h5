import {
  batchSaveContractApi,
  contractAnalysisApi,
  dleContractApi,
  getContractTemplateApi,
  getQueryContractList,
  saveContractInfo,
} from '@planManage/api/model/index'
import {
  GetContractListResult,
  SaveContractInfoData,
} from '@planManage/api/model/types'
import { format, getNowTime } from '@planManage/utils/date'
import EventBus from '@planManage/utils/EventBus'
import { exportExcel } from '@planManage/utils/exportFile'

import type { FormInstance, FormRules } from 'element-plus'
import type { UploadProps, UploadUserFile } from 'element-plus'

/**
 * 新增合同信息
 */
export const useAddContract = () => {
  const visible = ref(false)
  const submitLoading = ref(false)

  const from = ref({
    name: '', // 计划名称
    planCompleteTime: '', // 计划完成时间
    checkNode: '', // 是否考核计划
    completeType: '', // 完成方式
    description: '', // 备注
    modelId: '', // 型号ID
    id: '', // 合同计划ID  必填-false
  })

  const rules = ref<FormRules>({
    name: [{ required: true, message: '', trigger: 'blur' }],
    planCompleteTime: [{ required: true, message: '', trigger: 'blur' }],
    checkNode: [{ required: true, message: '', trigger: 'blur' }],
    completeType: [{ required: true, message: '', trigger: 'blur' }],
    description: [{ required: true, message: '', trigger: 'blur' }],
  })

  const submit = async (contractFrom: FormInstance) => {
    submitLoading.value = true
    contractFrom.validate(async (valid) => {
      if (!valid) {
        return
      }
      const queryData: SaveContractInfoData = { ...from.value }
      //@ts-ignore
      queryData.checkNode = queryData.checkNode === 'false' ? false : true
      if (queryData.id) {
        //@ts-ignore
        delete queryData['_X_ROW_KEY']
      }

      const res = await saveContractInfo(queryData)
      if (res.success) {
        ElMessage.success(`${from.value.id ? '修改' : '新增'}成功`)
        visible.value = false
        EventBus.$emit('getContractList')
      }
    })
    submitLoading.value = false
  }

  const reset = () => {
    from.value = {
      name: '', // 计划名称
      planCompleteTime: '', // 计划完成时间
      checkNode: '', // 是否考核计划
      completeType: '', // 完成方式
      description: '', // 备注
      modelId: '', // 型号ID
      id: '', // 合同计划ID  必填-false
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
export const useQueryContractList = () => {
  const examineForm = reactive({
    doneTime: ['', ''],
    description: '',
    modelId: '',
  })

  const dataList = ref<GetContractListResult[]>([])

  watch([() => examineForm.doneTime], () => {
    getData()
  })

  const getData = async () => {
    const [start, end] = examineForm.doneTime

    const res = await getQueryContractList({
      //@ts-ignore
      endTime:
        typeof end === 'object'
          ? format(new Date(end).getTime(), 'YYYY-MM-DD HH:mm:ss')
          : end,
      //@ts-ignore
      modelId: examineForm.modelId,
      //@ts-ignore
      startTime:
        typeof start === 'object'
          ? format(new Date(start).getTime(), 'YYYY-MM-DD HH:mm:ss')
          : start,
    })
    if (res.success) {
      dataList.value = res.info
    }
  }

  onMounted(() => {
    EventBus.$on('getContractList', () => {
      getData()
    })
  })

  onUnmounted(() => {
    EventBus.$off('getContractList')
  })

  return {
    examineForm,
    getData,
    dataList,
  }
}

/**
 * 删除合同信息
 */
export const dleContract = async (id: string, modelId: string) => {
  const res = await dleContractApi({ dataId: id, modelId: modelId })
  if (res.success) {
    ElMessage.success('删除成功')
    EventBus.$emit('getContractList')
  }
}

/**
 * 导出合同信息模板
 */
export const ExportContractTemplate = async (fun: Function) => {
  const res = await getContractTemplateApi()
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
    const res = await contractAnalysisApi(formData)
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
    const res = await batchSaveContractApi({
      excelList: uploadList.value,
      modelId,
    })
    if (res.success) {
      ElMessage.success('批量上传成功')
      EventBus.$emit('getContractList')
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
