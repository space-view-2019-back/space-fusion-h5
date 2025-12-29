import { exportTemplateApi, importFormDataApi } from '@common/api/low-code'
import { useLowCode } from '@common/store/modules/lowCode'
import eventbus from '@common/utils/eventbus'

import { ElMessage } from 'element-plus'

const lowCodeStore = useLowCode()

export const useExportOrUpload = () => {
  const handleDownloadFormTemplate = async (file: File, fun?: () => void) => {
    if (!file) {
      ElMessage.error('请选择文件')
      return
    }

    console.log('handleExportTemplate')

    const res = await importFormDataApi(lowCodeStore.formDetail?.id || '', file)
    if (res.status) {
      ElMessage.success('导入成功')
      eventbus.$emit('fileToData', res.info)
      fun?.()
    }
  }

  const handleExportTemplate = async () => {
    const formId = lowCodeStore.formDetail?.id
    if (!formId) {
      ElMessage.error('表单ID不存在')
      return
    }

    const res = await exportTemplateApi(lowCodeStore.formDetail?.id || '')

    if (res.status) {
      const blob = new Blob([res.data])
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.style.display = 'none'
      link.href = url
      let fileName = 'template.xlsx'
      const headers = (res as any).headers
      if (headers && headers['content-disposition']) {
        const match = headers['content-disposition'].match(/filename=(.*)/)
        if (match && match[1]) {
          fileName = decodeURIComponent(match[1].replace(/['"]/g, ''))
        }
      } else if (headers && headers['file-name']) {
        fileName = decodeURIComponent(headers['file-name'])
      }

      link.setAttribute('download', fileName)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    }
  }

  return {
    handleExportTemplate,
    handleDownloadFormTemplate,
  }
}
