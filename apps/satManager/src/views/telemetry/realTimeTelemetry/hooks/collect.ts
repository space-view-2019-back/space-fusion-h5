import { onMounted } from 'vue'

import { authRangeMoveRefApi } from '@/api/sat-telemetry/TelemetryFrameModel'
import { useAppStore } from '@/store/modules/app'
import { useRealTimeTelemetryStore } from '@/store/modules/realTimeTelemetry'
import Emits from '@/utils/eventbus'

const RTTStore = useRealTimeTelemetryStore()
const app = useAppStore()

export const useCollect = () => {
  const addCollect = (data: any) => {
    Emits.$emit('showCollectDialog', data)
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
    }
  }

  const addViews = (row: any) => {
    console.log(row, '--row---')
    Emits.$emit('showCurveGroupDialog', row)
  }

  onMounted(() => {
    RTTStore.initUserChartParam()
  })

  return { addCollect, removeCollect, addViews }
}
