import { nextTick, onMounted } from 'vue'

import { authRangeMoveRefApi } from '@/api/sat-telemetry/TelemetryFrameModel'
import { useAppStore, useRealTimeTelemetryStore } from '@/store'
import Emits from '@/utils/eventbus'

const RTTStore = useRealTimeTelemetryStore()
const app = useAppStore()

export const useCollect = () => {
  const addCollect = (data: any) => {
    Emits.$emit('showCollectDialog', data)
  }

  // 批量收藏
  const batchAddCollect = (refIds: string[]) => {
    Emits.$emit('showBatchCollectDialog', refIds)
  }

  const removeCollect = async (row: any) => {
    if (!app.satellite?.id) {
      return
    }
    const res = await authRangeMoveRefApi({
      satelliteId: app.satellite?.id,
      id: RTTStore.currentTab,
      refId: row.v,
    })

    if (res.status) {
      RTTStore.packNodes[RTTStore.currentTab].c = RTTStore.packNodes[
        RTTStore.currentTab
      ].c.filter((i: any) => i.v !== row.v)

      if (!RTTStore.packNodes[RTTStore.currentTab].c.length) {
        Emits.$emit('saveAuthedParamInfo')
        Emits.$emit('removePackNodeItem', RTTStore.currentTab)
      }

      nextTick(() => {
        Emits.$emit('updateTableData')
      })
    }
  }

  const addViews = (row: any) => {
    Emits.$emit('showCurveGroupDialog', row)
  }

  onMounted(() => {
    RTTStore.initUserChartParam()
  })

  return { addCollect, batchAddCollect, removeCollect, addViews }
}
