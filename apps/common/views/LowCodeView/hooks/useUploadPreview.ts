import { ref } from 'vue'

// 动态导入上传 API，避免循环依赖
let uploadFileApi: ((systemId: string, file: File) => Promise<any>) | null =
  null

const getUploadApi = async () => {
  if (!uploadFileApi) {
    const module = await import('../../../api/sat-basic/file')
    uploadFileApi = module.uploadFileApi
  }
  return uploadFileApi
}

/**
 * 文件类型图标映射
 * 使用项目中已有的图标名称
 */
const FILE_ICON_MAP: Record<string, string> = {
  // 文档类型
  pdf: 'resource',
  doc: 'resource',
  docx: 'resource',
  xls: 'resource',
  xlsx: 'resource',
  ppt: 'resource',
  pptx: 'resource',
  txt: 'resource',
  // 压缩文件
  zip: 'folder',
  rar: 'folder',
  '7z': 'folder',
  tar: 'folder',
  gz: 'folder',
  // 默认
  default: 'resource',
}

/**
 * 图片文件扩展名
 */
const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg']

/**
 * 从 URL 中提取文件名
 */
export function extractFilename(url: string): string {
  if (!url) return ''
  try {
    const parts = url.split('/')
    const fullFilename = parts.pop() || ''
    // 处理带下划线的文件名（如：1976169610889912320_avatar2.png）
    const underscoreIndex = fullFilename.indexOf('_')
    if (underscoreIndex !== -1) {
      return fullFilename.substring(underscoreIndex + 1)
    }
    return fullFilename
  } catch {
    return url
  }
}

/**
 * 从 URL 中获取文件扩展名
 */
export function getFileExtension(url: string): string {
  if (!url) return ''
  const filename = extractFilename(url)
  const dotIndex = filename.lastIndexOf('.')
  if (dotIndex !== -1) {
    return filename.substring(dotIndex + 1).toLowerCase()
  }
  return ''
}

/**
 * 判断是否为图片文件
 */
export function isImageFile(url: string): boolean {
  const ext = getFileExtension(url)
  return IMAGE_EXTENSIONS.includes(ext)
}

/**
 * 获取文件图标
 */
export function getFileIcon(url: string): string {
  const ext = getFileExtension(url)
  return FILE_ICON_MAP[ext] || FILE_ICON_MAP.default
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * 文件预览项接口
 */
export interface FilePreviewItem {
  url: string
  name: string
  extension: string
  icon: string
  isImage: boolean
}

/**
 * 图片预览项接口
 */
export interface ImagePreviewItem {
  url: string
  name: string
}

/**
 * 解析文件列表（支持字符串数组或对象数组）
 */
export function parseFileList(
  fileList: string[] | undefined
): FilePreviewItem[] {
  if (!Array.isArray(fileList) || fileList.length === 0) {
    return []
  }

  return fileList
    .filter((url) => typeof url === 'string' && url)
    .map((url) => ({
      url,
      name: extractFilename(url),
      extension: getFileExtension(url),
      icon: getFileIcon(url),
      isImage: isImageFile(url),
    }))
}

/**
 * 解析图片列表
 */
export function parseImageList(
  imageList: string[] | undefined
): ImagePreviewItem[] {
  if (!Array.isArray(imageList) || imageList.length === 0) {
    return []
  }

  return imageList
    .filter((url) => typeof url === 'string' && url)
    .map((url) => ({
      url,
      name: extractFilename(url),
    }))
}

/**
 * 检查文件项是否需要上传（有 raw 但没有 url）
 */
export function isPendingUpload(item: any): boolean {
  return item && item.raw && !item.url
}

/**
 * 上传单个文件
 */
export const uploadSingleFile = async (
  systemId: string,
  file: File
): Promise<string> => {
  const api = await getUploadApi()
  const res = await api(systemId, file)
  return res.info
}

/**
 * 批量上传待上传的文件/图片
 * @param systemId 系统ID
 * @param fileList 文件列表（可能是字符串URL数组或UploadUserFile对象数组）
 * @returns 上传后的URL数组
 */
export const uploadPendingFiles = async (
  systemId: string,
  fileList: any[]
): Promise<string[]> => {
  console.log('uploadPendingFiles called:', {
    systemId,
    fileList,
    length: fileList?.length,
  })

  if (!Array.isArray(fileList) || fileList.length === 0) {
    return []
  }

  const api = await getUploadApi()
  const uploadedUrls: string[] = []

  for (const item of fileList) {
    console.log('Processing item:', {
      item,
      isString: typeof item === 'string',
      hasRaw: item?.raw,
      hasUrl: item?.url,
    })

    // 如果已经是字符串URL，直接使用
    if (typeof item === 'string') {
      uploadedUrls.push(item)
      continue
    }

    // 如果是对象且有 raw 文件但没有 url，需要上传
    if (item && item.raw && !item.url) {
      try {
        console.log('Uploading file:', item.name, item.raw)
        const res = await api(systemId, item.raw)
        console.log('Upload result:', res)
        uploadedUrls.push(res.info)
      } catch (error) {
        console.error('文件上传失败:', item.name, error)
        // 上传失败时跳过该文件
      }
    } else if (item && item.url) {
      // 已有URL，直接使用
      uploadedUrls.push(item.url)
    }
  }

  console.log('Final uploadedUrls:', uploadedUrls)
  return uploadedUrls
}

/**
 * 处理表格行数据中的待上传文件
 * @param systemId 系统ID
 * @param rowData 行数据
 * @param uploadFields 上传字段配置 { fieldName: 'uploadImage' | 'uploadFile' }
 * @returns 处理后的行数据
 */
export const processRowUploadFiles = async (
  systemId: string,
  rowData: any,
  uploadFields: { fieldName: string; type: 'uploadImage' | 'uploadFile' }[]
): Promise<any> => {
  const processedData = { ...rowData }

  for (const field of uploadFields) {
    const fieldValue = processedData[field.fieldName]
    if (Array.isArray(fieldValue) && fieldValue.length > 0) {
      // 检查是否有待上传的文件
      const hasPendingFiles = fieldValue.some((item) => isPendingUpload(item))

      if (hasPendingFiles) {
        // 上传待上传的文件
        processedData[field.fieldName] = await uploadPendingFiles(
          systemId,
          fieldValue
        )
      }
    }
  }

  return processedData
}

/**
 * 上传预览 Hook
 * 用于表格内的文件/图片回显
 */
export function useUploadPreview() {
  // 预览对话框状态
  const previewVisible = ref(false)
  const previewUrl = ref('')
  const previewType = ref<'image' | 'file'>('image')

  /**
   * 预览图片
   */
  const handlePreviewImage = (url: string) => {
    previewUrl.value = url
    previewType.value = 'image'
    previewVisible.value = true
  }

  /**
   * 预览文件（下载或在新窗口打开）
   */
  const handlePreviewFile = (url: string) => {
    console.log(url, 'url')

    // 对于 PDF 和图片，在新窗口打开预览
    const ext = getFileExtension(url)
    if (ext === 'pdf' || IMAGE_EXTENSIONS.includes(ext)) {
      window.open(url, '_blank')
    } else {
      // 其他文件直接下载
      const link = document.createElement('a')
      link.href = url
      link.download = extractFilename(url)
      link.target = '_blank'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  /**
   * 关闭预览
   */
  const closePreview = () => {
    previewVisible.value = false
    previewUrl.value = ''
  }

  return {
    previewVisible,
    previewUrl,
    previewType,
    handlePreviewImage,
    handlePreviewFile,
    closePreview,
    parseFileList,
    parseImageList,
    extractFilename,
    getFileExtension,
    isImageFile,
    getFileIcon,
    formatFileSize,
    uploadSingleFile,
    uploadPendingFiles,
    processRowUploadFiles,
    isPendingUpload,
  }
}
