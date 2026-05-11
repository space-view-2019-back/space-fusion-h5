import type { SavedGroup } from '@/views/telemetryCustomParamMonitor/hooks/types'

import { ref } from 'vue'

import { defineStore } from 'pinia'

/**
 * 自定义参数监视：当前确认的选型，与本地 localStorage「已有分组」单条数据结构一致 {@link SavedGroup}
 */
export const telemetryCustomParamMonitorStore = defineStore(
  'telemetryCustomParamMonitor',
  () => {
    /** 等价于分组 JSON 中单条 SavedGroup（与存储到本地的类型一致） */
    const savedGroup = ref<SavedGroup | null>(null)

    /**
     * 表格「卫星勾选条」中选中的卫星 id（默认全选 = 保存分组里的全部卫星）。
     * WebSocket 仅按这些卫星在 paramIdMap 中的条目去订阅参数 id。
     */
    const checkedSatelliteIds = ref<string[]>([])
    /** 分组列表当前高亮的分组 id（用于参数配置弹窗与左侧分组面板同步选中态） */
    const activeGroupId = ref('')

    const setSavedGroup = (payload: SavedGroup) => {
      savedGroup.value = structuredClone(payload)
      // 新分组默认勾选全部分组内卫星（与 SatelliteSelectBar / WebSocket 保持一致）
      checkedSatelliteIds.value = (payload.satelliteIds || []).map(String)
    }

    const clearSavedGroup = () => {
      savedGroup.value = null
      checkedSatelliteIds.value = []
      activeGroupId.value = ''
    }

    const setCheckedSatelliteIds = (ids: string[]) => {
      checkedSatelliteIds.value = [...new Set(ids.map(String))]
    }

    const setActiveGroupId = (id: string) => {
      activeGroupId.value = String(id || '')
    }

    return {
      savedGroup,
      setSavedGroup,
      clearSavedGroup,
      checkedSatelliteIds,
      setCheckedSatelliteIds,
      activeGroupId,
      setActiveGroupId,
    }
  }
)
