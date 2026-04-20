import { ElMessage } from 'element-plus'

export const exportFile = (
  res: any,
  name: string,
  format: 'zip' | 'txt' | 'excel'
) => {
  console.log(res)
  if (res.data && res.status === 200) {
    // @ts-ignore
    const fileName = res.headers['file-name'] || name
    const decodedFileName = decodeURIComponent(fileName)

    // 根据响应内容或文件名推断 MIME type
    let mimeType = 'application/octet-stream'
    if (format) {
      if (format === 'excel') {
        mimeType =
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      } else if (format === 'zip') {
        mimeType = 'application/zip'
      } else if (format === 'txt') {
        mimeType = 'text/plain'
      }
    }

    // 创建下载链接
    const blob = new Blob([res.data], { type: mimeType })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', decodedFileName)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } else {
    ElMessage.error('下载出错')
  }
}
