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

  // 批量取消订阅
  const batchRemoveCollect = async (
    refIds: string[],
    onProgress?: (current: number) => void
  ) => {
    if (!app.satellite?.id || refIds.length === 0) {
      return
    }

    // 暂停获取系统时间
    Emits.$emit('pauseSystemTime')

    // 挨个移除参数（缓存变量避免循环内重复获取）
    const satelliteId = app.satellite!.id
    const currentTab = RTTStore.currentTab
    const total = refIds.length

    for (let i = 0; i < refIds.length; i++) {
      await authRangeMoveRefApi({
        satelliteId,
        id: currentTab,
        refId: refIds[i],
      })
      // 回调进度
      if (onProgress) {
        onProgress(i + 1)
      }
      // 每次请求结束后间隔10毫秒
      await new Promise((resolve) => setTimeout(resolve, 10))
    }

    // 恢复获取系统时间
    Emits.$emit('resumeSystemTime')

    // 更新包节点数据
    RTTStore.packNodes[RTTStore.currentTab].c = RTTStore.packNodes[
      RTTStore.currentTab
    ].c.filter((i: any) => !refIds.includes(i.v))

    console.log('剩余参数:  ', RTTStore.packNodes[RTTStore.currentTab].c.length)

    if (!RTTStore.packNodes[RTTStore.currentTab].c.length) {
      // 检查 sessionStorage 中的 collect-group 是否匹配，匹配则删除
      const collectGroup = sessionStorage.getItem('collect-group')
      const currentPack = RTTStore.packNodes[RTTStore.currentTab]
      if (
        collectGroup &&
        (collectGroup === RTTStore.currentTab ||
          collectGroup === currentPack.label ||
          collectGroup === currentPack.l)
      ) {
        sessionStorage.removeItem('collect-group')
      }

      Emits.$emit('saveAuthedParamInfo')
      Emits.$emit('removePackNodeItem', RTTStore.currentTab)
    }

    nextTick(() => {
      Emits.$emit('updateTableData')
    })
  }

  const addViews = (row: any) => {
    Emits.$emit('showCurveGroupDialog', row)
  }

  onMounted(() => {
    RTTStore.initUserChartParam()
  })

  return {
    addCollect,
    batchAddCollect,
    removeCollect,
    batchRemoveCollect,
    addViews,
  }
}
