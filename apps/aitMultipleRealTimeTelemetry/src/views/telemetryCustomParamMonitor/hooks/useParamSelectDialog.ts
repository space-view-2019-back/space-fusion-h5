import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import { computed, nextTick, type Ref, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'
import { telemetryCustomParamMonitorStore } from '@/store/modules/telemetryCustomParamMonitor'

import type {
  DisplayRow,
  ParamListItem,
  ParamTableRow,
  SatelliteTreeNode,
  SatelliteTreeRow,
  SavedGroup,
  SelectedPackagePayload,
  SelectedTreeRow,
} from './types'

export const SAVED_GROUPS_STORAGE_KEY =
  'ait-telemetry-custom-param-monitor-saved-groups'

/** 分组名未填写时的默认展示名 */
export const DEFAULT_SAVED_GROUP_NAME = '临时分组'

/** 旧版按包嵌套的 dataMap → 扁平 paramIdMap */
function flattenLegacyDataMap(
  dataMap: Record<string, Record<string, string>> | undefined
): Record<string, string> {
  const out: Record<string, string> = {}
  if (!dataMap || typeof dataMap !== 'object') return out
  Object.values(dataMap).forEach((inner) => {
    if (inner && typeof inner === 'object') Object.assign(out, inner)
  })
  return out
}

function normalizeSavedGroupItem(raw: any): SavedGroup | null {
  if (!raw || typeof raw !== 'object') return null
  if (!Array.isArray(raw.satelliteIds)) return null
  // 新版：卫星Id -> (pn -> paramId)
  let paramIdMap: Record<string, Record<string, string>> = {}
  if (raw.paramIdMap && typeof raw.paramIdMap === 'object') {
    // 兼容：旧版可能是 pn->id（扁平），新版是 satId->(pn->id)
    const values = Object.values(raw.paramIdMap)
    const isNested =
      values.length > 0 &&
      values.every((v) => v && typeof v === 'object' && !Array.isArray(v))
    if (isNested) {
      paramIdMap = { ...raw.paramIdMap }
    } else {
      // 旧版扁平：pn->id。这里无法还原到各卫星，降级放到 "ALL"（仅用于展示/订阅会被打平）
      paramIdMap = { ALL: { ...raw.paramIdMap } }
    }
  } else if (raw.dataMap && typeof raw.dataMap === 'object') {
    // 旧版 dataMap（包->pn->id），同样降级为 ALL
    paramIdMap = { ALL: flattenLegacyDataMap(raw.dataMap) }
  }
  if (!Object.keys(paramIdMap).length) return null
  const rawName = typeof raw.name === 'string' ? raw.name.trim() : ''
  const pv = typeof raw.packageValue === 'string' ? raw.packageValue : ''
  const packageValuesFromStore =
    Array.isArray(raw.packageValues) && raw.packageValues.length > 0
      ? raw.packageValues.map((x: unknown) => String(x)).filter(Boolean)
      : pv
        ? [pv]
        : []
  const out: SavedGroup = {
    id: String(
      raw.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    ),
    name: rawName || DEFAULT_SAVED_GROUP_NAME,
    satelliteIds: [...raw.satelliteIds],
    packageValue: pv || packageValuesFromStore[0] || '',
    paramIdMap,
  }
  if (packageValuesFromStore.length >= 1) {
    out.packageValues = packageValuesFromStore
  }
  return out
}

function buildParamNameKey(row: Pick<ParamTableRow, 'pc' | 'pn'>): string {
  return `${row.pc}_${row.pn}`
}

function matchKeywordIgnoreCase(text: string, keyword: string): boolean {
  const source = String(text || '')
  const search = keyword.trim()
  if (!search) return true
  return (
    source.toLowerCase().includes(search.toLowerCase()) ||
    !!PinyinMatch.match(source, search)
  )
}

/** 与 SourcePackagePanel 分包列表项一致 */
export interface PanelPackageItem {
  label: string
  value: string
  paramList: ParamListItem[]
}

function formatExportFileTime(time: Date) {
  const yyyy = time.getFullYear()
  const MM = String(time.getMonth() + 1).padStart(2, '0')
  const dd = String(time.getDate()).padStart(2, '0')
  const HH = String(time.getHours()).padStart(2, '0')
  const mm = String(time.getMinutes()).padStart(2, '0')
  return `${yyyy}${MM}${dd}${HH}${mm}`
}

function downloadJsonFile(data: unknown, basename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const safeName = basename.replace(/[\\/:*?"<>|]/g, '_')
  link.href = url
  link.download = `${safeName}_${formatExportFileTime(new Date())}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

interface UseParamSelectDialogParams {
  modelValueRef: Ref<boolean>
}

export function useParamSelectDialog({
  modelValueRef,
}: UseParamSelectDialogParams) {
  const AITStore = aitMultipleRealTimeTelemetryStore()
  const monitorStore = telemetryCustomParamMonitorStore()

  const dialogContainer = ref<HTMLElement>()
  const { height: containerHeight } = useElementSize(dialogContainer)
  const packagePanelHeight = computed(() =>
    Math.max(containerHeight.value - 140, 180)
  )
  const satelliteTreeHeight = computed(() =>
    Math.max(packagePanelHeight.value - 52, 120)
  )

  const satelliteSearchText = ref('')
  const paramSearchText = ref('')
  const quickParamSearchText = ref('')
  const groupSearchText = ref('')
  const groupName = ref('')
  const activeGroupId = computed({
    get: () => monitorStore.activeGroupId,
    set: (value: string) => monitorStore.setActiveGroupId(value),
  })
  const restorePackageValues = ref<string[]>([])
  const groupImportInputRef = ref<HTMLInputElement>()
  const selectedGroupIds = ref<string[]>([])
  const groupListTableRef = ref()

  const satelliteTreeAllRows = computed<SatelliteTreeRow[]>(() => {
    const nodeMap = AITStore.satelliteIdMap || {}
    const allNodes = Object.values(nodeMap) as SatelliteTreeNode[]
    if (!allNodes.length) return []

    const childIdSet = new Set<string>()
    allNodes.forEach((node) => {
      ;(node.children || []).forEach((child) => childIdSet.add(child.value))
    })

    const rootNodes = allNodes.filter((node) => !childIdSet.has(node.value))
    const rows: SatelliteTreeRow[] = []

    const walk = (nodes: SatelliteTreeNode[], parentId = '') => {
      nodes.forEach((node) => {
        rows.push({
          id: node.value,
          parentId,
          label: node.label,
          isLeaf: !node.children?.length,
        })
        if (node.children?.length) {
          walk(node.children, node.value)
        }
      })
    }

    walk(rootNodes)
    return rows
  })

  const satelliteTreeRows = computed<SatelliteTreeRow[]>(() => {
    const keyword = satelliteSearchText.value.trim()
    if (!keyword) return satelliteTreeAllRows.value

    const nodeMap = AITStore.satelliteIdMap || {}
    const allNodes = Object.values(nodeMap) as SatelliteTreeNode[]
    if (!allNodes.length) return []

    const childIdSet = new Set<string>()
    allNodes.forEach((node) => {
      ;(node.children || []).forEach((child) => childIdSet.add(child.value))
    })
    const rootNodes = allNodes.filter((node) => !childIdSet.has(node.value))

    const filterTree = (nodes: SatelliteTreeNode[]): SatelliteTreeNode[] =>
      nodes
        .map((node) => {
          const children = node.children ? filterTree(node.children) : []
          const selfMatched = matchKeywordIgnoreCase(node.label, keyword)
          if (selfMatched || children.length) {
            return {
              ...node,
              children,
            }
          }
          return null
        })
        .filter(Boolean) as SatelliteTreeNode[]

    const filteredRootNodes = filterTree(rootNodes)
    const rows: SatelliteTreeRow[] = []
    const walk = (nodes: SatelliteTreeNode[], parentId = '') => {
      nodes.forEach((node) => {
        rows.push({
          id: node.value,
          parentId,
          label: node.label,
          isLeaf: !node.children?.length,
        })
        if (node.children?.length) {
          walk(node.children, node.value)
        }
      })
    }
    walk(filteredRootNodes)
    return rows
  })

  const selectedSatelliteIds = ref<string[]>([])
  const satelliteTreeTableRef = ref()
  // 当前参数表展示的数据（仅当前包）
  const selectedParamRows = ref<ParamTableRow[]>([])
  // 已浏览过包的参数缓存（用于累计选择、树展示、保存）
  const selectedParamCatalogRows = ref<ParamTableRow[]>([])
  /** 选中的参数 key（与 ParamTableRow.paramKey 一致） */
  const selectedParamKeys = ref<string[]>([])
  const paramTableRef = ref()
  const selectedTreeTableRef = ref()
  const selectedTreeIds = ref<string[]>([])
  const selectedPackagePayload = ref<SelectedPackagePayload | null>(null)
  /** 应用已有分组时，用参数名称列表做恢复（跨卫星/跨包一致） */
  const pendingRestoreParamNames = ref<string[] | null>(null)
  const savedGroups = ref<SavedGroup[]>([])

  /** 当前已选参数所在分包 value（持久化 packageValues；由勾选参数推导） */
  const checkedPackageValues = computed(() => {
    const keySet = new Set(selectedParamKeys.value.map((k) => String(k)))
    const set = new Set<string>()
    selectedParamCatalogRows.value.forEach((row) => {
      if (row.packageValue && keySet.has(String(row.paramKey))) {
        set.add(row.packageValue)
      }
    })
    return [...set]
  })

  const filteredSavedGroups = computed(() => {
    const keyword = groupSearchText.value.trim()
    if (!keyword) return savedGroups.value
    return savedGroups.value.filter((item) =>
      matchKeywordIgnoreCase(item.name, keyword)
    )
  })

  const filteredParamRows = computed<ParamTableRow[]>(() => {
    const keyword = paramSearchText.value.trim()
    if (!keyword) return selectedParamRows.value
    return selectedParamRows.value.filter(
      (item) =>
        matchKeywordIgnoreCase(item.pn, keyword) ||
        matchKeywordIgnoreCase(item.pc, keyword)
    )
  })

  const quickParamResultLimit = 80
  const quickMatchedParamRows = computed<ParamTableRow[]>(() => {
    const keyword = quickParamSearchText.value.trim()
    if (!keyword) return []
    return selectedParamCatalogRows.value.filter(
      (item) =>
        matchKeywordIgnoreCase(item.pn, keyword) ||
        matchKeywordIgnoreCase(item.pc, keyword) ||
        matchKeywordIgnoreCase(item.packageLabel || '', keyword)
    )
  })
  const quickFilteredParamRows = computed<ParamTableRow[]>(() =>
    quickMatchedParamRows.value.slice(0, quickParamResultLimit)
  )
  const quickParamTotal = computed(() => quickMatchedParamRows.value.length)
  const paramCatalogCount = computed(() => selectedParamCatalogRows.value.length)

  const selectedSatelliteLeafIds = computed(() => {
    // 注意：卫星筛选只影响左侧树的展示，不影响“已选卫星/已选参数”的计算
    const rowMap = new Map(
      satelliteTreeAllRows.value.map((row) => [row.id, row])
    )
    return selectedSatelliteIds.value.filter((id) => rowMap.get(id)?.isLeaf)
  })

  const satelliteLabelMap = computed(() => {
    const map = new Map<string, string>()
    const nodeMap = AITStore.satelliteIdMap || {}
    Object.values(nodeMap).forEach((node: { value: string; label: string }) => {
      map.set(node.value, node.label)
    })
    return map
  })

  const selectedTreeRows = computed<SelectedTreeRow[]>(() => {
    const checkedParamRows = selectedParamCatalogRows.value.filter((row) =>
      selectedParamKeys.value.includes(row.paramKey)
    )
    if (!selectedSatelliteLeafIds.value.length || !checkedParamRows.length)
      return []

    const rows: SelectedTreeRow[] = []
    const paramRowsByPackage = checkedParamRows.reduce<
      Record<string, ParamTableRow[]>
    >((acc, row) => {
      const key = row.packageLabel || '未分组包'
      if (!acc[key]) acc[key] = []
      acc[key].push(row)
      return acc
    }, {})

    selectedSatelliteLeafIds.value.forEach((satId) => {
      const satLabel = satelliteLabelMap.value.get(satId) || satId
      const satNodeId = `sat-${satId}`
      rows.push({
        id: satNodeId,
        parentId: '',
        label: satLabel,
        nodeType: 'satellite',
      })

      Object.entries(paramRowsByPackage).forEach(([pkgLabel, params]) => {
        const pkgNodeId = `${satNodeId}-pkg-${pkgLabel}`
        rows.push({
          id: pkgNodeId,
          parentId: satNodeId,
          label: pkgLabel,
          nodeType: 'package',
        })
        params.forEach((param) => {
          const satParamId = param.paramIdMap?.[satId]
          rows.push({
            id: `${pkgNodeId}-param-${param.paramKey}`,
            parentId: pkgNodeId,
            label: `${param.pc} ${param.pn}`,
            nodeType: 'param',
            paramId: satParamId ? String(satParamId) : undefined,
          })
        })
      })
    })
    return rows
  })

  const syncParamSelectionToTable = async () => {
    await nextTick()
    const table = paramTableRef.value
    if (!table) return
    // 参数表实际渲染数据可能是 filteredParamRows（搜索过滤后），回显需要以当前渲染数据为准
    filteredParamRows.value.forEach((row) => {
      table.setCheckboxRow(row, selectedParamKeys.value.includes(row.paramKey))
    })
  }

  const loadSavedGroups = () => {
    try {
      const raw = localStorage.getItem(SAVED_GROUPS_STORAGE_KEY)
      if (!raw) {
        savedGroups.value = []
        return
      }
      const parsed = JSON.parse(raw)
      const list = Array.isArray(parsed) ? parsed : []
      savedGroups.value = list
        .map(normalizeSavedGroupItem)
        .filter((g): g is SavedGroup => g !== null)
    } catch {
      savedGroups.value = []
    }
  }

  watch(
    [filteredSavedGroups, selectedGroupIds],
    async () => {
      await nextTick()
      const table = groupListTableRef.value
      if (!table) return
      filteredSavedGroups.value.forEach((row) => {
        table.setCheckboxRow(row, selectedGroupIds.value.includes(row.id))
      })
    },
    { deep: true, immediate: true }
  )

  watch(
    [filteredSavedGroups, activeGroupId],
    async () => {
      await nextTick()
      const table = groupListTableRef.value
      if (!table) return
      const row = filteredSavedGroups.value.find(
        (item) => item.id === activeGroupId.value
      )
      if (row) {
        table.setCurrentRow?.(row)
        return
      }
      // activeGroupId 为空/当前分组不存在时，清除旧的 current 高亮
      table.clearCurrentRow?.()
    },
    { immediate: true }
  )

  // 参数搜索/过滤后，需要把已选择的参数勾选回显
  watch(
    [filteredParamRows, selectedParamKeys],
    () => {
      syncParamSelectionToTable()
    },
    { deep: true }
  )

  watch(
    selectedTreeRows,
    async () => {
      await nextTick()
      selectedTreeTableRef.value?.setAllTreeExpand?.(true)
    },
    { immediate: true }
  )

  watch(
    savedGroups,
    (groups) => {
      localStorage.setItem(SAVED_GROUPS_STORAGE_KEY, JSON.stringify(groups))
      // 同页签写 localStorage 不会触发 storage 事件，显式广播给左侧分组面板刷新
      window.dispatchEvent(
        new CustomEvent('custom-param-groups-updated', {
          detail: { key: SAVED_GROUPS_STORAGE_KEY },
        })
      )
    },
    { deep: true }
  )

  watch(
    modelValueRef,
    async (visibleNow) => {
      if (!visibleNow) return
      loadSavedGroups()
      const groupId = monitorStore.activeGroupId
      if (!groupId) return
      const target = savedGroups.value.find((g) => g.id === String(groupId))
      if (!target) return

      // 打开弹窗等同于点击该分组：强制清空当前弹窗状态，再执行回显
      selectedParamRows.value = []
      selectedParamCatalogRows.value = []
      selectedParamKeys.value = []
      selectedPackagePayload.value = null
      restorePackageValues.value = []
      pendingRestoreParamNames.value = null

      await applySavedGroup(target, { forceReset: true })
    },
    { immediate: true }
  )

  const handleSatelliteCheckboxChange = ({ checked, row }: any) => {
    if (checked) {
      if (!selectedSatelliteIds.value.includes(row.id)) {
        selectedSatelliteIds.value.push(row.id)
      }
      return
    }
    selectedSatelliteIds.value = selectedSatelliteIds.value.filter(
      (id) => id !== row.id
    )
  }

  const handleSatelliteCheckboxAll = ({ checked, records }: any) => {
    if (checked) {
      selectedSatelliteIds.value = records.map(
        (item: SatelliteTreeRow) => item.id
      )
      return
    }
    selectedSatelliteIds.value = []
  }

  const handleSatelliteRowClick = ({ row, column }: any) => {
    if (column?.type === 'checkbox') return
    const table = satelliteTreeTableRef.value
    if (!table) return
    const checkedRows = table.getCheckboxRecords?.() || []
    const isChecked = checkedRows.some(
      (item: SatelliteTreeRow) => item.id === row.id
    )
    table.setCheckboxRow(row, !isChecked)
    const latestCheckedRows = table.getCheckboxRecords?.() || []
    selectedSatelliteIds.value = latestCheckedRows.map(
      (item: SatelliteTreeRow) => item.id
    )
  }

  const handleSatelliteSelectionUpdate = (ids: string[]) => {
    selectedSatelliteIds.value = ids
  }

  const resolvedSaveGroupName = computed(() => groupName.value.trim())
  const canSaveGroup = computed(() => Boolean(resolvedSaveGroupName.value))

  const saveGroupButtonLabel = computed(() => {
    if (!resolvedSaveGroupName.value) return '新增'
    return savedGroups.value.some((g) => g.name === resolvedSaveGroupName.value)
      ? '覆盖'
      : '新增'
  })

  const saveGroup = () => {
    const name = resolvedSaveGroupName.value
    if (!name) {
      ElMessage.warning('分组名称不能为空')
      return
    }
    if (!selectedSatelliteLeafIds.value.length) {
      ElMessage.warning('请先选择卫星')
      return
    }
    if (!selectedParamKeys.value.length) {
      ElMessage.warning('请先选择参数')
      return
    }
    const selectedParamRowsMap = new Map(
      selectedParamCatalogRows.value.map((item) => [
        String(item.paramKey),
        item,
      ])
    )
    const paramIdMap = selectedSatelliteLeafIds.value.reduce<
      Record<string, Record<string, string>>
    >((acc, satId) => {
      const inner: Record<string, string> = {}
      selectedParamKeys.value.forEach((key) => {
        const row = selectedParamRowsMap.get(String(key))
        if (!row) return
        const pid = row.paramIdMap?.[satId]
        if (!pid) return
        inner[`${row.pc}_${row.pn}`] = String(pid)
      })
      if (Object.keys(inner).length) acc[satId] = inner
      return acc
    }, {})
    if (!Object.keys(paramIdMap).length) {
      ElMessage.warning('请先选择包')
      return
    }
    const existingIndex = savedGroups.value.findIndex((g) => g.name === name)
    /** 仅从已选参数行反推的包 value（兜底；多包同源 paramKey 会丢归属） */
    const fromRowsDedupe = [
      ...new Set(
        selectedParamKeys.value
          .map((key) => selectedParamRowsMap.get(String(key)))
          .filter((row): row is ParamTableRow => Boolean(row))
          .map((row) => row.packageValue)
          .filter((v): v is string => Boolean(v?.length))
      ),
    ]
    const pkgListResolved =
      checkedPackageValues.value.length > 0
        ? [...checkedPackageValues.value]
        : fromRowsDedupe.length > 0
          ? fromRowsDedupe
          : selectedPackagePayload.value?.packageValues?.length
            ? [...selectedPackagePayload.value.packageValues]
            : selectedPackagePayload.value?.value
              ? [selectedPackagePayload.value.value]
              : []

    const group: SavedGroup = {
      id:
        existingIndex >= 0
          ? savedGroups.value[existingIndex].id
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      satelliteIds: [...selectedSatelliteLeafIds.value],
      packageValue:
        pkgListResolved[0] || selectedPackagePayload.value?.value || '',
      paramIdMap,
    }
    if (pkgListResolved.length >= 1) {
      group.packageValues = pkgListResolved
    }
    if (existingIndex >= 0) {
      // 用新数组替换，避免 splice 原地变更时未触发 watch(savedGroups) → localStorage 与 custom-param-groups-updated 不落盘、侧栏不分组列表不刷新
      savedGroups.value = [
        ...savedGroups.value.slice(0, existingIndex),
        group,
        ...savedGroups.value.slice(existingIndex + 1),
      ]
      ElMessage.success('分组已覆盖')
    } else {
      savedGroups.value = [group, ...savedGroups.value]
      ElMessage.success('分组保存成功')
    }
    activeGroupId.value = group.id
  }

  const removeSavedGroup = (groupId: string) => {
    savedGroups.value = savedGroups.value.filter((item) => item.id !== groupId)
    if (activeGroupId.value === groupId) {
      activeGroupId.value = ''
    }
    selectedGroupIds.value = selectedGroupIds.value.filter(
      (id) => id !== groupId
    )
  }

  const exportSavedGroup = (group: SavedGroup) => {
    downloadJsonFile(group, group.name || 'group')
  }

  const exportSelectedGroups = () => {
    if (!selectedGroupIds.value.length) {
      ElMessage.warning('请先勾选分组')
      return
    }
    const picked = savedGroups.value.filter((item) =>
      selectedGroupIds.value.includes(item.id)
    )
    if (!picked.length) {
      ElMessage.warning('勾选分组不存在')
      return
    }
    picked.forEach((group) => downloadJsonFile(group, group.name || 'group'))
  }

  const handleGroupCheckboxChange = ({ checked, row }: any) => {
    if (checked) {
      if (!selectedGroupIds.value.includes(row.id)) {
        selectedGroupIds.value.push(row.id)
      }
      return
    }
    selectedGroupIds.value = selectedGroupIds.value.filter(
      (id) => id !== row.id
    )
  }

  const handleGroupCheckboxAll = ({ checked, records }: any) => {
    if (checked) {
      selectedGroupIds.value = records.map((item: SavedGroup) => item.id)
      return
    }
    selectedGroupIds.value = []
  }

  /**
   * 应用左侧「已有分组」到当前弹窗：卫星、分组名、分包回显指令与待恢复参数名集合。
   * 分包列表由 SourcePackagePanel.getParamGroup 异步拉取；首点时常晚于本函数结束，需配合
   * 子组件 watch（tabItems 就绪后再 emit restore-packages）+ 下方 nextTick 兜底补勾。
   */
  const applySavedGroup = async (
    group: SavedGroup,
    opts?: { forceReset?: boolean }
  ) => {
    const reapplySameGroup = activeGroupId.value === group.id
    activeGroupId.value = group.id
    groupName.value = group.name
    // 与分组绑定的卫星勾选，会触发分包面板的 getParamGroup（异步）
    selectedSatelliteIds.value = [...group.satelliteIds]
    const pkgVals = group.packageValues?.length
      ? [...group.packageValues]
      : group.packageValue
        ? [group.packageValue]
        : []
    // 驱动子组件按保存的 packageValue(s) 匹配分包并 emit restore-packages
    restorePackageValues.value = pkgVals
    const nameSet = new Set<string>()
    Object.values(group.paramIdMap || {}).forEach((inner) => {
      Object.keys(inner || {}).forEach((pn) => nameSet.add(pn))
    })
    // paramIdMap 的键与 buildParamNameKey 一致，catalog 合并后再勾回 selectedParamKeys
    pendingRestoreParamNames.value = Array.from(nameSet)
    // 换分组时清空参数勾选；同一分组连点保留勾选，避免分包 watch 未及时跑完时出现空表闪烁
    // 但弹窗打开需要等同于“点击”，因此支持 forceReset
    if (!reapplySameGroup || opts?.forceReset) {
      selectedParamKeys.value = []
    }
    await syncSatelliteSelectionToTable()
    // 等待子组件完成 getParamGroup → merge catalog → handlePackagesRestored 一帧后再兜底
    await nextTick()
    await nextTick()
    runPendingRestoreFromCatalog()
    await syncParamSelectionToTable()
  }

  const handleSavedGroupRowClick = ({ row, column }: any) => {
    if (column?.type === 'checkbox' || column?.field === '_actions') return
    void applySavedGroup(row)
  }

  const triggerImportGroup = () => {
    groupImportInputRef.value?.click()
  }

  const handleImportGroup = async (event: Event) => {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      const list = Array.isArray(parsed) ? parsed : [parsed]
      const normalized = list
        .map((item: any, index: number) =>
          normalizeSavedGroupItem({
            ...item,
            id: item?.id || `import-${Date.now()}-${index}`,
          })
        )
        .filter((g): g is SavedGroup => g !== null)
      if (!normalized.length) {
        ElMessage.warning('导入数据格式不正确')
        return
      }
      savedGroups.value = [...normalized, ...savedGroups.value]
      ElMessage.success('分组导入成功')
    } catch {
      ElMessage.error('导入失败，请检查 JSON 格式')
    } finally {
      input.value = ''
    }
  }

  function itemToPayload(item: PanelPackageItem): SelectedPackagePayload {
    return {
      label: item.label,
      value: item.value,
      paramList: item.paramList || [],
    }
  }

  function mergeCatalogPayloads(payloads: SelectedPackagePayload[]) {
    const rowByKey = new Map<string, ParamTableRow>()
    for (const payload of payloads) {
      for (const item of payload.paramList) {
        const pk = String(item.pc || item.pn)
        const existed = rowByKey.get(pk)
        rowByKey.set(pk, {
          pc: item.pc,
          pn: item.pn,
          paramKey: pk,
          // 同一参数可能按卫星拆分返回，需合并每次返回的卫星 paramId 映射，避免被后一次覆盖
          paramIdMap: {
            ...(existed?.paramIdMap || {}),
            ...(item.paramIdMap || {}),
          },
          packageLabel: payload.label,
          packageValue: payload.value,
        })
      }
    }
    const merged = Array.from(rowByKey.values())
    const rowMap = new Map(
      selectedParamCatalogRows.value.map((row) => [String(row.paramKey), row])
    )
    merged.forEach((row) => rowMap.set(String(row.paramKey), row))
    selectedParamCatalogRows.value = Array.from(rowMap.values())
  }

  function handlePackagesLoaded(items: PanelPackageItem[]) {
    if (!items.length) return
    selectedParamCatalogRows.value = []
    mergeCatalogPayloads(items.map(itemToPayload))
    const validKeys = new Set(
      selectedParamCatalogRows.value.map((row) => String(row.paramKey))
    )
    selectedParamKeys.value = selectedParamKeys.value.filter((key) =>
      validKeys.has(String(key))
    )
    runPendingRestoreFromCatalog()
  }

  function setViewPayload(payload: SelectedPackagePayload) {
    selectedParamRows.value = payload.paramList.map((item) => ({
      pc: item.pc,
      pn: item.pn,
      paramKey: String(item.pc || item.pn),
      paramIdMap: item.paramIdMap || {},
      packageLabel: payload.label,
      packageValue: payload.value,
    }))
    selectedPackagePayload.value = { ...payload }
  }

  function runPendingRestoreFromCatalog() {
    if (!pendingRestoreParamNames.value) return
    const valid = new Set(
      selectedParamCatalogRows.value.map((row) => buildParamNameKey(row))
    )
    const restoredNames = pendingRestoreParamNames.value.filter((name) =>
      valid.has(name)
    )
    const restoredKeys = selectedParamCatalogRows.value
      .filter((row) => restoredNames.includes(buildParamNameKey(row)))
      .map((row) => row.paramKey)
    selectedParamKeys.value = Array.from(
      new Set([...selectedParamKeys.value, ...restoredKeys])
    )
    const stillPending = pendingRestoreParamNames.value.filter(
      (n) => !valid.has(n)
    )
    pendingRestoreParamNames.value =
      stillPending.length > 0 ? stillPending : null
  }

  /** 点击分包名称：仅切换右侧参数表到该包，合并该包元数据进 catalog */
  const handleViewPackage = (item: PanelPackageItem) => {
    const payload = itemToPayload(item)
    mergeCatalogPayloads([payload])
    setViewPayload(payload)
    runPendingRestoreFromCatalog()
    paramSearchText.value = ''
    syncParamSelectionToTable()
    restorePackageValues.value = []
  }

  /** checkbox：全选 / 全不选该包参数 */
  const handleTogglePackageParams = (
    item: PanelPackageItem,
    selectAll: boolean
  ) => {
    const payload = itemToPayload(item)
    mergeCatalogPayloads([payload])
    const keysInPkg = item.paramList.map((p) => String(p.pc || p.pn))
    const keysSet = new Set(keysInPkg)
    if (selectAll) {
      selectedParamKeys.value = Array.from(
        new Set([...selectedParamKeys.value, ...keysInPkg])
      )
    } else {
      selectedParamKeys.value = selectedParamKeys.value.filter(
        (k) => !keysSet.has(String(k))
      )
    }
    if (selectedPackagePayload.value?.value === payload.value) {
      setViewPayload(payload)
    }
    runPendingRestoreFromCatalog()
    syncParamSelectionToTable()
    restorePackageValues.value = []
  }

  /** 回显：已合并多包 catalog，首包作为当前列表 */
  const handlePackagesRestored = (matchedItems: PanelPackageItem[]) => {
    if (!matchedItems.length) return
    const payloads = matchedItems.map(itemToPayload)
    mergeCatalogPayloads(payloads)
    setViewPayload(payloads[0])
    runPendingRestoreFromCatalog()
    paramSearchText.value = ''
    syncParamSelectionToTable()
    restorePackageValues.value = []
  }

  /** 保存的分包 value 在当前接口中无法匹配时，清空回显指令，由分包面板兜底切到首个包视图 */
  const handlePackageRestoreMiss = () => {
    restorePackageValues.value = []
  }

  /** 无卫星或无分包数据 */
  const handlePackagesCleared = () => {
    selectedPackagePayload.value = null
    paramSearchText.value = ''
    restorePackageValues.value = []
    selectedParamRows.value = []
    selectedParamCatalogRows.value = []
    selectedParamKeys.value = []
    pendingRestoreParamNames.value = null
  }

  const handleParamCheckboxChange = ({ checked, row }: any) => {
    if (checked) {
      if (!selectedParamKeys.value.includes(row.paramKey)) {
        selectedParamKeys.value.push(row.paramKey)
      }
      return
    }
    selectedParamKeys.value = selectedParamKeys.value.filter(
      (key) => key !== row.paramKey
    )
  }

  const handleParamCheckboxAll = ({ checked, records }: any) => {
    const recordKeys = records.map((item: ParamTableRow) => item.paramKey)
    if (checked) {
      selectedParamKeys.value = Array.from(
        new Set([...selectedParamKeys.value, ...recordKeys])
      )
      return
    }
    const removeSet = new Set(recordKeys)
    selectedParamKeys.value = selectedParamKeys.value.filter(
      (key) => !removeSet.has(key)
    )
  }

  const handleParamRowClick = ({ row, column }: any) => {
    if (column?.type === 'checkbox') return
    const table = paramTableRef.value
    if (!table) return
    const checkedRows = table.getCheckboxRecords?.() || []
    const isChecked = checkedRows.some(
      (item: ParamTableRow) => item.paramKey === row.paramKey
    )
    table.setCheckboxRow(row, !isChecked)
    const latestCheckedRows = table.getCheckboxRecords?.() || []
    const latestCheckedKeySet = new Set<string>(
      latestCheckedRows.map((item: ParamTableRow) => String(item.paramKey))
    )
    const currentPageKeySet = new Set(
      selectedParamRows.value.map((item) => item.paramKey)
    )
    const retained = selectedParamKeys.value.filter(
      (k) => !currentPageKeySet.has(k)
    )
    selectedParamKeys.value = [...retained, ...Array.from(latestCheckedKeySet)]
  }

  const toggleQuickParam = async (row: ParamTableRow) => {
    const key = String(row.paramKey)
    if (selectedParamKeys.value.includes(key)) {
      selectedParamKeys.value = selectedParamKeys.value.filter(
        (item) => String(item) !== key
      )
    } else {
      selectedParamKeys.value = [...selectedParamKeys.value, key]
    }
    await nextTick()
    await syncParamSelectionToTable()
  }

  const selectFirstQuickParam = async () => {
    const first = quickFilteredParamRows.value[0]
    if (!first) return
    if (!selectedParamKeys.value.includes(first.paramKey)) {
      selectedParamKeys.value = [...selectedParamKeys.value, first.paramKey]
    }
    await nextTick()
    await syncParamSelectionToTable()
  }

  const selectQuickParamRows = async () => {
    if (!quickFilteredParamRows.value.length) return
    selectedParamKeys.value = Array.from(
      new Set([
        ...selectedParamKeys.value,
        ...quickFilteredParamRows.value.map((row) => row.paramKey),
      ])
    )
    await nextTick()
    await syncParamSelectionToTable()
  }

  const clearQuickParamSearch = () => {
    quickParamSearchText.value = ''
  }

  const handleSelectedTreeCheckboxChange = ({ checked, row }: any) => {
    if (checked) {
      if (!selectedTreeIds.value.includes(row.id)) {
        selectedTreeIds.value.push(row.id)
      }
      return
    }
    selectedTreeIds.value = selectedTreeIds.value.filter((id) => id !== row.id)
  }

  const handleSelectedTreeCheckboxAll = ({ checked, records }: any) => {
    if (checked) {
      selectedTreeIds.value = records.map((item: SelectedTreeRow) => item.id)
      return
    }
    selectedTreeIds.value = []
  }

  const handleSelectedTreeRowClick = ({ row, column }: any) => {
    if (column?.type === 'checkbox') return
    const table = selectedTreeTableRef.value
    if (!table) return
    const checkedRows = table.getCheckboxRecords?.() || []
    const isChecked = checkedRows.some(
      (item: SelectedTreeRow) => item.id === row.id
    )
    table.setCheckboxRow(row, !isChecked)
    const latestCheckedRows = table.getCheckboxRecords?.() || []
    selectedTreeIds.value = latestCheckedRows.map(
      (item: SelectedTreeRow) => item.id
    )
  }

  const removeSelectedParams = async () => {
    if (!selectedTreeIds.value.length) return
    const rowMap = new Map(selectedTreeRows.value.map((row) => [row.id, row]))
    const childrenMap = new Map<string, SelectedTreeRow[]>()
    selectedTreeRows.value.forEach((row) => {
      const list = childrenMap.get(row.parentId) || []
      list.push(row)
      childrenMap.set(row.parentId, list)
    })

    const removeParamKeySet = new Set<string>()
    const extractParamKey = (id: string) => {
      const idx = id.lastIndexOf('-param-')
      return idx >= 0 ? id.slice(idx + '-param-'.length) : ''
    }
    const walkDescendants = (nodeId: string) => {
      const children = childrenMap.get(nodeId) || []
      children.forEach((child) => {
        if (child.nodeType === 'param') {
          const key = extractParamKey(child.id)
          if (key) removeParamKeySet.add(key)
        }
        walkDescendants(child.id)
      })
    }

    selectedTreeIds.value.forEach((id) => {
      const row = rowMap.get(id)
      if (!row) return
      if (row.nodeType === 'param') {
        const key = extractParamKey(row.id)
        if (key) removeParamKeySet.add(key)
        return
      }
      walkDescendants(row.id)
    })

    if (!removeParamKeySet.size) return
    selectedParamKeys.value = selectedParamKeys.value.filter(
      (key) => !removeParamKeySet.has(key)
    )
    selectedTreeIds.value = []

    await nextTick()
    // 当前参数表可能处于搜索过滤态，统一走同步方法回显勾选
    await syncParamSelectionToTable()
  }

  const removeParamKeys = async (paramKeys: string[]) => {
    const removeSet = new Set(paramKeys.map((key) => String(key)))
    if (!removeSet.size) return
    selectedParamKeys.value = selectedParamKeys.value.filter(
      (key) => !removeSet.has(String(key))
    )
    selectedTreeIds.value = selectedTreeIds.value.filter(
      (id) =>
        ![...removeSet].some((key) => id.endsWith(`-param-${String(key)}`))
    )
    await nextTick()
    await syncParamSelectionToTable()
  }

  const clearSelectedParams = async () => {
    selectedParamKeys.value = []
    selectedTreeIds.value = []
    await nextTick()
    await syncParamSelectionToTable()
  }

  /**
   * 重置：清空所有勾选数据（卫星/参数/右侧已选树/回显的分包状态）
   * 注意：不影响左侧保存分组列表与当前 groupName（只是清当前筛选状态）
   */
  const resetAllSelections = () => {
    // 输入框重置（搜索/名称）
    satelliteSearchText.value = ''
    paramSearchText.value = ''
    quickParamSearchText.value = ''
    groupSearchText.value = ''
    groupName.value = ''

    // 清空分组列表选中态（分组面板 checkbox）
    selectedGroupIds.value = []
    // 清空分组高亮（与左侧分组面板共享）
    monitorStore.setActiveGroupId('')

    selectedSatelliteIds.value = []
    selectedTreeIds.value = []
    // 统一走现有的“无卫星或无分包数据”重置逻辑
    selectedPackagePayload.value = null
    restorePackageValues.value = []
    selectedParamRows.value = []
    selectedParamCatalogRows.value = []
    selectedParamKeys.value = []
    pendingRestoreParamNames.value = null
  }

  /**
   * 与「保存分组」/ localStorage 中 SavedGroup[] 单项结构一致。
   */
  const getConfirmedSavedGroup = (): SavedGroup | null => {
    if (!selectedSatelliteLeafIds.value.length) return null
    if (!selectedParamKeys.value.length) return null

    const selectedKeySet = new Set(
      selectedParamKeys.value.map((k) => String(k))
    )
    const rows = selectedParamCatalogRows.value.filter((row) =>
      selectedKeySet.has(String(row.paramKey))
    )
    const paramIdMap = selectedSatelliteLeafIds.value.reduce<
      Record<string, Record<string, string>>
    >((acc, satId) => {
      const inner: Record<string, string> = {}
      rows.forEach((row) => {
        const pid = row.paramIdMap?.[satId]
        if (!pid) return
        inner[buildParamNameKey(row)] = String(pid)
      })
      if (Object.keys(inner).length) acc[satId] = inner
      return acc
    }, {})

    if (!Object.keys(paramIdMap).length) return null

    const fromRowsDedupe = [
      ...new Set(
        rows
          .map((r) => r.packageValue)
          .filter((v): v is string => Boolean(v?.length))
      ),
    ]
    const pkgListResolved =
      checkedPackageValues.value.length > 0
        ? [...checkedPackageValues.value]
        : fromRowsDedupe.length > 0
          ? fromRowsDedupe
          : selectedPackagePayload.value?.packageValues?.length
            ? [...selectedPackagePayload.value.packageValues]
            : selectedPackagePayload.value?.value
              ? [selectedPackagePayload.value.value]
              : []
    const firstPkgLabel = rows.map((r) => r.packageLabel).find(Boolean)
    const sg: SavedGroup = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: groupName.value.trim() || DEFAULT_SAVED_GROUP_NAME,
      satelliteIds: [...selectedSatelliteLeafIds.value],
      packageValue:
        pkgListResolved[0] ||
        selectedPackagePayload.value?.value ||
        firstPkgLabel ||
        '',
      paramIdMap,
    }
    if (pkgListResolved.length >= 1) {
      sg.packageValues = pkgListResolved
    }
    return sg
  }

  const getConfirmApplyPayload = (): {
    rows: DisplayRow[]
    satelliteCount: number
    paramCount: number
  } | null => {
    const sg = getConfirmedSavedGroup()
    if (!sg) return null

    const metaByParamNameKey = new Map(
      selectedParamCatalogRows.value.map((r) => [buildParamNameKey(r), r])
    )
    const sourceFallback = sg.packageValue || '未命名包'

    const displayRows: DisplayRow[] = []
    sg.satelliteIds.forEach((satId) => {
      const satelliteName = satelliteLabelMap.value.get(satId) || satId
      const modelName = (
        AITStore.satelliteIdNameMap?.[satId]?.cnName ?? ''
      ).trim()
      const inner = sg.paramIdMap?.[satId] || {}
      Object.entries(inner).forEach(([paramNameKey, paramId]) => {
        if (!paramId) return
        const meta = metaByParamNameKey.get(String(paramNameKey))
        displayRows.push({
          satelliteName,
          modelName,
          sourceLabel: meta?.packageLabel || sourceFallback,
          paramName: meta?.pn ?? paramNameKey,
          paramCode: meta?.pc ?? '',
          paramId: String(paramId),
          currentValue: '',
          unit: '',
          updateTime: '',
        })
      })
    })

    const paramNameSet = new Set<string>()
    Object.values(sg.paramIdMap || {}).forEach((inner) => {
      Object.keys(inner || {}).forEach((pn) => paramNameSet.add(pn))
    })
    return {
      rows: displayRows,
      satelliteCount: sg.satelliteIds.length,
      paramCount: paramNameSet.size,
    }
  }

  return {
    dialogContainer,
    packagePanelHeight,
    satelliteTreeHeight,
    satelliteSearchText,
    paramSearchText,
    quickParamSearchText,
    groupSearchText,
    groupName,
    activeGroupId,
    canSaveGroup,
    saveGroupButtonLabel,
    restorePackageValues,
    groupImportInputRef,
    selectedGroupIds,
    groupListTableRef,
    satelliteTreeRows,
    selectedSatelliteIds,
    satelliteTreeTableRef,
    selectedParamRows,
    selectedParamKeys,
    paramTableRef,
    selectedTreeTableRef,
    selectedTreeIds,
    savedGroups,
    filteredSavedGroups,
    filteredParamRows,
    quickFilteredParamRows,
    quickParamTotal,
    paramCatalogCount,
    selectedSatelliteLeafIds,
    selectedTreeRows,
    handleSatelliteCheckboxChange,
    handleSatelliteCheckboxAll,
    handleSatelliteRowClick,
    handleSatelliteSelectionUpdate,
    saveGroup,
    removeSavedGroup,
    exportSavedGroup,
    exportSelectedGroups,
    handleGroupCheckboxChange,
    handleGroupCheckboxAll,
    handleSavedGroupRowClick,
    triggerImportGroup,
    handleImportGroup,
    handleViewPackage,
    handleTogglePackageParams,
    handlePackagesLoaded,
    handlePackagesRestored,
    handlePackageRestoreMiss,
    handlePackagesCleared,
    handleParamCheckboxChange,
    handleParamCheckboxAll,
    handleParamRowClick,
    toggleQuickParam,
    selectFirstQuickParam,
    selectQuickParamRows,
    clearQuickParamSearch,
    handleSelectedTreeCheckboxChange,
    handleSelectedTreeCheckboxAll,
    handleSelectedTreeRowClick,
    removeSelectedParams,
    removeParamKeys,
    clearSelectedParams,
    resetAllSelections,
    getConfirmApplyPayload,
    getConfirmedSavedGroup,
  }
}

export type { DisplayRow } from './types'
