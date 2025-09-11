import { uploadFileApi } from '@common/api/sat-basic/file'

import { ref } from 'vue'

import { ElMessage } from 'element-plus'

import {
  removeProcessApi,
  submitOfficialReleaseApi,
  transferReadProcessApi,
} from '@oa/api/space-cloud-office-platform/documentManage'
import { useAppStore } from '@oa/store'
import Bus from '@oa/utils/eventbus'

const app = useAppStore()
export const useDocumentManage = () => {
  const dialogVisible = ref(false)
  const loading = ref(false)
  const submit = () => {
    console.log('confirm')
  }

  Bus.$on('submitSuccess', () => {
    console.log('confirm')
    dialogVisible.value = false
  })

  return {
    dialogVisible,
    loading,
    submit,
  }
}

export const useTreatHandle = () => {
  const dialogVisible = ref(false)
  const loading = ref(false)
  const submit = () => {
    console.log('confirm')
  }
  return {
    dialogVisible,
    loading,
    submit,
  }
}

function transformHandleInfos(nodes: any[]): any[] {
  return nodes.map((node) => ({
    ...node,
    handleInfos: node.handleInfos.map((handle: any) => {
      // 处理两种不同结构的数据
      if ('id' in handle && 'nickname' in handle) {
        return {
          avatar: handle.avatar || '',
          id: handle.id || '',
          nickname: handle.nickname || '',
        }
      }

      return {
        avatar: handle.key || '',
        id: handle.value || '',
        nickname: handle.label || '',
      }
    }),
  }))
}
// 提交流程确认
export const useProcessConfirm = () => {
  const app = useAppStore()
  const dialogVisible = ref(false)
  const loading = ref(false)
  const form = ref({
    sendDing: false,
    fileList: [],
    printCount: '',
    nodeVos: [],
    releaseId: '',
  })
  const changeSendDing = (value: boolean) => {
    form.value.sendDing = value
  }

  const sendDocumentSubmit = async (nodeVos: any) => {
    try {
      loading.value = true
      // @ts-ignore
      const promise = form.value.fileList.map((item: any) => {
        return uploadFileApi(app.systemId || '', item.raw)
      })
      const res = await Promise.all(promise)
      let __fileList = []
      // @ts-ignore
      __fileList = res.map((item: any) => {
        return item.info
      })
      // @ts-ignore
      form.value.nodeVos = transformHandleInfos(nodeVos)

      // @ts-ignore
      form.value.files = form.value.fileList.length
      // @ts-ignore
      const res2 = await submitOfficialReleaseApi({
        ...form.value,
        fileList: __fileList,
      })
      if (res2.status) {
        ElMessage.success('提交成功')
        resetForm()
        dialogVisible.value = false
        Bus.$emit('submitSuccess')
      } else {
        ElMessage.error(res2.msg)
      }
    } catch (error) {
      console.log(error)
    } finally {
      loading.value = false
    }
  }

  const transferReadSubmit = async (nodeVos: any) => {
    console.log('transferReadSubmit')
    try {
      loading.value = true

      // @ts-ignore
      form.value.nodeVos = transformHandleInfos(nodeVos)
      // @ts-ignore
      const res = await transferReadProcessApi(form.value)
      if (res.status) {
        ElMessage.success('提交成功')
        resetForm()
        dialogVisible.value = false
        Bus.$emit('submitSuccess')
      } else {
        ElMessage.error(res.msg)
      }
    } catch (error) {
      console.log(error)
    } finally {
      loading.value = false
    }
  }

  const submit = async (
    nodeVos: any,
    tabName: 'SendDocument' | 'TransferRead'
  ) => {
    if (tabName === 'SendDocument') {
      sendDocumentSubmit(nodeVos)
    }
    if (tabName === 'TransferRead') {
      transferReadSubmit(nodeVos)
    }
  }
  const resetForm = () => {
    form.value = {
      sendDing: false,
      fileList: [],
      printCount: '',
      nodeVos: [],
      releaseId: '',
    }
  }
  const handleConfirmClose = () => {
    dialogVisible.value = false
  }
  return {
    dialogVisible,
    loading,
    submit,
    form,
    changeSendDing,
    handleConfirmClose,
  }
}

export const useRemoveDialog = () => {
  const dialogVisible = ref(false)
  const loading = ref(false)
  const submit = async (fun?: () => void) => {
    if (!removeData.value.id) {
      return
    }
    loading.value = true
    console.log('confirm')
    try {
      const res = await removeProcessApi(removeData.value.id)
      if (res.status) {
        ElMessage.success('删除成功')
        dialogVisible.value = false
        if (fun) {
          fun()
        }
      } else {
        ElMessage.error(res.msg)
      }
    } catch (error) {
      console.log(error)
    } finally {
      loading.value = false
    }
  }

  const removeData = ref({ handleNode: '', id: '' })
  const onOpen = (row: any) => {
    dialogVisible.value = true
    removeData.value = row
    console.log(removeData.value, 'removeData.value')
  }
  const onClose = () => {
    dialogVisible.value = false
  }
  return {
    dialogVisible,
    loading,
    submit,
    removeData,
    onOpen,
    onClose,
  }
}
