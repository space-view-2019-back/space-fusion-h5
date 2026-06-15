<template>
  <BaseDialog
    v-model:visible="dialogVisible"
    :showFullScreen="true"
    :isFullScreen="false"
    class="param-select-dialog"
    width="70%"
  >
    <template #right-header>
      <div class="flex-1">
        <div class="text-xl font-bold text-(--text-primary)">参数选择</div>
      </div>
    </template>
    <div class="param-select" ref="paramSelectContainer">
      <div class="flex">
        <ParamSelectPanel
          :satelliteParamList="displayPackageList"
          :currentPackage="currentPackage"
          :paramList="paramList"
          :packageSearchText="packageSearchText"
          :paramSearchText="paramSearchText"
          :isSearchMode="isParamSearchMode"
          :containerHeight="containerHeight"
          :selectedCount="selectedParamCunt"
          :totalCount="paramCunt"
          :selectedPackageCount="selectedPackageCount"
          :totalPackageCount="totalPackageCount"
          :getPackSelectedCount="getPackSelectedCount"
          @update:package-search-text="packageSearchText = $event"
          @update:param-search-text="paramSearchText = $event"
          @switch-package="switchPackage"
          @toggle-package-all="togglePackageAll"
          @toggle-param="toggleParam"
        />

        <!-- 已选参数配置 -->
        <div class="checked-param flex-1">
          <div class="header flex w-full items-center">
            <div class="label flex-1">已选参数</div>
            <div class="text-[#8E8E8E]">
              <span>{{ selectedParamIds.length }}</span>
              /
              <span>{{ selectedParamCunt }}</span>
            </div>
          </div>
          <div v-if="selectedParamConfigs.length" class="px-2 pb-1">
            <Input
              v-model="selectedParamSearchText"
              placeholder="搜索已选参数"
              clearable
              class="param-search-input"
            />
          </div>
          <div
            class="config-list"
            :style="{ height: containerHeight - 120 + 'px', overflow: 'auto' }"
          >
            <div
              v-for="config in filteredSelectedParamConfigs"
              :key="config.paramId"
              class="config-card"
            >
              <!-- 主参数行 -->
              <div class="main-param flex items-center gap-2 px-3 py-2">
                <span v-if="config.packageName" class="param-pack-tag">
                  {{ config.packageName }}
                </span>
                <div
                  class="param-badge shrink-0 rounded bg-blue-500/15 px-2 py-0.5 text-xs font-medium text-blue-400"
                >
                  {{ config.paraCode }}
                </div>
                <div
                  class="param-name flex-1 overflow-hidden text-sm text-ellipsis whitespace-nowrap text-(--text-primary)"
                >
                  {{ config.paraName }}
                </div>
                <div
                  v-if="config.paramList.length"
                  class="related-count shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 text-xs text-emerald-400"
                >
                  {{ config.paramList.length }}关联
                </div>
                <!-- 统计类型 -->
                <el-select
                  v-model="config.totalType"
                  size="small"
                  class="stat-type-select"
                >
                  <el-option
                    v-for="opt in TOTAL_TYPE_OPTIONS"
                    :key="opt.value"
                    :label="opt.label"
                    :value="opt.value"
                  />
                </el-select>
                <!-- 区间类：显示 min-max -->
                <div
                  v-if="config.totalType === 1"
                  class="limits flex items-center gap-1"
                >
                  <el-input
                    v-model="config.min"
                    size="small"
                    class="limit-input"
                    placeholder="最小"
                  />
                  <span class="text-xs text-(--text-secondary)">~</span>
                  <el-input
                    v-model="config.max"
                    size="small"
                    class="limit-input"
                    placeholder="最大"
                  />
                </div>
                <!-- 状态类：显示选项下拉，绑定 stateOption 对象（清空时整体置 null） -->
                <SelectV2
                  v-if="config.totalType === 3"
                  :model-value="config.stateOption?.value"
                  size="small"
                  clearable
                  class="state-type-select"
                  placeholder="选择状态"
                  :options="paramStateOptionsMap.get(config.paramId) || []"
                  :disabled="!paramStateOptionsMap.has(config.paramId)"
                  @update:model-value="
                    (val: string) => onStateOptionChange(config, val)
                  "
                />
                <!-- 删除按钮 -->
                <el-icon
                  class="remove-btn"
                  @click="removeSelectedParam(config.paramId)"
                >
                  <Close />
                </el-icon>
              </div>

              <!-- 关联参数区域 -->
              <div class="related-param">
                <div v-if="config.paramList.length" class="related-list">
                  <div
                    v-for="related in config.paramList"
                    :key="related.paramId"
                    class="related-item flex items-center gap-2"
                  >
                    <div
                      class="related-badge shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 text-xs text-emerald-400"
                    >
                      {{ related.paraCode }}
                    </div>
                    <div class="related-name flex flex-1">
                      <div
                        class="flex flex-1 items-center overflow-hidden text-xs text-ellipsis whitespace-nowrap"
                      >
                        {{ related.paraName }}
                      </div>

                      <!--  状态类 - 多选 -->
                      <SelectV2
                        :model-value="related.stateOption?.map((o) => o.value)"
                        size="small"
                        clearable
                        teleported
                        multiple
                        collapse-tags
                        collapse-tags-tooltip
                        :max-collapse-tags="1"
                        class="w-[150px]!"
                        placeholder="选择状态"
                        :options="
                          paramStateOptionsMap.get(related.paramId) || []
                        "
                        :disabled="!paramStateOptionsMap.has(related.paramId)"
                        @update:model-value="
                          (val: string[]) =>
                            onRelatedStateOptionChange(related, val)
                        "
                      />
                    </div>
                    <el-icon
                      class="remove-btn-sm"
                      @click="
                        removeRelatedParam(config.paramId, related.paramId)
                      "
                    >
                      <Close />
                    </el-icon>
                  </div>
                </div>
                <div class="flex justify-end">
                  <div
                    class="add-related-btn"
                    @click="openRelatedParamDialog(config.paramId)"
                  >
                    <el-icon size="12"><Plus /></el-icon>
                    <span>
                      {{
                        config.paramList.length
                          ? '添加关联参数'
                          : '设置关联参数'
                      }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <!-- 空状态 -->
            <div
              v-if="!filteredSelectedParamConfigs.length"
              class="flex items-center justify-center text-sm text-[#8E8E8E]"
              :style="{ height: containerHeight - 100 + 'px' }"
            >
              {{ selectedParamSearchText ? '无匹配参数' : '未选择参数' }}
            </div>
          </div>
          <div class="footer flex justify-end gap-2 pt-1">
            <Button size="small" @click="handleClearAll">清空</Button>
          </div>
        </div>
      </div>
    </div>

    <!-- 关联参数选择弹窗 -->
    <BaseDialog
      v-model:visible="relatedDialogVisible"
      :showFullScreen="true"
      :isFullScreen="false"
      class="related-param-dialog"
      width="50%"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-lg font-bold text-(--text-primary)">
            选择关联参数
          </div>
        </div>
      </template>
      <div
        ref="relatedSelectContainer"
        class="flex h-full w-full bg-(--fill-dark)"
      >
        <ParamSelectPanel
          :satelliteParamList="relatedFilteredPackages"
          :currentPackage="relatedCurrentPackage"
          :paramList="relatedFilteredParamList"
          :packageSearchText="relatedPackageSearchText"
          :paramSearchText="relatedParamSearchText"
          :isSearchMode="isRelatedParamSearchMode"
          :containerHeight="relatedContainerHeight"
          :selectedCount="relatedSelectedIds.length"
          :totalCount="relatedParamTotal"
          :selectedPackageCount="relatedSelectedPackageCount"
          :totalPackageCount="relatedTotalPackageCount"
          :getPackSelectedCount="getRelatedPackSelectedCount"
          @update:package-search-text="relatedPackageSearchText = $event"
          @update:param-search-text="relatedParamSearchText = $event"
          @switch-package="switchRelatedPackage"
          @toggle-package-all="toggleRelatedPackageAll"
          @toggle-param="toggleRelatedParam"
        />

        <!-- 已选参数列表 -->
        <div class="checked-param flex-1">
          <div class="header flex w-full items-center">
            <div class="label flex-1">已选参数</div>
            <div class="text-[#8E8E8E]">
              <span>{{ relatedSelectedIds.length }}</span>
            </div>
          </div>
          <div
            class="related-selected-list"
            :style="{ height: relatedContainerHeight - 80 + 'px' }"
          >
            <div
              v-for="param in relatedSelectedParamDetails"
              :key="param.v"
              class="related-selected-item"
            >
              <span class="related-selected-badge">
                {{ param.l.split('_')[0] }}
              </span>
              <div
                class="related-selected-name flex min-w-0 flex-1 items-center gap-2"
              >
                <span
                  class="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap"
                >
                  {{ param.l.split('_')[1] }}
                </span>
                <SelectV2
                  :model-value="
                    (relatedStateOptionMap[param.v] || []).map((o) => o.value)
                  "
                  size="small"
                  clearable
                  teleported
                  multiple
                  collapse-tags
                  collapse-tags-tooltip
                  :max-collapse-tags="1"
                  class="w-[150px]! shrink-0"
                  placeholder="选择状态"
                  :options="paramStateOptionsMap.get(param.v) || []"
                  :disabled="!paramStateOptionsMap.has(param.v)"
                  @update:model-value="
                    (val: string[]) =>
                      onRelatedDialogStateOptionChange(param.v, val)
                  "
                />
              </div>
              <el-icon
                class="related-remove-icon"
                @click="removeRelatedSelectedParam(param.v)"
              >
                <Close />
              </el-icon>
            </div>
            <div
              v-if="!relatedSelectedParamDetails.length"
              class="flex items-center justify-center text-sm text-[#8E8E8E]"
              :style="{ height: relatedContainerHeight - 100 + 'px' }"
            >
              未选择参数
            </div>
          </div>
          <div class="footer flex justify-end gap-2 pt-1">
            <Button size="small" @click="clearAllRelatedSelected">清空</Button>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <Button @click="relatedDialogVisible = false">取消</Button>
          <Button type="primary" @click="confirmRelatedParams">确认</Button>
        </div>
      </template>
    </BaseDialog>

    <template #footer>
      <div class="flex justify-end gap-2">
        <Button @click="handleClose">取消</Button>
        <Button type="primary" @click="handleConfirm">确认</Button>
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import type {
  PackParam,
  ParamAssignInfo,
} from '@common/api/sat-basic/constellation'
import { Close, Plus } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'

import { computed, nextTick, ref, watch } from 'vue'

import { BaseDialog, Button, Input, SelectV2 } from '@monorepo/ui'

import { DEFAULT_CHILD_NODE_TYPE } from '../config'
import { useParamSelect } from '../hooks/useParamSelect'
import { TOTAL_TYPE_OPTIONS } from '../types'
import type {
  PackageParamGroup,
  RelatedParamConfig,
  SelectedParamConfig,
  StateOptionItem,
} from '../types'
import { matchesParamSearchKeyword } from '../utils/paramPinyinMatch'
import ParamSelectPanel from './ParamSelectPanel.vue'

const props = defineProps<{
  visible: boolean
  selected: SelectedParamConfig[]
}>()

const emit = defineEmits<{
  'update:visible': [val: boolean]
  confirm: [groups: PackageParamGroup[]]
}>()

const dialogVisible = ref(props.visible)

const {
  satelliteParamList,
  displayPackageList,
  isParamSearchMode,
  currentPackage,
  paramList,
  packageSearchText,
  paramSearchText,
  selectedParamIds,
  selectedParamConfigs,
  selectedParamCunt,
  paramCunt,
  findPackParamById,
  switchPackage,
  togglePackageAll,
  toggleParam,
  removeSelectedParam,
  clearAllSelected,
  setRelatedParams,
  removeRelatedParam,
} = useParamSelect()

/** 解析 optionsStr（如 "0-禁止|1-使能"）为 SelectV2 选项 */
const parseOptionsStr = (optionsStr?: string) => {
  if (!optionsStr) return []
  return optionsStr
    .split('|')
    .map((item) => {
      const sepIdx = item.indexOf('-')
      if (sepIdx === -1) return { value: item, label: item }
      return {
        value: item.substring(0, sepIdx),
        label: item.substring(sepIdx + 1),
      }
    })
    .filter((item) => item.value)
}

/** 参数 ID → 状态类选项映射 */
const paramStateOptionsMap = computed(() => {
  const map = new Map<string, { value: string; label: string }[]>()
  satelliteParamList.value.forEach((pack) => {
    pack.c.forEach((param: any) => {
      if (param.optionsStr) {
        map.set(param.v, parseOptionsStr(param.optionsStr))
      }
    })
  })
  return map
})

/** 状态类选项变更处理：val 为空时清空整个 stateOption 对象 */
const onStateOptionChange = (config: SelectedParamConfig, val: string) => {
  if (!val) {
    config.stateOption = null
  } else {
    const options = paramStateOptionsMap.value.get(config.paramId) || []
    const selected = options.find((o) => o.value === val)
    config.stateOption = selected
      ? { value: selected.value, label: selected.label }
      : null
  }
}

/** 根据已选 value 数组构建 stateOption 列表 */
const buildStateOptionItems = (paramId: string, val: string[]) => {
  if (!val || !val.length) return []
  const options = paramStateOptionsMap.value.get(paramId) || []
  return val
    .map((v) => {
      const opt = options.find((o) => o.value === v)
      return opt ? { value: opt.value, label: opt.label } : null
    })
    .filter(Boolean) as StateOptionItem[]
}

/** 关联参数的状态类多选变更处理：val 为已选 value 数组 */
const onRelatedStateOptionChange = (
  related: RelatedParamConfig,
  val: string[]
) => {
  related.stateOption = buildStateOptionItems(related.paramId, val)
}

const paramSelectContainer = ref<HTMLElement>()
const { height: containerHeight } = useElementSize(paramSelectContainer)

/** 已选参数搜索关键词 */
const selectedParamSearchText = ref('')

const selectedParamIdSet = computed(() => new Set(selectedParamIds.value))

const selectedCountByPackage = computed(() => {
  const countMap = new Map<string, number>()

  satelliteParamList.value.forEach((pack) => {
    let count = 0
    pack.c.forEach((item) => {
      if (selectedParamIdSet.value.has(item.v)) count += 1
    })
    countMap.set(pack.v, count)
  })

  return countMap
})

/** 清空已选参数并重置搜索 */
const handleClearAll = () => {
  clearAllSelected()
  selectedParamSearchText.value = ''
}

/** 搜索过滤后的已选参数配置 */
const filteredSelectedParamConfigs = computed(() => {
  if (!selectedParamSearchText.value) return selectedParamConfigs.value
  const keyword = selectedParamSearchText.value.toLowerCase()
  return selectedParamConfigs.value.filter(
    (c) =>
      c.paraName.toLowerCase().includes(keyword) ||
      c.paraCode.toLowerCase().includes(keyword)
  )
})

/** 计算某包下已选参数数 */
const getPackSelectedCount = (packV: string) =>
  selectedCountByPackage.value.get(packV) || 0

/** 遥测包总数 */
const totalPackageCount = computed(() => satelliteParamList.value.length)

/** 已选参数的遥测包数 */
const selectedPackageCount = computed(
  () =>
    Array.from(selectedCountByPackage.value.values()).filter(
      (count) => count > 0
    ).length
)

/** 根据 selectedParamIds 同步包的 checked 状态，并更新当前包内参数勾选 */
const syncPackageCheckedState = (selectedIdSet: Set<string>) => {
  satelliteParamList.value.forEach((pack) => {
    const packParams = pack.c || []
    const isPackChecked =
      packParams.length > 0 &&
      packParams.every((item) => selectedIdSet.has(item.v))
    ;(pack as any).checked = isPackChecked
  })

  if (currentPackage.value) {
    const target = satelliteParamList.value.find(
      (pack) => pack.v === currentPackage.value?.v
    )
    if (target) {
      currentPackage.value = {
        ...target,
        c: target.c.map((item) => ({
          ...item,
          checked: selectedIdSet.has(item.v),
        })),
      }
    }
  }
}

watch(
  () => props.visible,
  async (val) => {
    dialogVisible.value = val
    if (val) {
      selectedParamSearchText.value = ''
      await nextTick()
      requestAnimationFrame(() => {
        if (dialogVisible.value) {
          syncSelectedFromProps(props.selected)
        }
      })
    }
  }
)

watch(
  () => props.selected,
  (selected) => {
    if (!dialogVisible.value) return
    syncSelectedFromProps(selected)
  }
)

watch(dialogVisible, (val) => {
  emit('update:visible', val)
})

/** 根据 selectedParamIds 从遥测包中重建配置列表 */
const cloneSelectedConfig = (
  config: SelectedParamConfig
): SelectedParamConfig => ({
  ...config,
  stateOption: config.stateOption ? { ...config.stateOption } : null,
  paramList: config.paramList.map((item) => ({
    ...item,
    stateOption: item.stateOption ? [...item.stateOption] : [],
  })),
})

const buildSelectedConfigMap = (selected: SelectedParamConfig[]) =>
  new Map(selected.map((item) => [item.paramId, cloneSelectedConfig(item)]))

const syncSelectedFromProps = (selected: SelectedParamConfig[]) => {
  const selectedIdSet = new Set(selected.map((item) => item.paramId))
  const selectedConfigMap = buildSelectedConfigMap(selected)

  selectedParamIds.value = [...selectedIdSet]
  selectedParamConfigs.value = Array.from(selectedConfigMap.values())
  syncPackageCheckedState(selectedIdSet)
  rebuildSelectedConfigs(selected, selectedIdSet, selectedConfigMap)
}

const rebuildSelectedConfigs = (
  selected: SelectedParamConfig[],
  selectedIdSet: Set<string>,
  selectedConfigMap: Map<string, SelectedParamConfig>
) => {
  const configs: SelectedParamConfig[] = []
  const resolvedIds = new Set<string>()

  satelliteParamList.value.forEach((pack) => {
    pack.c.forEach((param) => {
      if (selectedIdSet.has(param.v)) {
        const existing = selectedConfigMap.get(param.v)
        if (existing) {
          configs.push({ ...existing, packageId: pack.v, packageName: pack.l })
        } else {
          configs.push({
            paramId: param.v,
            paraName: param.l,
            paraCode: param.l.split('_')[0],
            totalType: 1,
            min: '',
            max: '',
            stateOption: null,
            packageId: pack.v,
            packageName: pack.l,
            paramList: [],
          })
        }
        resolvedIds.add(param.v)
      }
    })
  })
  // 对于尚未加载的参数 ID，保留已有配置
  selected.forEach((selectedItem) => {
    const id = selectedItem.paramId
    if (!resolvedIds.has(id)) {
      const existing =
        selectedConfigMap.get(id) || cloneSelectedConfig(selectedItem)
      configs.push(existing)
    }
  })
  selectedParamConfigs.value = configs
}

const handleClose = () => {
  dialogVisible.value = false
}

/** 将扁平配置按遥测包分组 */
const groupByPackage = (
  configs: SelectedParamConfig[]
): PackageParamGroup[] => {
  const groupMap = new Map<string, SelectedParamConfig[]>()
  configs.forEach((config) => {
    const key = config.packageId || '__unknown__'
    if (!groupMap.has(key)) {
      groupMap.set(key, [])
    }
    groupMap.get(key)!.push(config)
  })

  const groups: PackageParamGroup[] = []
  groupMap.forEach((params, packageId) => {
    const packageName =
      params[0]?.packageName ||
      satelliteParamList.value.find((p) => p.v === packageId)?.l ||
      packageId
    groups.push({ packageId, packageName, params })
  })
  return groups
}

const handleConfirm = () => {
  emit('confirm', groupByPackage(selectedParamConfigs.value))
  dialogVisible.value = false
}

// ==================== 关联参数弹窗 ====================

const relatedDialogVisible = ref(false)
const currentEditingRowParamId = ref<string>('')
const relatedSelectedIds = ref<string[]>([])
/** 关联弹窗内子参数的状态选项（paramId → stateOption） */
const relatedStateOptionMap = ref<Record<string, StateOptionItem[]>>({})

/** 关联弹窗内子参数状态多选变更 */
const onRelatedDialogStateOptionChange = (paramId: string, val: string[]) => {
  relatedStateOptionMap.value = {
    ...relatedStateOptionMap.value,
    [paramId]: buildStateOptionItems(paramId, val),
  }
}

// 关联弹窗使用独立的遥测包数据（深拷贝，避免状态污染）
const relatedSatelliteParamList = ref<ParamAssignInfo[]>([])
const relatedCurrentPackage = ref(currentPackage.value)

/** 关联弹窗的参数列表 */
const relatedParamList = ref<any[]>([])
const relatedPackageSearchText = ref('')
const relatedParamSearchText = ref('')

/** 关联弹窗参数总数 */
const relatedParamTotal = computed(() => {
  return relatedSatelliteParamList.value.reduce(
    (sum, pack) => sum + (pack.c?.length || 0),
    0
  )
})

/** 关联弹窗：参数跨包搜索模式 */
const isRelatedParamSearchMode = computed(() =>
  Boolean(relatedParamSearchText.value.trim())
)

/** 关联弹窗左侧：包名或包内参数匹配关键字时显示该包 */
const relatedFilteredPackages = computed(() => {
  const kw = relatedPackageSearchText.value.trim()
  const paramKw = relatedParamSearchText.value.trim()
  let list = relatedSatelliteParamList.value
  if (kw) {
    list = list.filter((pack: ParamAssignInfo) => {
      if (matchesParamSearchKeyword(pack.l, kw)) return true
      return pack.c.some((p: PackParam) => matchesParamSearchKeyword(p.l, kw))
    })
  }
  if (paramKw) {
    list = list.filter((pack: ParamAssignInfo) =>
      pack.c.some((p: PackParam) => matchesParamSearchKeyword(p.l, paramKw))
    )
  }
  return list
})

/** 关联弹窗搜索过滤后的参数列表（支持跨包） */
const relatedFilteredParamList = computed(() => {
  const kw = relatedParamSearchText.value.trim()
  if (!kw) return relatedParamList.value

  const list: any[] = []
  relatedSatelliteParamList.value.forEach((pack: ParamAssignInfo) => {
    pack.c.forEach((item: PackParam) => {
      if (matchesParamSearchKeyword(item.l, kw)) {
        list.push({
          ...item,
          checked: relatedSelectedIds.value.includes(item.v),
          packId: pack.v,
          packName: pack.l,
        })
      }
    })
  })
  return list
})

watch(
  () => [relatedFilteredPackages.value, relatedPackageSearchText.value],
  () => {
    const kw = relatedPackageSearchText.value.trim()
    if (!kw) return
    const list = relatedFilteredPackages.value
    const cur = relatedCurrentPackage.value
    if (!list.length) return
    if (!cur || !list.some((p) => p.v === cur!.v)) {
      switchRelatedPackage(list[0])
    }
  },
  { flush: 'post' }
)

/** 切换关联弹窗的遥测包 */
const switchRelatedPackage = (pack: any) => {
  if (isRelatedParamSearchMode.value) return
  relatedCurrentPackage.value = pack
  relatedParamList.value = pack.c.map((item: any) => ({
    ...item,
    checked: relatedSelectedIds.value.includes(item.v),
  }))
}

/** 关联弹窗选中/取消参数 */
const toggleRelatedParam = (param: any, checked: boolean) => {
  if (checked) {
    if (!relatedSelectedIds.value.includes(param.v)) {
      relatedSelectedIds.value.push(param.v)
      if (!relatedStateOptionMap.value[param.v]) {
        relatedStateOptionMap.value = {
          ...relatedStateOptionMap.value,
          [param.v]: [],
        }
      }
    }
  } else {
    relatedSelectedIds.value = relatedSelectedIds.value.filter(
      (id) => id !== param.v
    )
    const { [param.v]: _, ...rest } = relatedStateOptionMap.value
    relatedStateOptionMap.value = rest
  }
}

/** 关联弹窗：已选参数详情列表 */
const relatedSelectedParamDetails = computed(() => {
  return relatedSelectedIds.value
    .map((id) => findPackParamById(id))
    .filter((p): p is PackParam => p !== null)
})

/** 关联弹窗：移除某个已选参数 */
const removeRelatedSelectedParam = (paramId: string) => {
  relatedSelectedIds.value = relatedSelectedIds.value.filter(
    (id) => id !== paramId
  )
  const { [paramId]: _, ...rest } = relatedStateOptionMap.value
  relatedStateOptionMap.value = rest
  // 同步更新当前参数列表的 checked 状态
  relatedParamList.value = relatedParamList.value.map((item: any) => ({
    ...item,
    checked: relatedSelectedIds.value.includes(item.v),
  }))
}

/** 关联弹窗：清空所有已选参数 */
const clearAllRelatedSelected = () => {
  relatedSelectedIds.value = []
  relatedStateOptionMap.value = {}
  relatedParamList.value = relatedParamList.value.map((item: any) => ({
    ...item,
    checked: false,
  }))
}

/** 关联弹窗：计算某包下已选参数数 */
const getRelatedPackSelectedCount = (packV: string) => {
  const pack = relatedSatelliteParamList.value.find((i) => i.v === packV)
  if (!pack) return 0
  return pack.c.filter((item) => relatedSelectedIds.value.includes(item.v))
    .length
}

/** 关联弹窗：遥测包总数 */
const relatedTotalPackageCount = computed(
  () => relatedSatelliteParamList.value.length
)

/** 关联弹窗：已选参数的遥测包数 */
const relatedSelectedPackageCount = computed(
  () =>
    relatedSatelliteParamList.value.filter((pack) =>
      pack.c.some((item) => relatedSelectedIds.value.includes(item.v))
    ).length
)

/** 关联弹窗：全选/取消全选某个包 */
const toggleRelatedPackageAll = (pack: any, checked: boolean) => {
  if (checked) {
    const newIds = pack.c
      .map((item: any) => item.v)
      .filter((id: string) => !relatedSelectedIds.value.includes(id))
    relatedSelectedIds.value = [...relatedSelectedIds.value, ...newIds]
    const nextMap = { ...relatedStateOptionMap.value }
    newIds.forEach((id: string) => {
      if (!nextMap[id]) nextMap[id] = []
    })
    relatedStateOptionMap.value = nextMap
  } else {
    const packIds = pack.c.map((item: any) => item.v)
    relatedSelectedIds.value = relatedSelectedIds.value.filter(
      (id) => !packIds.includes(id)
    )
    const nextMap = { ...relatedStateOptionMap.value }
    packIds.forEach((id: string) => {
      delete nextMap[id]
    })
    relatedStateOptionMap.value = nextMap
  }
  // 同步更新关联弹窗参数列表的 checked 状态
  if (relatedCurrentPackage.value?.v === pack.v) {
    relatedParamList.value = pack.c.map((item: any) => ({
      ...item,
      checked: relatedSelectedIds.value.includes(item.v),
    }))
  }
}

/** 打开关联参数弹窗 */
const openRelatedParamDialog = (rowParamId: string) => {
  currentEditingRowParamId.value = rowParamId
  relatedPackageSearchText.value = ''
  relatedParamSearchText.value = ''
  // 初始化已选关联参数 ID
  const row = selectedParamConfigs.value.find((c) => c.paramId === rowParamId)
  relatedSelectedIds.value = row?.paramList.map((p) => p.paramId) || []
  relatedStateOptionMap.value = Object.fromEntries(
    (row?.paramList || []).map((p) => [
      p.paramId,
      p.stateOption ? [...p.stateOption] : [],
    ])
  )

  // 深拷贝遥测包数据，重置 checked 状态，确保关联面板独立
  relatedSatelliteParamList.value = satelliteParamList.value.map(
    (pack: ParamAssignInfo) => ({
      ...pack,
      checked: false,
      c: pack.c.map((item: PackParam) => ({
        ...item,
        checked: relatedSelectedIds.value.includes(item.v),
      })),
    })
  )

  // 初始化关联弹窗参数列表
  if (relatedSatelliteParamList.value.length) {
    const firstPack = relatedSatelliteParamList.value[0]
    relatedCurrentPackage.value = firstPack
    relatedParamList.value = firstPack.c.map((item: any) => ({
      ...item,
      checked: relatedSelectedIds.value.includes(item.v),
    }))
  }

  relatedDialogVisible.value = true
}

const relatedSelectContainer = ref<HTMLElement>()
const { height: relatedContainerHeight } = useElementSize(
  relatedSelectContainer
)

/** 确认关联参数选择（子节点继承父节点统计类型，保留已有 stateOption） */
const confirmRelatedParams = () => {
  // 获取父节点（主参数）的统计类型，子节点跟随
  const parentConfig = selectedParamConfigs.value.find(
    (c) => c.paramId === currentEditingRowParamId.value
  )

  const existingParamList = parentConfig?.paramList || []

  const configs: RelatedParamConfig[] = relatedSelectedIds.value
    .filter((id) => id !== currentEditingRowParamId.value) // 排除主参数自身
    .map((id) => {
      const param = findPackParamById(id)
      // 保留已有关联参数的 stateOption
      const existing = existingParamList.find((r) => r.paramId === id)
      const related: RelatedParamConfig = {
        paramId: id,
        paraName: param?.l || '',
        paraCode: param?.l?.split('_')[0] || '',
        totalType: DEFAULT_CHILD_NODE_TYPE,
        stateOption:
          relatedStateOptionMap.value[id] ?? existing?.stateOption ?? [],
      }
      return related
    })

  setRelatedParams(currentEditingRowParamId.value, configs)
  relatedDialogVisible.value = false
}
</script>

<style scoped lang="scss">
:deep(.param-select-dialog),
:deep(.related-param-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-header {
    background: var(--fill-dark) !important;
  }
  .right-container {
    padding: 16px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }
    .vxe-table--body-inner-wrapper {
      background-color: var(--fill-dark) !important;
    }
    .vxe-header--row {
      background-color: var(--bg-page) !important;
    }
  }
  .left-container {
    display: none !important;
  }
}

.param-select {
  height: 100%;
  width: 100%;
  background: var(--fill-dark);
}

.checked-param {
  padding: 0 8px;
  border-left: 1px solid var(--border-dark);

  .header {
    height: 40px;
    padding: 0 8px;
    line-height: 40px;

    :deep(.param-search-input) {
      .el-input__wrapper {
        background: var(--bg-page);
      }
    }
  }

  .config-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .config-card {
    background: var(--bg-page);
    border-radius: 6px;
    border: 1px solid var(--border-dark);
    transition: border-color 0.2s;

    &:hover {
      border-color: var(--el-color-primary-light-5);
    }

    .main-param {
      border-bottom: 1px solid var(--border-dark);

      .param-pack-tag {
        font-size: 11px;
        color: var(--el-color-warning);
        background: rgba(var(--el-color-warning-rgb), 0.1);
        padding: 1px 6px;
        border-radius: 3px;
        flex-shrink: 0;
      }

      .param-badge {
        letter-spacing: 0.5px;
      }

      .param-name {
        font-weight: 500;
      }

      :deep(.stat-type-select) {
        width: 80px !important;
      }

      :deep(.state-type-select) {
        width: 100px !important;
        flex-shrink: 0;
      }

      :deep(.limit-input) {
        width: 52px !important;
      }
    }

    .related-param {
      padding: 6px 12px 8px 24px;
      background: rgba(0, 0, 0, 0.03);

      .related-list {
        max-height: 120px;
        overflow-y: scroll;
        display: flex;
        flex-direction: column;
        gap: 4px;
        scrollbar-width: thin !important;

        &::-webkit-scrollbar {
          display: block !important;
          width: 6px !important;
        }

        &::-webkit-scrollbar-thumb {
          background: var(--border-dark) !important;
          border-radius: 3px;
        }

        &::-webkit-scrollbar-track {
          background: transparent !important;
        }
      }

      .related-item {
        padding: 4px 0;
        padding-right: 20px;
        transition: background-color 0.2s;

        &:hover {
          background: rgba(0, 0, 0, 0.04);
        }

        .related-badge {
          letter-spacing: 0.5px;
        }

        :deep(.state-type-select) {
          width: 100px !important;
          flex-shrink: 0;
        }

        .remove-btn-sm {
          cursor: pointer;
          color: var(--el-text-color-placeholder);
          transition: color 0.2s;
          font-size: 12px;

          &:hover {
            color: var(--el-color-danger);
          }
        }
      }

      .add-related-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        margin-top: 4px;
        padding: 3px 10px;
        font-size: 12px;
        color: var(--el-color-primary);
        background: var(--el-color-primary-light-9);
        border: 1px dashed var(--el-color-primary-light-5);
        border-radius: 4px;
        cursor: pointer;
        transition: all 0.2s;
        white-space: nowrap;

        &:hover {
          background: var(--el-color-primary-light-8);
          border-color: var(--el-color-primary-light-3);
        }
      }
    }
  }

  :deep(.remove-btn) {
    cursor: pointer;
    color: var(--el-text-color-placeholder);
    transition: color 0.2s;

    &:hover {
      color: var(--el-color-danger);
    }
  }

  .related-selected-list {
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 4px 8px;

    .related-selected-item {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 8px;
      background: var(--bg-page);
      border-radius: 4px;
      border: 1px solid var(--border-dark);

      .related-selected-badge {
        font-size: 11px;
        font-weight: 500;
        color: var(--el-color-primary);
        background: rgba(var(--el-color-primary-rgb), 0.08);
        padding: 1px 6px;
        border-radius: 3px;
        flex-shrink: 0;
      }

      .related-selected-name {
        font-size: 12px;
        color: var(--el-text-color-primary);
      }

      .related-remove-icon {
        font-size: 12px;
        color: var(--el-text-color-placeholder);
        cursor: pointer;
        flex-shrink: 0;

        &:hover {
          color: var(--el-color-danger);
        }
      }
    }
  }
}
</style>

<style lang="scss">
.param-select-dialog,
.related-param-dialog {
  --vxe-table-column-padding-default: 5px 0;

  .p-dialog-content {
    padding: 16px !important;
    background: var(--bg-page) !important;
    border-radius: 4px;
  }
}
</style>
