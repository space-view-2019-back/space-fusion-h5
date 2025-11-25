import { onMounted, ref, unref, type Ref } from 'vue'

import dictionaryAPI, {
  DictionaryList,
  ReqUrlList,
} from '../../../api/low-code/dictionary'
import { useAppStore } from '../../../store'

const appStore = useAppStore()

export const useDictionary = (selectedComponent: any | Ref<any>) => {
  const dictionaryList = ref<ReqUrlList[]>([])

  const getComponent = () => unref(selectedComponent)

  const getDictionaryList = async (type: 'init' | 'change' = 'change') => {
    const res = await dictionaryAPI.getDictionaryList({
      systemId: appStore.systemId,
    })
    if (res.status) {
      dictionaryList.value = res.info
        .map((item: DictionaryList) => {
          return item.reqUrlList.map((reqItem: ReqUrlList) => {
            return {
              label: reqItem.label,
              value: reqItem.value,
              servicePath: item.servicePath,
              systemId: item.systemId,
            }
          })
        })
        .flat()

      const comp = getComponent()
      if (comp.props.dictionaryId) {
        handleDictionaryChange(comp.props.dictionaryId, type)
      }
    }
  }

  //   ** 字典选择事件 **
  const handleDictionaryChange = (
    value: any,
    type: 'init' | 'change' = 'change'
  ) => {
    const item = dictionaryList.value.find(
      (item: ReqUrlList) => item.value === value
    ) as ReqUrlList & { servicePath: string }
    if (item) {
      const comp = getComponent()
      comp.useDictionary = {
        servicePath: item.servicePath,
        value: item.value,
      }

      comp.options = []
      if (comp?.props?.options) {
        comp.props.options = []
      }

      if (type === 'init') {
        getDictionaryListByServicePath(item, type)
        return
      }
      getDictionaryListByServicePath(item, type)
    }
  }

  const dictionaryInfoList = ref<any[]>([])
  const getDictionaryListByServicePath = async (
    item: {
      servicePath: string
      value: string
    },
    type: 'init' | 'change' = 'change'
  ) => {
    const res = await dictionaryAPI.getDictionaryListByServicePath(
      item.servicePath,
      item.value
    )
    if (res.status) {
      dictionaryInfoList.value = res.info
      if (type === 'change') {
        const comp = getComponent()
        comp.defaultValue = ''
      }
    }
  }

  onMounted(() => {
    getDictionaryList('init')
  })

  return {
    dictionaryList,
    getDictionaryList,
    handleDictionaryChange,
    getDictionaryListByServicePath,
    dictionaryInfoList,
  }
}
