<template>
  <BaseDialog
    v-model:visible="visible"
    :showFullScreen="true"
    :isFullScreen="false"
    :showHeader="false"
    contentClass="upload-dialog"
    class="optimized-param-select-dialog"
    :dismissableMask="true"
    width="88%"
  >
    <div ref="paramSelectContainer" class="optimized-param-select">
      <header class="selector-topbar">
        <div>
          <div class="selector-title">
            参数选择与配置管理
            <span v-if="App.satellite" class="soft-tag">
              {{ App.satellite.cnName }}
            </span>
          </div>
          <div class="selector-subtitle">选择参数，并复用已有参数配置</div>
        </div>
        <div class="top-actions">
          <Button size="small" @click="openSaveDialog">保存配置</Button>
        </div>
      </header>

      <main class="selector-shell">
        <section class="selector-card config-card">
          <div class="card-head">
            <div>
              <div class="card-title">配置来源</div>
              <div class="card-desc">从已有配置开始，或创建临时选择</div>
            </div>
            <span class="count">
              <b>{{ filteredConfigList.length }}</b>
              个
            </span>
          </div>

          <div class="search-box">
            <Input
              v-model="searchText"
              class="selector-input"
              placeholder="搜索配置名称/分系统"
            />
            <button
              v-if="searchText"
              class="search-clear"
              type="button"
              @click="searchText = ''"
            >
              ×
            </button>
          </div>

          <div class="config-list" :style="{ height: listHeight + 'px' }">
            <div
              v-for="row in filteredConfigList"
              :key="row.id"
              class="config-item"
              :class="{ active: radioMap[row.id] }"
              @click="instructRowClick({ row })"
            >
              <div class="config-info">
                <div class="config-name text-[13px]">{{ row.authName }}</div>
                <div class="config-meta">
                  <span class="meta-item">
                    <span class="meta-label">分系统</span>
                    <span class="meta-value">
                      {{ row.groupName || '未分系统' }}
                    </span>
                  </span>
                  <span v-if="row.createUser" class="meta-item">
                    <span class="meta-label">创建人</span>
                    <span class="meta-value">{{ row.createUser }}</span>
                  </span>
                </div>
              </div>
              <div class="config-actions">
                <button
                  v-if="App.satellite"
                  class="icon-button danger"
                  type="button"
                  title="删除配置"
                  @click.stop="deleteConfig(row)"
                >
                  ×
                </button>
              </div>
            </div>

            <div v-if="!filteredConfigList.length" class="empty-state">
              <strong class="text-[13px]">暂无配置</strong>
              <span>保存配置后会显示在这里</span>
            </div>
          </div>
        </section>

        <section class="selector-card telemetry-card">
          <div class="card-head">
            <div>
              <div class="card-title">遥测参数</div>
              <div class="card-desc">先选遥测包，再单击参数添加或取消</div>
            </div>
            <span class="count">
              <b>{{ selectedParamCunt }}</b>
              / {{ paramCunt }}
            </span>
          </div>

          <div class="search-box">
            <Input
              v-model="paramSearchInput"
              class="selector-input"
              placeholder="搜索参数代号或名称"
            />
            <button
              v-if="paramSearchInput"
              class="search-clear"
              type="button"
              @click="clearParamSearch"
            >
              ×
            </button>
          </div>

          <div class="telemetry-body">
            <div class="package-pane">
              <div class="section-label">
                <span>遥测包</span>
                <span>{{ satelliteParamList.length }}</span>
              </div>
              <div
                class="package-list"
                :style="{ height: packageListHeight - 35 + 'px' }"
              >
                <div
                  v-for="item in satelliteParamList"
                  :key="item.v"
                  class="package-item"
                  :class="{ active: currentPack === item.v }"
                  @click="changeItems(item)"
                >
                  <!-- <Checkbox
                    v-model="item.checked"
                    :binary="true"
                    :inputId="item.v"
                    :indeterminate="isPackageIndeterminate(item)"
                    @change="changePack(item)"
                    @click.stop
                  /> -->
                  <span
                    class="package-name"
                    @mouseover="
                      Bus.$emit('exceed-tooltip', {
                        e: $event,
                        text: item.l,
                        fontSize: 12,
                      })
                    "
                    @mouseleave="Bus.$emit('exceed-tooltip-leave')"
                  >
                    {{ item.l }}
                  </span>
                  <span class="package-count">
                    {{ selectedParam[item.v]?.length || 0 }}/{{
                      item.c?.length || 0
                    }}
                  </span>
                </div>
              </div>
            </div>

            <div class="parameter-pane">
              <div class="param-toolbar">
                <label class="native-check-wrap">
                  <input
                    class="native-check"
                    type="checkbox"
                    :checked="currentResultAllChecked"
                    :disabled="!paramList.length"
                    @change="toggleCurrentResult"
                  />
                  <span>全选当前结果</span>
                </label>
                <span class="toolbar-line"></span>
                <button
                  class="text-button"
                  type="button"
                  @click="clearCurrentPack"
                >
                  清除当前遥测包
                </button>
              </div>

              <div
                ref="parameterListRef"
                class="parameter-list"
                :style="{ height: paramListHeight + 'px' }"
                @scroll.passive="handleParameterScroll"
              >
                <div
                  v-if="topParamSpacerHeight"
                  :style="{ height: topParamSpacerHeight + 'px' }"
                ></div>
                <div
                  v-for="row in visibleParamList"
                  :key="`${row.packId || currentPack}-${row.v}`"
                  class="param-row"
                  :class="{ selected: row.checked }"
                  @click="toggleParamRow(row)"
                >
                  <Checkbox
                    v-model="row.checked"
                    :binary="true"
                    @change="changeParams(row)"
                    @click.stop
                  />
                  <span class="param-code">{{ getParamCode(row.l) }}</span>
                  <span
                    class="param-name"
                    @mouseover="
                      Bus.$emit('exceed-tooltip', {
                        e: $event,
                        text: row.l,
                        fontSize: 12,
                      })
                    "
                    @mouseleave="Bus.$emit('exceed-tooltip-leave')"
                  >
                    {{ getParamName(row.l) }}
                  </span>
                  <button class="quick-add" type="button">
                    {{ row.checked ? '取消' : '添加' }}
                  </button>
                </div>
                <div
                  v-if="bottomParamSpacerHeight"
                  :style="{ height: bottomParamSpacerHeight + 'px' }"
                ></div>

                <div v-if="!paramList.length" class="empty-state">
                  <strong class="text-[13px]">没有找到参数</strong>
                  <span>请调整遥测包或搜索条件</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="selector-card selected-card">
          <div class="card-head">
            <div>
              <div class="card-title">已选参数</div>
              <div class="card-desc">按遥测包自动归类展示</div>
            </div>
            <span class="count">
              <b>{{ selectedParamCunt }}</b>
              个
            </span>
          </div>

          <div class="selection-summary">
            <div class="summary-left">
              <span class="summary-number">{{ selectedParamCunt }}</span>
              <span>个参数，{{ selectedPackageCount }} 个遥测包</span>
            </div>
            <button
              class="text-button danger"
              type="button"
              @click="_removeParamAll"
            >
              清空
            </button>
          </div>

          <div
            ref="checkedParamListRef"
            class="selected-list"
            :style="{ height: selectedListHeight + 'px' }"
          >
            <div
              v-for="pack in _selectedParamTree"
              :key="pack.v"
              class="selected-package"
            >
              <div class="selected-package-head">
                <div class="package-title">
                  <span class="dot"></span>
                  <span class="package-name">{{ pack.label || pack.l }}</span>
                </div>
                <div class="package-actions">
                  <span class="soft-tag blue">
                    {{ pack.children?.length || 0 }} 个
                  </span>
                  <button
                    class="icon-button danger"
                    type="button"
                    title="移除整个遥测包"
                    @click="removeKeys(getChildrenKeys(pack))"
                  >
                    ×
                  </button>
                </div>
              </div>

              <div class="selected-items">
                <div
                  v-for="(param, index) in pack.children"
                  :key="param.v"
                  class="selected-row"
                >
                  <input
                    class="native-check"
                    type="checkbox"
                    :checked="Boolean(selectedKey[param.v]?.checked)"
                    @change="toggleSelectedKey(param.v, $event)"
                  />
                  <span class="order-no">{{ index + 1 }}</span>
                  <span class="param-code">{{ getParamCode(param.l) }}</span>
                  <span
                    class="param-name"
                    :style="{
                      maxWidth: checkedParamLabelWidth + 'px',
                    }"
                    @mouseover="
                      Bus.$emit('exceed-tooltip', {
                        e: $event,
                        text: param.l,
                        fontSize: 12,
                      })
                    "
                    @mouseleave="Bus.$emit('exceed-tooltip-leave')"
                  >
                    {{ getParamName(param.l) }}
                  </span>
                  <button
                    class="icon-button danger"
                    type="button"
                    title="移除"
                    @click="removeKeys([param.v])"
                  >
                    ×
                  </button>
                </div>
              </div>
            </div>

            <div v-if="!_selectedParamTree.length" class="empty-state">
              <strong class="text-[13px]">还没有选择参数</strong>
              <span>从左侧勾选或单击参数后会显示在这里</span>
            </div>
          </div>

          <div class="pinned-actions">
            <div class="save-tip">
              当前将应用
              {{ selectedParamCunt }} 个参数。保存配置后可在查询页复用。
            </div>
            <div class="footer-actions">
              <Button
                size="small"
                @click="removeParam"
                :disabled="!selectedKeys.length"
              >
                移除勾选
              </Button>
              <Button size="small" @click="visible = false">取消</Button>
              <Button size="small" type="primary" @click="applyAndClose">
                应用参数
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  </BaseDialog>

  <ConfirmDialog
    v-model:visible="deleteDialogVisible"
    :confirm-text="`确定`"
    :title="`确定删除参数配置【${currentRow?.authName}】吗？`"
    :confirm-type="`danger`"
    @confirm="deleteConfirm"
    :loading="deleteLoading"
    append-to-body
  />
</template>

<script setup lang="ts">
import {
  type authQueryListRES,
  authRangeRemoveApi,
} from '@common/api/sat-basic/authRange'
import type { ParamAssignInfo } from '@common/api/sat-basic/constellation'
import { useDebounceFn, useElementSize } from '@vueuse/core'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  BaseDialog,
  Button,
  Checkbox,
  ConfirmDialog,
  Input,
} from '@monorepo/ui'

import { useAppStore, useParamQueryStore } from '@/store'
import Bus from '@/utils/eventbus'
import { randomWarmColor } from '@/utils/globalFunction'

import { resetSelectedKeyStatus } from '../fun/index'
import { useConfigList } from '../hooks/configList'
import { useSelectDialog } from '../hooks/search'

type ParamItem = {
  l: string
  v: string
  k: string
  atv: number
  checked?: boolean
  packId?: string
  [key: string]: any
}
type SelectablePack = ParamAssignInfo & {
  checked?: boolean
  data?: {
    c?: ParamItem[]
  }
}

const visible = ref(false)
const App = useAppStore()
const PQStore = useParamQueryStore()

const {
  satelliteId,
  setSatelliteId,
  satelliteParamList,
  setSatellitePackage,
  paramList,
  selectedParam,
  addSelectedParam,
  removeSelectedParam,
  checkAllParams,
  paramCunt,
  selectedParamCunt,
  _selectedParamTree,
  selectedParamTree,
  delSelectedParam,
  searchParamText,
  setSearchParams,
  removeSearchParam,
  satellitePackage,
} = useSelectDialog()

const paramSelectContainer = ref<HTMLElement>()
const { height: containerHeight } = useElementSize(paramSelectContainer)
const listHeight = computed(() => Math.max(containerHeight.value - 182, 260))
const packageListHeight = computed(() =>
  Math.max(containerHeight.value - 230, 240)
)
const paramListHeight = computed(() =>
  Math.max(containerHeight.value - 276, 220)
)
const selectedListHeight = computed(() =>
  Math.max(containerHeight.value - 294, 220)
)

const checkedParamListRef = ref<HTMLElement>()
const { width: checkedParamListWidth } = useElementSize(checkedParamListRef)
const checkedParamLabelWidth = computed(() =>
  Math.max(80, checkedParamListWidth.value - 190)
)

const { instructRowClick, radioMap, searchText, getAuthQueryList } =
  useConfigList()

const filteredConfigList = computed(() => {
  const keyword = searchText.value.trim().toLowerCase()
  if (!keyword) return PQStore.configList
  return PQStore.configList.filter((item) =>
    [item.authName, item.groupName, item.createUser]
      .filter(Boolean)
      .some((text) => String(text).toLowerCase().includes(keyword))
  )
})

const selectedPackageCount = computed(
  () =>
    _selectedParamTree.value.filter((item: any) => item.children?.length).length
)

const currentPack = ref('')
const parameterListRef = ref<HTMLElement>()
const paramSearchInput = ref('')
const paramListScrollTop = ref(0)
const PARAM_ROW_HEIGHT = 47
const PARAM_RENDER_BUFFER = 8
const selectedKey = ref<
  Record<string, { checked: boolean; partialChecked: boolean }>
>({})
const selectedKeys = ref<string[]>([])

const currentResultAllChecked = computed(
  () =>
    Boolean(paramList.value.length) &&
    (paramList.value as ParamItem[]).every((item) => item.checked)
)
const visibleParamStart = computed(() =>
  Math.max(
    0,
    Math.floor(paramListScrollTop.value / PARAM_ROW_HEIGHT) -
      PARAM_RENDER_BUFFER
  )
)
const visibleParamEnd = computed(() =>
  Math.min(
    paramList.value.length,
    visibleParamStart.value +
      Math.ceil(paramListHeight.value / PARAM_ROW_HEIGHT) +
      PARAM_RENDER_BUFFER * 2
  )
)
const visibleParamList = computed<ParamItem[]>(() =>
  (paramList.value as ParamItem[]).slice(
    visibleParamStart.value,
    visibleParamEnd.value
  )
)
const topParamSpacerHeight = computed(
  () => visibleParamStart.value * PARAM_ROW_HEIGHT
)
const bottomParamSpacerHeight = computed(
  () => (paramList.value.length - visibleParamEnd.value) * PARAM_ROW_HEIGHT
)

const getParamCode = (label = '') => label.split('_')[0] || label
const getParamName = (label = '') =>
  label.split('_').slice(1).join('_') || label

const isPackageIndeterminate = (item: ParamAssignInfo) => {
  const count = selectedParam.value[item.v]?.length || 0
  return Boolean(count && count < (item.c?.length || 0))
}

const changeItems = (item: ParamAssignInfo) => {
  currentPack.value = item.v
  setSatellitePackage(item)
}

const updateSearchParamText = useDebounceFn((value: string) => {
  searchParamText.value = value.trim()
}, 180)

const resetParameterListScroll = () => {
  paramListScrollTop.value = 0
  nextTick(() => {
    if (parameterListRef.value) {
      parameterListRef.value.scrollTop = 0
    }
  })
}

const handleParameterScroll = (event: Event) => {
  paramListScrollTop.value = (event.target as HTMLElement).scrollTop
}

const clearParamSearch = () => {
  paramSearchInput.value = ''
  searchParamText.value = ''
  resetParameterListScroll()
}

const changePack = (item: SelectablePack) => {
  checkAllParams({
    ...item.data,
    ...item,
  })

  if (!item.checked) {
    item.data?.c?.forEach((param: ParamItem) => {
      delete selectedKey.value[param.v]
    })
    delete selectedKey.value[`${item.v}pack`]
  }

  setTimeout(() => {
    changeItems(item)
  }, 10)
}

const toggleParamRow = (row: ParamItem) => {
  row.checked = !row.checked
  changeParams(row)
}

const changeParams = (param: ParamItem) => {
  if (!param.checked) {
    delete selectedKey.value[param.v]
  }

  if (searchParamText.value) {
    if (param.checked) {
      setSearchParams(param)
    } else {
      removeSearchParam(param)
    }
    return
  }

  if (param.checked) {
    addSelectedParam(param)
  } else {
    removeSelectedParam(param)
  }
}

const toggleCurrentResult = (event: Event) => {
  const checked = (event.target as HTMLInputElement).checked
  paramList.value.forEach((item: ParamItem) => {
    if (Boolean(item.checked) === checked) return
    item.checked = checked
    changeParams(item)
  })
}

const clearCurrentPack = () => {
  const rows = searchParamText.value
    ? paramList.value
    : satellitePackage.value?.c || []

  rows.forEach((item: ParamItem) => {
    if (!item.checked) return
    item.checked = false
    changeParams(item)
  })
}

const setCheckedParamsStatus = () => {
  const setSelectedKeyStatus = resetSelectedKeyStatus()
  selectedKey.value = setSelectedKeyStatus(
    _selectedParamTree.value,
    selectedKey.value
  )
}

const flattenSelectedParams = () => {
  const params: ParamItem[] = []
  Object.keys(selectedParam.value).forEach((key) => {
    params.push(...selectedParam.value[key])
  })
  return params
}

const syncTableDataFromSelectedTree = () => {
  const tableData: ParamItem[] = []

  const walk = (data: any[]) => {
    if (!Array.isArray(data)) return
    data.forEach((item) => {
      if (item.children) {
        walk(item.children)
        return
      }
      if (!item.color) item.color = randomWarmColor()
      item.visible = item.visible ?? true
      tableData.push(item)
    })
  }

  walk(_selectedParamTree.value)

  if (!PQStore.tableData.length) {
    PQStore.tableData = [
      {
        label: '全部',
        value: '全部',
        tableData,
      },
    ]
    return
  }

  const paramMap = new Map(tableData.map((param) => [param.v, param]))
  const allGroup = PQStore.tableData.find((item) => item.value === '全部')
  if (allGroup) {
    allGroup.tableData = tableData
  } else {
    PQStore.tableData.unshift({
      label: '全部',
      value: '全部',
      tableData,
    })
  }

  PQStore.tableData.forEach((group) => {
    if (group.value === '全部') return
    group.tableData = group.tableData
      .map((param: ParamItem) => paramMap.get(param.v))
      .filter(Boolean)
  })
}

watch(
  [() => _selectedParamTree.value],
  () => {
    setCheckedParamsStatus()
    syncTableDataFromSelectedTree()
  },
  {
    immediate: true,
    deep: true,
  }
)

watch(
  [() => selectedKey.value],
  () => {
    selectedKeys.value = Object.keys(selectedKey.value).filter(
      (key) => selectedKey.value[key]?.checked && !key.endsWith('pack')
    )
  },
  {
    deep: true,
  }
)

watch(paramSearchInput, (value) => {
  updateSearchParamText(value)
})

watch(searchParamText, (value) => {
  if (value !== paramSearchInput.value.trim()) {
    paramSearchInput.value = value
  }
  resetParameterListScroll()
})

watch(currentPack, () => {
  resetParameterListScroll()
})

watch([() => visible.value], () => {
  if (!visible.value) {
    emitSelectionChange()
  }
})

watch([() => App.satellite?.id], () => {
  if (App.satellite?.id) {
    setSatelliteId(App.satellite.id)
  }
})

const emitSelectionChange = () => {
  Bus.$emit('closeDataQueryParamSelectDialog', {
    satelliteId: satelliteId.value,
    selectedParam: selectedParam.value,
    selectedParamTree: selectedParamTree.value,
  })
}

const applyAndClose = () => {
  visible.value = false
}

const openSaveDialog = () => {
  if (!selectedParamCunt.value) {
    ElMessage.error('请选择参数')
    return
  }
  const params = flattenSelectedParams()
  emitSelectionChange()
  nextTick(() => {
    Bus.$emit('saveParam', {
      satelliteId: satelliteId.value,
      selectedParam: selectedParam.value,
      paramTree: selectedParamTree.value,
      params,
      paramIds: params.map((item) => item.v),
      paramTypes: ['1'],
      showTypes: [],
    })
  })
}

const getChildrenKeys = (pack: any) =>
  (pack.children || []).map((item: ParamItem) => item.v)

const toggleSelectedKey = (key: string, event: Event) => {
  const checked = (event.target as HTMLInputElement).checked
  if (checked) {
    selectedKey.value[key] = {
      checked: true,
      partialChecked: false,
    }
    return
  }
  delete selectedKey.value[key]
}

const removeTableDataParam = (keys: string[]) => {
  const removedGroups: string[] = []

  PQStore.tableData = PQStore.tableData.filter((item) => {
    item.tableData = item.tableData.filter((param: ParamItem) => {
      return !keys.includes(param.v)
    })
    if (!item.tableData.length) {
      removedGroups.push(item.value)
      return false
    }
    return true
  })

  if (removedGroups.includes(PQStore.currentGroup)) {
    PQStore.setCurrentGroup('全部')
  }
}

const removeKeys = (keys: string[]) => {
  if (!keys.length) return
  removeTableDataParam(keys)
  delSelectedParam(keys)
  keys.forEach((key) => {
    delete selectedKey.value[key]
  })
  selectedKeys.value = []
  nextTick(() => {
    Bus.$emit('refreshGroupChart')
  })
}

const removeParam = () => {
  removeKeys(selectedKeys.value)
}

const _removeParamAll = () => {
  const ids = flattenSelectedParams().map((item) => item.v)
  removeKeys(ids)
}

const deleteDialogVisible = ref(false)
const currentRow = ref<authQueryListRES>()
const deleteLoading = ref(false)

const deleteConfig = (row: authQueryListRES) => {
  deleteDialogVisible.value = true
  currentRow.value = row
}

const deleteConfirm = async () => {
  if (!currentRow.value || !App.satellite?.id) return
  deleteLoading.value = true
  const res = await authRangeRemoveApi({
    id: currentRow.value.id,
    satelliteId: App.satellite.id,
  })
  if (res.status) {
    deleteDialogVisible.value = false
    ElMessage.success('删除成功')
    getAuthQueryList()
  }
  deleteLoading.value = false
}

onMounted(() => {
  Bus.$on('openDataQueryParamSelectDialog', () => {
    visible.value = true
    getAuthQueryList()
  })

  Bus.$on('configChange', () => {
    nextTick(emitSelectionChange)
  })

  Bus.$on('updateTreeGroup', () => {
    nextTick(emitSelectionChange)
  })
})

onBeforeUnmount(() => {
  _removeParamAll()
  Bus.$off('openDataQueryParamSelectDialog')
  Bus.$off('configChange')
  Bus.$off('updateTreeGroup')
})
</script>

<style scoped lang="scss">
:deep(.optimized-param-select-dialog) {
  .right-footer,
  .left-container {
    display: none !important;
  }

  .right-container {
    width: 100%;
    padding: 0 !important;
    overflow: hidden;
    background: var(--bg-page) !important;
    border-radius: 0 !important;
  }

  .p-dialog-content {
    padding: 0 !important;
    background: var(--bg-page) !important;
  }

  .left-container {
    display: none !important;
  }
}

.optimized-param-select {
  --selector-topbar-bg: color-mix(in srgb, var(--fill-base) 92%, transparent);
  --selector-card-bg: var(--fill-base);
  --selector-card-head-bg: var(--fill-light);
  --selector-item-bg: var(--fill-base);
  --selector-item-hover-bg: var(--fill-light);
  --selector-active-bg: var(--primary-color-9);
  --selector-active-border: var(--primary-color);
  --selector-muted: var(--text-placeholder);
  --selector-subtle: var(--text-regular);
  --selector-tag-bg: var(--fill-light);
  --selector-tag-border: var(--border-dark);
  --selector-input-bg: var(--fill-base);
  --selector-scrollbar: var(--fill-darker);
  --selector-danger-soft: color-mix(
    in srgb,
    var(--error-color) 10%,
    transparent
  );

  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 560px;
  color: var(--text-primary);
  background: var(--bg-page);
}

:global(:root.dark) .optimized-param-select {
  --selector-topbar-bg: color-mix(in srgb, var(--fill-dark) 92%, transparent);
  --selector-card-bg: var(--fill-dark);
  --selector-card-head-bg: var(--fill-base);
  --selector-item-bg: var(--fill-dark);
  --selector-item-hover-bg: var(--fill-light);
  --selector-active-bg: var(--primary-color-8);
  --selector-active-border: var(--primary-color);
  --selector-muted: var(--text-placeholder);
  --selector-subtle: var(--text-regular);
  --selector-tag-bg: var(--fill-light);
  --selector-tag-border: var(--border-lighter);
  --selector-input-bg: var(--fill-blank);
  --selector-scrollbar: var(--fill-darker);
  --selector-danger-soft: color-mix(
    in srgb,
    var(--error-color) 12%,
    transparent
  );
}

.selector-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 64px;
  padding: 0 22px;
  background: var(--selector-topbar-bg);
  border-bottom: 1px solid var(--border-dark);
  backdrop-filter: blur(12px);
}

.selector-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 750;
}

.selector-subtitle,
.card-desc,
.config-meta,
.save-tip {
  margin-top: 4px;
  font-size: var(--text-12);
  color: var(--text-placeholder);
}

.top-actions,
.footer-actions,
.config-actions,
.package-actions,
.summary-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.selector-shell {
  display: grid;
  flex: 1;
  grid-template-columns: minmax(240px, 0.72fr) minmax(420px, 1.35fr) minmax(
      380px,
      1.25fr
    );
  gap: 14px;
  min-height: 0;
  padding: 18px;
}

.selector-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--selector-card-bg);
  border: 1px solid var(--border-dark);
  border-radius: 14px;
}

.card-head {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  justify-content: space-between;
  min-height: 68px;
  padding: 16px 16px 12px;
  background: var(--selector-card-head-bg);
  border-bottom: 1px solid var(--border-dark);
}

.card-title {
  font-size: 15px;
  font-weight: 720;
}

.count {
  font-size: var(--text-12);
  color: var(--text-secondary);

  b {
    font-size: 14px;
    color: var(--text-primary);
  }
}

.search-box {
  position: relative;
  margin: 12px 14px 10px;
}

.selector-input {
  width: 100%;

  :deep(.el-input__wrapper) {
    min-height: 38px;
    background: var(--selector-input-bg);
    border: 1px solid var(--border-dark);
    border-radius: 9px;
  }
}

.search-clear {
  position: absolute;
  top: 50%;
  right: 8px;
  width: 24px;
  height: 24px;
  color: var(--text-secondary);
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 7px;
  transform: translateY(-50%);

  &:hover {
    color: var(--text-primary);
    background: var(--selector-item-hover-bg);
  }
}

.config-list,
.package-list,
.parameter-list,
.selected-list {
  min-height: 0;
  overflow: auto;
  scrollbar-color: var(--selector-scrollbar) transparent;
  scrollbar-width: thin;
}

.config-list {
  padding: 0 10px 12px;
}

.config-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
  padding: 11px 10px;
  margin-bottom: 6px;
  cursor: pointer;
  background: var(--selector-item-bg);
  border: 1px solid transparent;
  border-radius: 10px;

  &:hover {
    background: var(--selector-item-hover-bg);
  }

  &.active {
    background: var(--selector-active-bg);
    border-color: var(--selector-active-border);
  }
}

.config-info {
  min-width: 0;
}

.config-name,
.package-name,
.param-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.config-name {
  font-weight: 650;
}

.config-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 10px;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  overflow: hidden;
  color: var(--selector-subtle);
}

.meta-label {
  flex: none;
  margin-right: 4px;
  color: var(--selector-muted);

  &::after {
    content: ':';
  }
}

.meta-value {
  overflow: hidden;
  color: var(--selector-subtle);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.soft-tag {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  font-size: 11px;
  color: var(--selector-subtle);
  background: var(--selector-tag-bg);
  border: 1px solid var(--selector-tag-border);
  border-radius: 999px;

  &.blue {
    color: var(--primary-color);
    background: var(--selector-active-bg);
    border-color: var(--selector-active-border);
  }
}

.icon-button {
  width: 28px;
  height: 28px;
  color: var(--selector-muted);
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 7px;

  &:hover {
    color: var(--text-primary);
    background: var(--selector-item-hover-bg);
  }

  &.danger:hover {
    color: var(--error-color);
    background: var(--selector-danger-soft);
  }
}

.telemetry-body {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  min-height: 0;
  border-top: 1px solid var(--border-dark);
}

.package-pane {
  min-width: 0;
  border-right: 1px solid var(--border-dark);
}

.section-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px 8px;
  font-size: 11px;
  color: var(--text-primary);
}

.package-list {
  padding: 6px 8px 12px;
}

.package-item {
  display: flex;
  // grid-template-columns: 18px minmax(0, 1fr) auto;
  // gap: 9px;
  align-items: center;
  padding: 9px 10px;
  margin-bottom: 3px;
  font-size: var(--text-12);
  color: var(--selector-subtle);
  cursor: pointer;
  border-radius: 9px;

  &:hover {
    background: var(--selector-item-hover-bg);
  }

  &.active {
    color: var(--text-primary);
    background: var(--selector-active-bg);
  }
}

.package-count {
  font-size: 11px;
  color: var(--selector-muted);
}

.parameter-pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.param-toolbar {
  display: flex;
  gap: 8px;
  align-items: center;
  min-height: 45px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--border-dark);
}

.native-check-wrap {
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: var(--text-12);
  color: var(--selector-subtle);
}

.native-check {
  display: grid;
  flex: none;
  width: 16px;
  height: 16px;
  cursor: pointer;
  appearance: none;
  background: var(--selector-input-bg);
  border: 1px solid var(--form-border);
  border-radius: 4px;
  place-content: center;

  &::before {
    width: 8px;
    height: 5px;
    margin-top: -2px;
    content: '';
    border-bottom: 2px solid var(--text-white);
    border-left: 2px solid var(--text-white);
    transition: 0.12s;
    transform: rotate(-45deg) scale(0);
  }

  &:checked {
    background: var(--primary-color);
    border-color: var(--primary-color);
  }

  &:checked::before {
    transform: rotate(-45deg) scale(1);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }
}

.toolbar-line {
  width: 1px;
  height: 18px;
  background: var(--border-dark);
}

.text-button {
  height: 28px;
  padding: 0 8px;
  font-size: var(--text-12);
  color: var(--selector-subtle);
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 7px;

  &:hover {
    color: var(--text-primary);
    background: var(--selector-item-hover-bg);
  }

  &.danger:hover {
    color: var(--error-color);
    background: var(--selector-danger-soft);
  }
}

.parameter-list {
  padding: 6px 8px 14px;
}

.param-row {
  display: grid;
  grid-template-columns: 24px 74px minmax(0, 1fr) auto;
  gap: 8px;
  align-items: center;
  min-height: 47px;
  padding: 0 8px;
  color: var(--text-primary);
  cursor: pointer;
  user-select: none;
  border: 1px solid transparent;
  border-radius: 9px;

  &:hover {
    background: var(--selector-item-hover-bg);
  }

  &.selected {
    background: var(--selector-active-bg);
    border-color: var(--selector-active-border);
  }

  &:hover .quick-add,
  &.selected .quick-add {
    opacity: 1;
  }
}

.param-code {
  overflow: hidden;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: var(--text-12);
  color: var(--selector-muted);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.param-name {
  min-width: 0;
  font-size: var(--text-12);
}

.quick-add {
  height: 27px;
  padding: 0 9px;
  font-size: 11px;
  color: var(--selector-subtle);
  pointer-events: none;
  background: var(--selector-card-head-bg);
  border: 1px solid var(--border-dark);
  border-radius: 7px;
  opacity: 0;
}

.selection-summary {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: var(--selector-card-head-bg);
  border-bottom: 1px solid var(--border-dark);
}

.summary-number {
  display: grid;
  min-width: 32px;
  height: 26px;
  font-weight: 700;
  color: var(--primary-color);
  background: var(--selector-active-bg);
  border-radius: 7px;
  place-items: center;
}

.selected-list {
  padding: 10px 10px 16px;
}

.selected-package {
  margin-bottom: 10px;
  overflow: hidden;
  background: var(--selector-item-bg);
  border: 1px solid var(--border-dark);
  border-radius: 11px;
}

.selected-package-head {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
  padding: 0 10px;
  background: var(--selector-card-head-bg);
  border-bottom: 1px solid var(--border-dark);
}

.package-title {
  display: flex;
  min-width: 0;
  gap: 8px;
  align-items: center;
  font-size: var(--text-12);
  font-weight: 700;
}

.dot {
  flex: none;
  width: 8px;
  height: 8px;
  background: var(--primary-color);
  border-radius: 50%;
}

.selected-items {
  padding: 5px;
}

.selected-row {
  display: grid;
  grid-template-columns: 22px 30px 65px minmax(0, 1fr) 28px;
  gap: 7px;
  align-items: center;
  min-height: 42px;
  padding: 0 8px;
  margin-bottom: 4px;
  color: var(--text-primary);
  background: var(--selector-item-bg);
  border: 1px solid transparent;
  border-radius: 8px;

  &:hover {
    background: var(--selector-item-hover-bg);
    border-color: var(--border-dark);
  }
}

.order-no {
  font-size: 11px;
  color: var(--selector-muted);
  text-align: center;
}

.pinned-actions {
  flex: none;
  padding: 12px 14px;
  background: var(--selector-card-bg);
  border-top: 1px solid var(--border-dark);
}

.footer-actions {
  justify-content: flex-end;
  margin-top: 8px;
}

.empty-state {
  display: grid;
  min-height: 160px;
  padding: 30px;
  font-size: var(--text-12);
  color: var(--selector-muted);
  text-align: center;
  place-items: center;

  strong {
    display: block;
    margin-bottom: 6px;
    color: var(--selector-subtle);
  }
}

@media (max-width: 1250px) {
  .selector-shell {
    grid-template-columns: 240px 1fr;
  }

  .selected-card {
    grid-column: 1 / -1;
  }
}
</style>
