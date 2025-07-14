import { computed, nextTick, onMounted, ref, watch } from 'vue'

import {
  QueryParamInfo,
  queryParamInfoApi,
} from '@/api/sat-telemetry/TelemetryFrameModel'
import { useAppStore } from '@/store/modules/app'

export const useSearchInput = () => {
  const app = useAppStore()

  const text = ref()
  const showParamModel = ref(false)
  // 焦点事件
  const searchFocus = () => {
    showParamModel.value = true
  }
  //  焦点失去事件
  const searchBlur = () => {
    showParamModel.value = false
  }

  const isModelMousemove = ref(false)
  const modelMousemove = () => {
    isModelMousemove.value = true
  }
  const modelMouseleave = () => {
    isModelMousemove.value = false
  }

  onMounted(() => {
    function handleKeydown(event: KeyboardEvent) {
      if (event.ctrlKey && event.key === 'k') {
        event.preventDefault() // 阻止默认的Ctrl + K行为
        searchFocus()
      }
    }
    document.addEventListener('keydown', handleKeydown)

    // 页面销毁时移除事件监听器
    window.addEventListener('beforeunload', function () {
      document.removeEventListener('keydown', handleKeydown)
    })
  })

  const searchTable = ref<QueryParamInfo[]>([])
  const searchTimer = 0
  const searchText = ref('')
  const search = (_text: any) => {
    clearTimeout(searchTimer)
    setTimeout(async () => {
      searchText.value = _text
      if (!_text) {
        searchTable.value = []
        return
      }
      try {
        const res = await queryParamInfoApi({
          satelliteId: app.satellite?.id || '',
          paramInfo: _text,
        })
        console.log(res, '查询参数列表')
        searchTable.value = res.info
      } catch (error) {
        console.log(error, ' --- --11 -----')
      }
    }, 300)
  }

  return {
    text,
    showParamModel,
    searchFocus,
    searchBlur,
    isModelMousemove,
    modelMousemove,
    modelMouseleave,
    search,
    searchTable,
  }
}
