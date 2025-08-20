import { ApplyInfoList } from '@planManage/api/model/types'
import { useBaseData } from '@planManage/store'

const { options } = useBaseData()
/**
 * 获取校审类型
 */
export const getApplyStatus = (status: number | string) => {
  return options.examineStatus.find((item) => item.value == String(status))
    ?.label
}

/**
 * 获取逻辑类型
 */
export const getLogicalTypes = (type: number | string | boolean) => {
  return options.logicalTypes.find((item) => item.value == String(type))?.label
}

/**
 * 获取校审数据
 */

export const getApplyInfoList = (data: { [key: string]: string[] }) => {
  const applyInfoList: ApplyInfoList[] = []
  if (!Object.keys(data).length) {
    return applyInfoList
  }
  Object.keys(data).map((key) => {
    data[key].map((item: string) => {
      applyInfoList.push({
        applyStatus: Number(key.split('_')[0]),
        operateType: Number(key.split('_')[1]),
        userId: item,
      })
    })
  })

  return applyInfoList
}
