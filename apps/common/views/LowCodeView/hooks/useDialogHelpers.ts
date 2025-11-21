import { ElMessage } from 'element-plus'
import { deptListApi } from '../../../api/sat-basic/dept'
import { useLowCode } from '../../../store/modules/lowCode'

/**
 * 对话框辅助功能 Hook
 * 负责一些辅助功能，如下载模板、获取部门列表等
 */
export function useDialogHelpers() {
  const lowCodeStore = useLowCode()

  /**
   * 下载文件模板
   */
  const handleDownloadTemplate = (data: any) => {
    try {
      const a = document.createElement('a')
      a.href = data.defaultFile[0]
      a.download = a.href.split('_')[1] || '下载文件'
      document.body.appendChild(a)
      a.click()
      setTimeout(() => {
        document.body.removeChild(a)
      }, 100)
    } catch (error) {
      ElMessage.warning('下载失败')
    }
  }

  /**
   * 获取部门列表
   */
  const getDeptList = async () => {
    const res = await deptListApi()
    if (res.status) {
      lowCodeStore.setDeptList(res.info)
    }
  }

  return {
    handleDownloadTemplate,
    getDeptList,
  }
}

