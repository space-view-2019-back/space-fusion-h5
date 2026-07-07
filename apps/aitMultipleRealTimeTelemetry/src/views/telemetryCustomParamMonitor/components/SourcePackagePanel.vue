<template>
  <div class="source-package-panel">
    <div class="panel-search">
      <el-input v-model="searchText" clearable placeholder="请输入包名搜索" />
    </div>

    <el-tabs v-model="activeTab" class="panel-tabs">
      <el-tab-pane
        v-for="tab in tabItems"
        :key="tab.name"
        :label="tab.label"
        :name="tab.name"
      >
        <div class="package-list"></div>
      </el-tab-pane>
    </el-tabs>
    <div class="package-list" :style="panelStyle">
      <div
        v-for="item in filteredCurrentPackages"
        :key="item.value"
        class="package-list-item"
        :class="{ focused: focusedPackageValue === item.value }"
        :title="item.label"
      >
        <el-checkbox
          class="pkg-checkbox"
          :model-value="checkboxMeta(item).checked"
          :indeterminate="checkboxMeta(item).indeterminate"
          @click.stop.prevent="onCheckboxTap(item)"
        />
        <span
          class="pkg-label"
          role="button"
          tabindex="0"
          @click.stop.prevent="onPackageLabelClick(item)"
          @keydown.enter.prevent="onPackageLabelClick(item)"
        >
          {{ item.label }}
        </span>
      </div>
      <el-empty
        v-if="!filteredCurrentPackages.length"
        description="暂无匹配包"
        :image-size="64"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import ParamAPI from '@ait/api/param'

import { computed, nextTick, ref, watch } from 'vue'

interface PackageItem {
  label: string
  value: string
  paramList: ParamItem[]
}

interface ParamItem {
  pc: string
  pn: string
  paramIdMap: Record<string, string>
}

interface GroupPackageItem {
  pkgCode: string
  pkgId?: Record<string, string>
  paramList: ParamItem[]
}

interface GroupDataItem {
  sysCode: string
  packageGroups: GroupPackageItem[]
}

interface TabItem {
  name: string
  label: string
  packages: PackageItem[]
}

const emit = defineEmits<{
  (e: 'view-package', item: PackageItem): void
  (
    e: 'toggle-params',
    item: PackageItem,
    /** true 全选该包参数，false 全不选 */
    selectAll: boolean
  ): void
  (e: 'restore-packages', items: PackageItem[]): void
  /** 保存的 packageValues 在当前接口结果中匹配不到分包时（如 value 变更） */
  (e: 'restore-miss'): void
  /** 卫星切换后，向父级同步全部可选包，供参数直搜使用 */
  (e: 'packages-loaded', items: PackageItem[]): void
  (e: 'packages-cleared'): void
}>()

const props = withDefaults(
  defineProps<{
    panelHeight?: number
    satelliteIds?: string[]
    /** 右侧已勾选参数 paramKey，用于分包半选/全选 */
    selectedParamKeys?: string[]
    /** 回显：待勾选的分包 value（与分组保存一致） */
    activePackageValues?: string[]
  }>(),
  {
    panelHeight: 0,
    satelliteIds: () => [],
    selectedParamKeys: () => [],
    activePackageValues: () => [],
  }
)

const activeTab = ref('星上')
const searchText = ref('')
/** 点击名称切换到的分包（当前查看列表） */
const focusedPackageValue = ref('')
const groupList = ref<GroupDataItem[]>([])

const selectedKeySet = computed(
  () => new Set(props.selectedParamKeys.map((k) => String(k)))
)

const buildTabsFromGroupedData = (data: GroupDataItem[]): TabItem[] =>
  data.map((group, index) => ({
    name: group.sysCode,
    label: group.sysCode || `分组${index + 1}`,
    packages: group.packageGroups.map((pkg, pkgIndex) => ({
      label: pkg.pkgCode,
      value:
        Object.values(pkg.pkgId || {})[0] || `${group.sysCode}-${pkgIndex}`,
      paramList: pkg.paramList || [],
    })),
  }))

const tabItems = computed<TabItem[]>(() =>
  buildTabsFromGroupedData(groupList.value)
)

function allPackagesFlat(): PackageItem[] {
  return tabItems.value.flatMap((tab) => tab.packages)
}

/** 依据该包参数总数 vs 已在全局勾选数，判定全选 / 半选 */
function checkboxMeta(item: PackageItem) {
  const keysInPkg = item.paramList.map((p) => String(p.pc || p.pn))
  const total = keysInPkg.length
  let sel = 0
  for (const k of keysInPkg) {
    if (selectedKeySet.value.has(k)) sel++
  }
  const checked = total > 0 && sel === total
  const indeterminate = sel > 0 && sel < total
  return { checked, indeterminate }
}

function onCheckboxTap(item: PackageItem) {
  const { checked } = checkboxMeta(item)
  emit('toggle-params', item, !checked)
  setTimeout(() => {
    onPackageLabelClick(item)
  }, 100)
}

function onPackageLabelClick(item: PackageItem) {
  focusedPackageValue.value = item.value
  const ownerTab = tabItems.value.find((tab) =>
    tab.packages.some((pkg) => pkg.value === item.value)
  )
  if (ownerTab) {
    activeTab.value = ownerTab.name
  }
  emit('view-package', item)
}

async function tryEmitFirstPackageView() {
  await nextTick()
  if (props.activePackageValues?.length) return
  const first = allPackagesFlat()[0]
  if (!first) return
  focusedPackageValue.value = first.value
  emit('view-package', first)
}

const getParamGroup = async () => {
  if (!props.satelliteIds?.length) {
    groupList.value = []
    focusedPackageValue.value = ''
    emit('packages-loaded', [])
    emit('packages-cleared')
    return
  }
  const res = await ParamAPI.getAitParamGroup(props.satelliteIds)
  if (res.status) {
    groupList.value = (res.info || []) as unknown as GroupDataItem[]
    const allPackages = buildTabsFromGroupedData(groupList.value).flatMap(
      (tab) => tab.packages
    )
    emit('packages-loaded', allPackages)
    if (!allPackages.length) {
      focusedPackageValue.value = ''
      emit('packages-cleared')
      return
    }
    const validValues = new Set(allPackages.map((pkg) => pkg.value))
    if (
      focusedPackageValue.value &&
      !validValues.has(focusedPackageValue.value)
    ) {
      focusedPackageValue.value = ''
    }
    /** 已从分组回显设过焦点时不再自动切首包，避免与 restore → handleViewPackage 竞态造成「勾选又取消」 */
    if (!props.activePackageValues?.length && !focusedPackageValue.value) {
      await tryEmitFirstPackageView()
    }
    return
  }
  groupList.value = []
  focusedPackageValue.value = ''
  emit('packages-loaded', [])
  emit('packages-cleared')
}

watch(
  () => props.satelliteIds,
  () => {
    getParamGroup()
  },
  {
    deep: true,
    immediate: true,
  }
)

watch(
  [tabItems, () => props.activePackageValues],
  () => {
    const vals = props.activePackageValues
    if (!vals?.length) return
    const allPackages = tabItems.value.flatMap((tab) => tab.packages)
    const matched = vals
      .map((value) => allPackages.find((pkg) => pkg.value === value))
      .filter((x): x is PackageItem => Boolean(x))
    if (!matched.length) {
      // 首次点分组时 getParamGroup 可能尚未返回，allPackages 为空；勿发 restore-miss 清掉父级 restore
      if (!allPackages.length) {
        return
      }
      emit('restore-miss')
      void nextTick(() => {
        tryEmitFirstPackageView()
      })
      return
    }
    focusedPackageValue.value = matched[0].value
    const first = matched[0]
    const ownerTab = tabItems.value.find((tab) =>
      tab.packages.some((pkg) => pkg.value === first.value)
    )
    if (ownerTab) {
      activeTab.value = ownerTab.name
    }
    emit('restore-packages', matched)
  },
  { immediate: true, deep: true }
)

const filteredCurrentPackages = computed(() => {
  const currentTab = tabItems.value.find(
    (item) => item.name === activeTab.value
  )
  const keyword = searchText.value.trim()
  if (!currentTab) return []
  if (!keyword) return currentTab.packages
  const search = keyword.toLowerCase()
  return currentTab.packages.filter((item) =>
    item.label.toLowerCase().includes(search)
  )
})

const panelStyle = computed(() => {
  if (!props.panelHeight) return {}
  return {
    height: `${props.panelHeight - 30}px`,
  }
})
</script>

<style scoped lang="scss">
.source-package-panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border: 1px solid var(--border-dark);
  border-radius: 8px;
  background: var(--tb-bg-page);
}

.panel-search {
  padding: 8px;
  border-bottom: 1px solid var(--border-dark);
}

.panel-tabs {
  padding: 0 4px;
}

:deep(.panel-tabs .el-tabs__content) {
  display: none;
}

.package-list {
  min-height: 0;
  overflow-y: auto;
  padding: 0 4px 6px;
}

.package-list-item {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  line-height: 32px;
  padding: 0 10px;
  padding-left: 4px;
  border-right: 2px solid transparent;
  color: var(--text-regular);
  font-size: var(--text-13);
  overflow: hidden;
  text-align: left;

  &:hover {
    background-color: var(--fill-darker);
  }

  &.focused {
    border-right-color: var(--el-color-primary);
    color: var(--text-primary);
    background-color: var(--el-color-primary-light-9);
  }
}

.pkg-checkbox {
  flex: none;
  height: auto;
}

.pkg-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  color: inherit;
}
</style>
