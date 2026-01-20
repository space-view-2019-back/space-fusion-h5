import { ref } from 'vue'

import { ElMessage } from 'element-plus'

import lowCodeAPI from '../../../api/low-code'
import { uploadFileApi } from '../../../api/sat-basic/file'
import { useAppStore } from '../../../store'
import { useLowCode } from '../../../store/modules/lowCode'
import eventbus from '../../../utils/eventbus'
import { processToData } from './index'

/**
 * 表单提交 Hook
 * 负责表单数据的提交、更新、删除等操作
 */
export function useFormSubmit(
  form: any,
  formList: any,
  subTableData: any,
  _processJson: any,
  currentNodeId: any,
  currentRowId: any,
  emit: any
) {
  const appStore = useAppStore()
  const lowCodeStore = useLowCode()
  const loadLoading = ref(false)

  /**
   * 处理表单数据，上传文件等
   */
  const processFormData = async () => {
    const obj: any = {}

    // 上传文件字段
    const uploadFileFields =
      formList.value
        ?.filter((item: any) => item.type === 'uploadFile')
        .map((i: any) => i.fieldName || i.field) || []

    // 使用 for...of 循环来正确处理异步操作
    for (const key of Object.keys(form.value)) {
      if (typeof form.value[key] === 'object') {
        // 上传文件
        if (uploadFileFields.includes(key)) {
          if (Array.isArray(form.value[key])) {
            const files = form.value[key]

            const reqList = files
              .filter((i) => i.raw)
              .map((file: any) => {
                return uploadFileApi(appStore.systemId, file.raw)
              })
            const res = await Promise.all(reqList)
            if (res.every((item: any) => item.status)) {
              obj[key] = JSON.stringify([
                ...res.map((item: any) => item.info),
                ...files.filter((i) => !i.raw),
              ])
            }
          }
        } else {
          if (form.value[key]) {
            if (Array.isArray(form.value[key])) {
              if (form.value[key].length) {
                const filtered = form.value[key].filter((i) =>
                  (i as string).trim()
                )
                if (filtered.length) {
                  obj[key] = JSON.stringify(filtered)
                }
              }
            } else {
              obj[key] = JSON.stringify(form.value[key])
            }
          }
        }
      } else {
        obj[key] = form.value[key]
      }
    }

    return obj
  }

  /**
   * 处理子表格数据
   */
  const processSubTableData = () => {
    if (Object.keys(subTableData.value).length === 0) {
      return null
    }

    const CUSTOM_TABLE_KEYS = formList.value
      .filter((i: any) => i.controlType == 'CUSTOM_TABLE')
      .map((i: any) => i.fieldName)

    const result: { [key: string]: any[] } = {}

    Object.keys(subTableData.value).forEach((key: any) => {
      // 模板表格数据存储到主表中
      if (CUSTOM_TABLE_KEYS.includes(key)) {
        return // 这部分逻辑在 addFormData 中处理
      } else {
        result[key] = subTableData.value[key].map((item: any) => {
          if (item._id) {
            delete item._id
          }
          return item
        })
      }
    })

    return Object.keys(result).length ? result : null
  }

  /**
   * 新增表单数据
   */
  const addFormData = async (obj: any, processNodeConfig: any) => {
    const queryData: any = {}
    if (Object.keys(obj).length > 0) {
      queryData.mainData = obj
    }

    if (Object.keys(subTableData.value).length > 0) {
      const CUSTOM_TABLE_KEYS = formList.value
        .filter((i: any) => i.controlType == 'CUSTOM_TABLE')
        .map((i: any) => i.fieldName)

      const result: { [key: string]: any[] } = {}

      Object.keys(subTableData.value).forEach((key: any) => {
        // 模板表格数据存储到主表中
        if (CUSTOM_TABLE_KEYS.includes(key)) {
          if (!queryData.mainData) {
            queryData.mainData = {}
          }

          queryData.mainData[key] = JSON.stringify(subTableData.value[key])
        } else {
          result[key] = subTableData.value[key].map((item: any) => {
            if (item._id) {
              delete item._id
            }
            return item
          })
        }
      })

      if (Object.keys(result).length) {
        queryData.subDataList = result
      }
    }

    if (processNodeConfig) {
      queryData.processNodeConfigList = processNodeConfig
    }

    // 嵌入填写表单数据
    if (lowCodeStore.embedFormDetail?.executionNodeId) {
      return await submitEmbedFormData(queryData)
    }

    const res = await lowCodeAPI.insertFormData(
      lowCodeStore.formDetail?.id || '',
      queryData
    )
    if (res.status) {
      ElMessage.success('保存成功')
      eventbus.$emit('refreshTableData')
      return true
    }
    return false
  }

  /**
   * 发起填写和审批
   */
  const submitEmbedFormData = async (queryData: any) => {
    const res = await lowCodeAPI.insertEmbedFillFormData(
      lowCodeStore.embedFormDetail?.executionNodeId,
      queryData
    )
    if (res.status) {
      ElMessage.success('保存成功')
      emit('submitEmbedFormSuccess')
      return true
    }
    return false
  }

  /**
   * 更新表单数据
   */
  const updateFormData = async (obj: any, processNodeConfig: any) => {
    const queryData: any = {}
    if (Object.keys(obj).length > 0) {
      queryData.mainData = obj
    }
    if (Object.keys(subTableData.value).length > 0) {
      const result: { [key: string]: any[] } = {}

      Object.keys(subTableData.value).forEach((key: any) => {
        result[key] = subTableData.value[key].map((item: any) => {
          if (item._id) {
            delete item._id
          }
          return item
        })
      })

      queryData.subDataList = result
    }

    if (processNodeConfig) {
      queryData.processNodeConfigList = processNodeConfig
    }

    const res = await lowCodeAPI.updateFormData(
      lowCodeStore.formDetail?.id || '',
      queryData,
      currentNodeId.value || '',
      currentRowId.value || ''
    )

    if (res.status) {
      ElMessage.success('更新成功')
      eventbus.$emit('refreshTableData')
      return true
    }
    return false
  }

  /**
   * 删除表单数据
   */
  const deleteFormData = async () => {
    const res = await lowCodeAPI.deleteFormData(
      lowCodeStore.formDetail?.id || '',
      currentRowId.value || ''
    )
    if (res.status) {
      ElMessage.success('删除成功')
      eventbus.$emit('refreshTableData')
      return true
    }
    return false
  }

  /**
   * 提交表单
   */
  const submitConfirm = async () => {
    loadLoading.value = true
    try {
      const obj = await processFormData()

      let result: any[] = []
      if (Object.keys(_processJson.value).length) {
        result = processToData(_processJson.value)
      }

      if (form.value.id) {
        return await updateFormData({ ...obj }, result)
      } else {
        return await addFormData({ ...obj }, result)
      }
    } catch (error) {
      console.log('表单保存失败:', error)
      return false
    } finally {
      loadLoading.value = false
    }
  }

  return {
    loadLoading,
    submitConfirm,
    deleteFormData,
  }
}
