<template>
  <BaseDialog
    v-model:visible="visible"
    :showFullScreen="true"
    :isFullScreen="true"
    :showHeader="false"
    contentClass="upload-dialog"
    :dismissableMask="true"
    width="88%"
    class="optimized-param-select-dialog"
  >
    <div ref="dialogContainer" class="optimized-param-select">
      <header class="selector-topbar">
        <div>
          <div class="selector-title">参数选择与配置管理</div>
          <div class="selector-subtitle">
            选择自定义监视参数，并复用已有参数分组
          </div>
        </div>
        <div class="top-actions">
          <el-button size="small" @click="groupConfigDialogVisible = true">
            参数配置
          </el-button>
        </div>
      </header>

      <input
        ref="groupImportInputRef"
        type="file"
        accept="application/json"
        class="hidden-file-input"
        @change="handleImportGroup"
      />

      <main class="selector-shell">
        <section class="selector-card telemetry-card">
          <div class="card-head">
            <div>
              <div class="card-title">遥测参数</div>
              <div class="card-desc">
                先选卫星后可直接搜索参数，也可按遥测包精确筛选
              </div>
            </div>
            <span class="count">
              <b>{{ selectedParamKeys.length }}</b>
              / {{ paramCatalogCount }}
            </span>
          </div>

          <div class="quick-finder">
            <div class="quick-finder-row">
              <span class="quick-finder-label">快速找参数</span>
              <el-input
                v-model.trim="quickParamSearchText"
                class="selector-input quick-search-input"
                clearable
                :disabled="!selectedSatelliteLeafIds.length"
                placeholder="输入代号 / 名称 / 拼音，回车加入第一个"
                @keyup.enter="selectFirstQuickParam"
              />

              <el-button
                class="quick-action-btn"
                text
                size="small"
                :disabled="!quickParamSearchText"
                @click="clearQuickParamSearch"
              >
                清空
              </el-button>

              <el-button
                class="quick-action-btn"
                type="primary"
                plain
                size="small"
                :disabled="!quickFilteredParamRows.length"
                @click="selectQuickParamRows"
              >
                全部加入
              </el-button>
            </div>
            <div class="quick-finder-tip">
              <template v-if="selectedSatelliteLeafIds.length">
                已加载
                {{ paramCatalogCount }} 个可选参数，点击结果即可加入或取消
              </template>
              <template v-else>先在左侧选择卫星，即可直接搜索全部参数</template>
            </div>
            <div v-if="quickParamSearchText" class="quick-results">
              <button
                v-for="row in quickFilteredParamRows"
                :key="row.paramKey"
                class="quick-result-item"
                :class="{ active: selectedParamKeys.includes(row.paramKey) }"
                type="button"
                @click="toggleQuickParam(row)"
              >
                <span class="param-code">{{ row.pc }}</span>
                <span class="param-name">{{ row.pn }}</span>
                <span class="quick-package">{{ row.packageLabel }}</span>
                <span class="quick-result-action">
                  {{
                    selectedParamKeys.includes(row.paramKey) ? '已选' : '选择'
                  }}
                </span>
              </button>
              <div v-if="!quickFilteredParamRows.length" class="quick-empty">
                没有匹配参数，试试参数代号、中文名或拼音
              </div>
              <div
                v-else-if="quickParamTotal > quickFilteredParamRows.length"
                class="quick-more"
              >
                已显示前 {{ quickFilteredParamRows.length }} 个，共
                {{ quickParamTotal }} 个匹配，请继续输入缩小范围
              </div>
            </div>
          </div>

          <div class="telemetry-body-optimized">
            <div class="satellite-pane">
              <div class="section-label">
                <span>卫星</span>
                <span>{{ selectedSatelliteLeafIds.length }}</span>
              </div>
              <el-input
                v-model.trim="satelliteSearchText"
                class="selector-input pane-search"
                clearable
                placeholder="搜索卫星"
              />
              <SatelliteTree
                :rows="satelliteTreeRows"
                :model-value="selectedSatelliteIds"
                :height="satelliteListHeight"
                :search-keyword="satelliteSearchText"
                @update:model-value="handleSatelliteSelectionUpdate"
              />
            </div>

            <div class="package-pane">
              <div class="section-label">
                <span>遥测包</span>
                <span>
                  {{ selectedSatelliteLeafIds.length ? '已加载' : '待选卫星' }}
                </span>
              </div>
              <SourcePackagePanel
                class="source-package-card"
                :panel-height="packageListHeight"
                :satellite-ids="selectedSatelliteLeafIds"
                :selected-param-keys="selectedParamKeys"
                :active-package-values="restorePackageValues"
                @view-package="handleViewPackage"
                @toggle-params="handleTogglePackageParams"
                @packages-loaded="handlePackagesLoaded"
                @restore-packages="handlePackagesRestored"
                @restore-miss="handlePackageRestoreMiss"
                @packages-cleared="handlePackagesCleared"
              />
            </div>

            <div class="parameter-pane">
              <div class="section-label">
                <span>参数列表</span>
                <span>{{ filteredParamRows.length }}</span>
              </div>
              <div class="search-box">
                <el-input
                  v-model.trim="paramSearchText"
                  class="selector-input"
                  clearable
                  placeholder="搜索参数代号或名称"
                />
              </div>
              <div class="param-toolbar">
                <label class="native-check-wrap">
                  <input
                    class="native-check"
                    type="checkbox"
                    :checked="currentResultAllChecked"
                    :disabled="!filteredParamRows.length"
                    @change="toggleCurrentResult"
                  />
                  <span>全选当前结果</span>
                </label>
                <span class="toolbar-line"></span>
                <button
                  class="text-button"
                  type="button"
                  :disabled="!selectedParamRows.length"
                  @click="clearCurrentPackage"
                >
                  清除当前遥测包
                </button>
              </div>
              <vxe-table
                ref="paramTableRef"
                class="param-table"
                :data="filteredParamRows"
                border="none"
                :show-header="false"
                :height="paramListHeight"
                :row-config="{
                  keyField: 'paramKey',
                  isHover: true,
                  height: 38,
                  isCurrent: true,
                }"
                :scroll-y="{ enabled: true, gt: 0 }"
                @checkbox-change="handleParamCheckboxChange"
                @checkbox-all="handleParamCheckboxAll"
                @cell-click="handleParamRowClick"
              >
                <vxe-column type="checkbox" width="40" />
                <vxe-column field="pc" width="92">
                  <template #default="{ row }">
                    <span class="param-code">{{ row.pc }}</span>
                  </template>
                </vxe-column>
                <vxe-column field="pn" min-width="130">
                  <template #default="{ row }">
                    <span class="param-name">{{ row.pn }}</span>
                  </template>
                </vxe-column>
              </vxe-table>
            </div>
          </div>
        </section>

        <section class="selector-card selected-card">
          <div class="card-head">
            <div class="w-full">
              <div class="card-title">已选参数</div>
              <div class="card-desc mt-[10px]! mb-[8px]!">
                输入配置名称保存配置，同名将被覆盖
              </div>
              <div class="save-config-row">
                <el-input
                  v-model.trim="groupName"
                  class="selector-input"
                  maxlength="30"
                  show-word-limit
                  clearable
                  placeholder="请输入分组名称"
                />
                <el-button
                  type="primary"
                  :disabled="!canSaveGroup"
                  @click="saveGroup"
                >
                  {{ saveGroupButtonLabel }}参数配置
                </el-button>
              </div>

              <div class="card-desc">按卫星与遥测包自动归类展示</div>
            </div>
            <span class="count">
              <b>{{ selectedParamKeys.length }}</b>
              个
            </span>
          </div>

          <div class="selection-summary">
            <div class="summary-left">
              <span class="summary-number">{{ selectedParamKeys.length }}</span>
              <span>个参数，{{ selectedSatelliteLeafIds.length }} 颗卫星</span>
            </div>
            <button
              class="text-button danger"
              type="button"
              :disabled="!selectedParamKeys.length"
              @click="clearSelectedParams"
            >
              清空
            </button>
          </div>

          <div
            class="selected-list"
            :style="{ height: selectedListHeight + 'px' }"
          >
            <div
              v-for="pack in selectedPackageCards"
              :key="pack.id"
              class="selected-package"
            >
              <div class="selected-package-head">
                <div class="package-title">
                  <span class="dot"></span>
                  <span class="package-name">{{ pack.label }}</span>
                </div>
                <div class="package-actions">
                  <span class="soft-tag blue">
                    {{ pack.children.length }} 个
                  </span>
                  <button
                    class="icon-button danger"
                    type="button"
                    title="移除整个分组"
                    @click="
                      removeKeys(pack.children.map((item) => item.paramKey))
                    "
                  >
                    ×
                  </button>
                </div>
              </div>

              <div class="selected-items">
                <div
                  v-for="(param, index) in pack.children"
                  :key="param.id"
                  class="selected-row"
                >
                  <span class="order-no">{{ index + 1 }}</span>
                  <span class="param-code">{{ param.code }}</span>
                  <span class="param-name">{{ param.name }}</span>
                  <button
                    class="icon-button danger"
                    type="button"
                    title="移除"
                    @click="removeKeys([param.paramKey])"
                  >
                    ×
                  </button>
                </div>
              </div>
            </div>

            <div v-if="!selectedPackageCards.length" class="empty-state">
              <strong>还没有选择参数</strong>
              <span>从左侧勾选或单击参数后会显示在这里</span>
            </div>
          </div>

          <div class="pinned-actions">
            <div class="footer-actions">
              <el-button size="small" @click="resetAllSelections">
                清空
              </el-button>
              <el-button size="small" @click="emit('update:modelValue', false)">
                关闭
              </el-button>
              <el-button size="small" type="primary" @click="handleConfirm">
                应用参数
              </el-button>
            </div>
          </div>
        </section>
      </main>
    </div>

    <GroupConfigDialog
      v-model="groupConfigDialogVisible"
      :saved-groups="filteredSavedGroups"
      :selected-group-ids="selectedGroupIds"
      :active-group-id="activeGroupId"
      :group-search-text="groupSearchText"
      @update:group-search-text="groupSearchText = $event"
      @import-group="triggerImportGroup"
      @toggle-group="toggleGroupSelection"
      @export-group="exportSavedGroup"
      @export-selected="exportSelectedGroups"
      @remove-group="removeSavedGroup"
      @select-group="handleSavedGroupRowClick"
    />

    <div v-if="false" class="param-select" ref="dialogContainer">
      <div class="dialog-column group-column">
        <div class="column-title">
          <div>
            <span>已有分组</span>
            <span class="count-text">{{ savedGroups.length }}</span>
          </div>
          <div class="group-title-actions">
            <el-button
              v-if="selectedGroupIds.length"
              size="small"
              @click="exportSelectedGroups"
            >
              批量导出
            </el-button>
            <el-button size="small" @click="triggerImportGroup">
              导入分组
            </el-button>
          </div>
        </div>
        <div class="group-actions">
          <input
            ref="groupImportInputRef"
            type="file"
            accept="application/json"
            class="hidden-file-input"
            @change="handleImportGroup"
          />
        </div>
        <div class="group-search-input">
          <el-input
            v-model.trim="groupSearchText"
            class="column-search"
            clearable
            placeholder="请输入分组名称搜索"
          />
        </div>
        <div class="group-list-table-container">
          <vxe-table
            ref="groupListTableRef"
            class="group-list-table"
            :data="filteredSavedGroups"
            border="none"
            :height="packagePanelHeight + 40"
            :row-config="{
              keyField: 'id',
              isHover: true,
              height: 48,
              isCurrent: true,
            }"
            :scroll-y="{ enabled: true, gt: 0 }"
            @checkbox-change="handleGroupCheckboxChange"
            @checkbox-all="handleGroupCheckboxAll"
            @cell-click="handleSavedGroupRowClick"
          >
            <vxe-column type="checkbox" width="42" />
            <vxe-column field="name" title="分组名称" min-width="250">
              <template #default="{ row }">
                <div class="group-meta">
                  <div class="group-name">{{ row.name }}</div>
                  <div class="group-desc">
                    卫星 {{ row.satelliteIds.length }} / 参数
                    {{
                      new Set(
                        Object.values(row.paramIdMap || {}).flatMap((m) =>
                          Object.keys(m || {})
                        )
                      ).size
                    }}
                  </div>
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="_actions"
              width="130"
              align="center"
              title="操作"
            >
              <template #default="{ row }">
                <el-button
                  link
                  type="primary"
                  @click.stop="exportSavedGroup(row)"
                >
                  导出
                </el-button>
                <el-popconfirm
                  title="确认删除该分组吗？"
                  @confirm="removeSavedGroup(row.id)"
                  @click.stop
                >
                  <template #reference>
                    <el-button link type="danger" @click.stop>删除</el-button>
                  </template>
                </el-popconfirm>
              </template>
            </vxe-column>
          </vxe-table>
        </div>
      </div>

      <div class="dialog-column select-column">
        <div class="column-title">
          <span>参数选择</span>
        </div>

        <div class="select-body">
          <div class="satellite-tree-panel flex-3">
            <el-input
              v-model.trim="satelliteSearchText"
              class="satellite-search"
              clearable
              placeholder="请输入卫星搜索"
            />
            <vxe-table
              :data="satelliteTreeRows"
              border="none"
              :show-header="false"
              :height="satelliteListHeight + 40"
              :tree-config="{
                transform: true,
                rowField: 'id',
                parentField: 'parentId',
                expandAll: true,
              }"
              :row-config="{
                keyField: 'id',
                isHover: true,
                height: 32,
              }"
              :scroll-y="{ enabled: true, gt: 0 }"
              @checkbox-change="handleSatelliteCheckboxChange"
              @checkbox-all="handleSatelliteCheckboxAll"
              @cell-click="handleSatelliteRowClick"
            >
              <vxe-column type="checkbox" width="40" />
              <vxe-column field="label" tree-node />
            </vxe-table>
          </div>
          <div class="flex-4">
            <SourcePackagePanel
              :panel-height="packagePanelHeight + 44"
              :satellite-ids="selectedSatelliteLeafIds"
              :selected-param-keys="selectedParamKeys"
              :active-package-values="restorePackageValues"
              @view-package="handleViewPackage"
              @toggle-params="handleTogglePackageParams"
              @restore-packages="handlePackagesRestored"
              @restore-miss="handlePackageRestoreMiss"
              @packages-cleared="handlePackagesCleared"
            />
          </div>
          <div class="param-table-panel flex-6">
            <el-input
              v-model.trim="paramSearchText"
              class="satellite-search"
              clearable
              placeholder="请输入参数搜索"
            />
            <vxe-table
              ref="paramTableRef"
              :data="filteredParamRows"
              border="none"
              :show-header="true"
              :height="packagePanelHeight"
              align="center"
              :row-config="{
                keyField: 'paramKey',
                isHover: true,
                height: 32,
                isCurrent: true,
              }"
              :scroll-y="{ enabled: true, gt: 0 }"
              @checkbox-change="handleParamCheckboxChange"
              @checkbox-all="handleParamCheckboxAll"
              @cell-click="handleParamRowClick"
            >
              <vxe-column type="checkbox" width="40" />
              <vxe-column field="pc" title="参数编码" width="120" />
              <vxe-column field="pn" title="参数名称" min-width="240" />
            </vxe-table>
          </div>
        </div>
      </div>

      <div class="dialog-column selected-column">
        <div class="column-title">当前选择的参数</div>
        <div class="selected-actions">
          <el-input
            v-model.trim="groupName"
            class="save-name-input"
            maxlength="30"
            show-word-limit
            clearable
            placeholder="请输入分组名称"
          />
          <el-button
            type="primary"
            :disabled="!canSaveGroup"
            @click="saveGroup"
          >
            {{ saveGroupButtonLabel }}
          </el-button>
        </div>
        <div class="selected-tree-panel">
          <vxe-table
            ref="selectedTreeTableRef"
            :data="selectedTreeRows"
            border="none"
            :show-header="false"
            :height="packagePanelHeight"
            :tree-config="{
              transform: true,
              rowField: 'id',
              parentField: 'parentId',
              expandAll: true,
            }"
            :row-config="{
              keyField: 'id',
              isHover: true,
              height: 32,
            }"
            :scroll-y="{ enabled: true, gt: 0 }"
            @checkbox-change="handleSelectedTreeCheckboxChange"
            @checkbox-all="handleSelectedTreeCheckboxAll"
            @cell-click="handleSelectedTreeRowClick"
          >
            <vxe-column type="checkbox" width="40" />
            <vxe-column field="label" tree-node />
          </vxe-table>
          <div class="selected-tree-footer">
            <el-button type="danger" link @click="removeSelectedParams">
              移除
            </el-button>
            <el-button type="default" link @click="resetAllSelections">
              重置
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import { computed, ref, toRef } from 'vue'

import { ElMessage } from 'element-plus'

import { BaseDialog } from '@monorepo/ui'

import { telemetryCustomParamMonitorStore } from '@/store/modules/telemetryCustomParamMonitor'

import type { DisplayRow, SavedGroup, SelectedTreeRow } from '../hooks/types'
import { useParamSelectDialog } from '../hooks/useParamSelectDialog'
import GroupConfigDialog from './GroupConfigDialog.vue'
import SatelliteTree from './SatelliteTree.vue'
import SourcePackagePanel from './SourcePackagePanel.vue'

const groupConfigDialogVisible = ref(false)

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (
    e: 'apply',
    payload: {
      rows: DisplayRow[]
      satelliteCount: number
      paramCount: number
    }
  ): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
})

const {
  dialogContainer,
  packagePanelHeight,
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
  filteredSavedGroups,
  savedGroups,
  satelliteTreeRows,
  selectedSatelliteIds,
  selectedSatelliteLeafIds,
  selectedParamKeys,
  selectedParamRows,
  filteredParamRows,
  quickFilteredParamRows,
  quickParamTotal,
  paramCatalogCount,
  paramTableRef,
  selectedTreeTableRef,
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
  getConfirmedSavedGroup,
  getConfirmApplyPayload,
} = useParamSelectDialog({ modelValueRef: toRef(props, 'modelValue') })

const quickFinderOffset = computed(() => 88)
const satelliteListHeight = computed(() =>
  Math.max(packagePanelHeight.value - quickFinderOffset.value, 120)
)
const packageListHeight = computed(() =>
  Math.max(packagePanelHeight.value - quickFinderOffset.value + 32, 180)
)
const paramListHeight = computed(() =>
  Math.max(packagePanelHeight.value - quickFinderOffset.value - 30, 160)
)
const selectedListHeight = computed(() =>
  Math.max(packagePanelHeight.value - 38, 190)
)

const currentResultAllChecked = computed(() => {
  if (!filteredParamRows.value.length) return false
  return filteredParamRows.value.every((row) =>
    selectedParamKeys.value.includes(row.paramKey)
  )
})

type SelectedParamCard = {
  id: string
  label: string
  children: {
    id: string
    code: string
    name: string
    paramKey: string
  }[]
}

function getParamKeyFromSelectedRow(row: SelectedTreeRow) {
  const idx = row.id.lastIndexOf('-param-')
  return idx >= 0 ? row.id.slice(idx + '-param-'.length) : ''
}

function splitSelectedParamLabel(label: string) {
  const [code = '', ...nameParts] = String(label || '').split(' ')
  return {
    code,
    name: nameParts.join(' ') || code,
  }
}

const selectedPackageCards = computed<SelectedParamCard[]>(() => {
  const rows = selectedTreeRows.value
  const childrenMap = new Map<string, SelectedTreeRow[]>()
  const rowMap = new Map(rows.map((row) => [row.id, row]))
  rows.forEach((row) => {
    const list = childrenMap.get(row.parentId) || []
    list.push(row)
    childrenMap.set(row.parentId, list)
  })

  return rows
    .filter((row) => row.nodeType === 'package')
    .map((pack) => {
      const satellite = rowMap.get(pack.parentId)
      return {
        id: pack.id,
        label: `${satellite?.label || '卫星'} / ${pack.label}`,
        children: (childrenMap.get(pack.id) || [])
          .filter((row) => row.nodeType === 'param')
          .map((row) => {
            const { code, name } = splitSelectedParamLabel(row.label)
            return {
              id: row.id,
              code,
              name,
              paramKey: getParamKeyFromSelectedRow(row),
            }
          })
          .filter((row) => row.paramKey),
      }
    })
    .filter((pack) => pack.children.length)
})

function toggleGroupSelection(row: SavedGroup, event: Event) {
  handleGroupCheckboxChange({
    row,
    checked: (event.target as HTMLInputElement).checked,
  })
}

function toggleCurrentResult(event: Event) {
  handleParamCheckboxAll({
    checked: (event.target as HTMLInputElement).checked,
    records: filteredParamRows.value,
  })
}

function clearCurrentPackage() {
  void removeParamKeys(selectedParamRows.value.map((row) => row.paramKey))
}

function removeKeys(keys: string[]) {
  void removeParamKeys(keys)
}

const handleConfirm = () => {
  const sg = getConfirmedSavedGroup()
  const applyPayload = getConfirmApplyPayload()
  if (!sg || !applyPayload) {
    ElMessage.warning('请先完成卫星、分包与参数选择')
    return
  }
  telemetryCustomParamMonitorStore().setSavedGroup(sg)
  emit('apply', applyPayload)
  emit('update:modelValue', false)
  ElMessage.success('已应用参数订阅')
}
</script>

<style scoped lang="scss">
:deep(.optimized-param-select-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }

  .right-header,
  .right-footer {
    display: none !important;
  }

  .right-container {
    padding: 20px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background: var(--fill-dark) !important;
  }

  .left-container {
    display: none !important;
  }
}

.optimized-param-select {
  --selector-border: var(--border-dark);
  --selector-card-bg: var(--fill-base);
  --selector-soft-bg: var(--fill-light);
  --selector-hover-bg: var(--primary-color-9);
  --selector-hover-border: var(--el-color-primary);
  --selector-text-muted: var(--text-regular);
  --selector-code-color: var(--el-color-primary);
  --selector-shadow: 0 16px 40px rgb(32 45 64 / 8%);
  --selector-danger: var(--error-color);

  height: 100%;
  min-height: 560px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: var(--text-primary);
  background:
    radial-gradient(circle at top left, rgb(64 158 255 / 10%), transparent 34%),
    var(--fill-dark);
}

:global(:root.dark) .optimized-param-select {
  --selector-border: rgb(255 255 255 / 8%);
  --selector-card-bg: rgb(20 24 31 / 74%);
  --selector-soft-bg: rgb(255 255 255 / 5%);
  --selector-hover-bg: rgb(64 158 255 / 10%);
  --selector-hover-border: rgb(64 158 255 / 55%);
  --selector-code-color: #8ec5ff;
  --selector-shadow: 0 16px 40px rgb(0 0 0 / 20%);
  --selector-danger: #ff867f;
}

.selector-topbar {
  flex: none;
  min-height: 68px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px;
  background: var(--selector-card-bg);
  box-shadow: var(--selector-shadow);
}

.selector-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.4;
}

.selector-subtitle {
  margin-top: 3px;
  color: var(--selector-text-muted);
  font-size: var(--text-12);
}

.top-actions,
.footer-actions,
.save-config-row,
.config-actions,
.package-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.selector-shell {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(600px, 2fr) minmax(320px, 1fr);
  gap: 8px;
}

.selector-card {
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 14px;
  border: 1px solid var(--selector-border);
  border-radius: 16px;
  background: var(--selector-card-bg);
  box-shadow: var(--selector-shadow);
  overflow: hidden;
}

.card-head {
  flex: none;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.card-head > div {
  min-width: 0;
}

.card-title {
  overflow: hidden;
  font-size: var(--text-14);
  font-weight: 700;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-desc {
  overflow: hidden;
  margin-top: 2px;
  color: var(--selector-text-muted);
  font-size: var(--text-12);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.count {
  flex: none;
  color: var(--selector-text-muted);
  font-size: var(--text-12);

  b {
    color: var(--el-color-primary);
    font-size: 18px;
  }
}

.hidden-file-input {
  display: none;
}

.save-config-row {
  flex: none;
  margin-bottom: 10px;

  .selector-input {
    flex: 1;
    min-width: 0;
  }
}

.search-box {
  position: relative;
  flex: none;
  margin-bottom: 10px;
}

.pane-search {
  margin-bottom: 8px;
}

.config-list,
.selected-list {
  min-height: 0;
  overflow: auto;
  padding-right: 2px;
}

.config-item {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 72px;
  padding: 10px;
  margin-bottom: 8px;
  border: 1px solid transparent;
  border-radius: 12px;
  background: var(--selector-soft-bg);
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    background-color 0.18s ease,
    transform 0.18s ease;

  &:hover,
  &.active {
    border-color: var(--selector-hover-border);
    background: var(--selector-hover-bg);
    transform: translateY(-1px);
  }
}

.config-info {
  flex: 1;
  min-width: 0;
}

.config-name {
  overflow: hidden;
  color: var(--text-primary);
  font-size: var(--text-13);
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.config-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.meta-item,
.soft-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--selector-soft-bg);
  color: var(--selector-text-muted);
  font-size: 11px;
}

.meta-value,
.soft-tag.blue {
  color: var(--el-color-primary);
}

.native-check-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--selector-text-muted);
  font-size: var(--text-12);
  user-select: none;
}

.native-check {
  width: 14px;
  height: 14px;
  accent-color: var(--el-color-primary);
}

.icon-button {
  width: 24px;
  height: 24px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 50%;
  background: var(--selector-soft-bg);
  color: var(--selector-text-muted);
  cursor: pointer;
  transition:
    color 0.18s ease,
    background-color 0.18s ease;

  &:hover {
    color: var(--text-primary);
    background: var(--selector-hover-bg);
  }

  &.danger:hover {
    color: var(--selector-danger);
    background: rgb(255 107 107 / 16%);
  }
}

.telemetry-body-optimized {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(250px, 0.45fr) repeat(2, minmax(240px, 1fr));
  gap: 10px;
}

.satellite-pane,
.package-pane,
.parameter-pane {
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.satellite-pane {
  min-width: 250px;
}

.section-label {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 28px;
  color: var(--selector-text-muted);
  font-size: var(--text-12);
}

.source-package-card {
  flex: 1;
  min-height: 0;
  border-color: var(--selector-border);
  background: var(--selector-soft-bg);
}

.quick-finder {
  position: relative;
  flex: none;
  padding: 8px 10px;
  margin-bottom: 10px;
  border: 1px solid var(--selector-border);
  border-radius: 10px;
  background: rgb(64 158 255 / 6%);
}

.quick-finder-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.quick-finder-label {
  flex: none;
  color: var(--text-primary);
  font-size: var(--text-13);
  font-weight: 600;
  white-space: nowrap;
}

.quick-search-input {
  flex: 1;
  min-width: 0;
}

.quick-action-btn {
  flex: none;
}

.quick-finder-tip {
  margin-top: 6px;
  color: var(--selector-text-muted);
  font-size: var(--text-12);
}

.quick-results {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  z-index: 20;
  width: 100%;
  max-height: 680px;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 6px;
  border: 1px solid var(--selector-border);
  border-radius: 12px;
  background: var(--selector-card-bg);
  box-shadow: var(--selector-shadow);
}

.quick-result-item {
  min-width: 0;
  display: grid;
  grid-template-columns: 100px minmax(0, 1fr) 120px 42px;
  align-items: center;
  gap: 10px;
  min-height: 32px;
  padding: 5px 10px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--text-primary);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    background-color 0.18s ease;

  &:hover,
  &.active {
    border-color: var(--selector-hover-border);
    background: var(--selector-hover-bg);
  }
}

.quick-package {
  overflow: hidden;
  color: var(--selector-text-muted);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.quick-result-action {
  color: var(--el-color-primary);
  font-size: 11px;
  text-align: right;
}

.quick-empty,
.quick-more {
  padding: 10px 8px;
  color: var(--selector-text-muted);
  font-size: var(--text-12);
  text-align: center;
}

.param-toolbar {
  flex: none;
  display: flex;
  align-items: center;
  gap: 10px;
  height: 34px;
  padding: 0 10px;
  margin-bottom: 8px;
  border-radius: 10px;
  background: var(--selector-soft-bg);
}

.toolbar-line {
  width: 1px;
  height: 14px;
  background: var(--selector-border);
}

.text-button {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--el-color-primary);
  font-size: var(--text-12);
  cursor: pointer;

  &:disabled {
    color: var(--text-placeholder);
    cursor: not-allowed;
  }

  &.danger {
    color: var(--selector-danger);
  }
}

.param-table {
  overflow: hidden;
  border: 1px solid var(--selector-border);
  border-radius: 12px;
}

.param-code {
  min-width: 0;
  display: block;
  overflow: hidden;
  color: var(--selector-code-color);
  font-family: Consolas, Monaco, monospace;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.param-name,
.package-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.quick-add {
  padding: 2px 6px;
  border: 0;
  border-radius: 999px;
  background: rgb(64 158 255 / 12%);
  color: var(--el-color-primary);
  font-size: 11px;
  cursor: pointer;
}

.selection-summary {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px;
  margin-bottom: 10px;
  border-radius: 12px;
  background: linear-gradient(
    135deg,
    rgb(64 158 255 / 12%),
    var(--selector-soft-bg)
  );
}

.summary-left {
  display: flex;
  align-items: baseline;
  gap: 6px;
  color: var(--selector-text-muted);
  font-size: var(--text-12);
}

.summary-number {
  color: var(--el-color-primary);
  font-size: 22px;
  font-weight: 700;
}

.selected-package {
  margin-bottom: 10px;
  overflow: hidden;
  border: 1px solid var(--selector-border);
  border-radius: 12px;
  background: var(--selector-soft-bg);
}

.selected-package-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 10px;
  border-bottom: 1px solid var(--selector-border);
}

.package-title {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: var(--text-12);
  font-weight: 600;
}

.dot {
  width: 7px;
  height: 7px;
  flex: none;
  border-radius: 50%;
  background: var(--el-color-primary);
  box-shadow: 0 0 0 4px rgb(64 158 255 / 12%);
}

.selected-items {
  padding: 6px;
}

.selected-row {
  display: grid;
  grid-template-columns: 26px 74px minmax(0, 1fr) 26px;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 4px 6px;
  border-radius: 8px;

  &:hover {
    background: var(--selector-hover-bg);
  }
}

.order-no {
  color: var(--text-placeholder);
  font-size: 11px;
  text-align: center;
}

.pinned-actions {
  flex: none;
  padding-top: 10px;
  margin-top: 10px;
  border-top: 1px solid var(--selector-border);
}

.save-tip {
  margin-bottom: 8px;
  color: var(--selector-text-muted);
  font-size: var(--text-12);
}

.footer-actions {
  justify-content: flex-end;
}

.empty-state {
  height: 100%;
  min-height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 6px;
  color: var(--text-placeholder);
  font-size: var(--text-12);
  text-align: center;

  strong {
    color: var(--selector-text-muted);
    font-size: var(--text-13);
  }
}

.optimized-param-select :deep(.vxe-table) {
  background: transparent;
}

.optimized-param-select :deep(.vxe-table--body-inner-wrapper),
.optimized-param-select :deep(.vxe-table--body-wrapper) {
  background: transparent !important;
}

.optimized-param-select :deep(.vxe-cell) {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.optimized-param-select :deep(.vxe-body--row.row--current),
.optimized-param-select :deep(.vxe-body--row:hover) {
  background: var(--selector-hover-bg) !important;
}

.optimized-param-select :deep(.el-input__wrapper) {
  border: 0 !important;
  border-radius: 10px;
  background: var(--selector-soft-bg);
  box-shadow: none !important;
}

@media (max-width: 1500px) {
  .selector-shell {
    grid-template-columns: minmax(560px, 1fr) 310px;
  }

  .telemetry-body-optimized {
    grid-template-columns: minmax(250px, 0.45fr) repeat(2, minmax(220px, 1fr));
  }
}

:deep(.param-select-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }

  .right-header {
    background: var(--fill-dark) !important;
  }

  .right-container {
    padding: 31px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
  }

  .left-container {
    display: none !important;
  }
}

.label {
  width: 64px;
  flex: none;
  color: var(--text-secondary);
  font-size: var(--text-12);
}

.field {
  flex: 1;
}

.group-list {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.group-list-table-container {
  border: 1px solid var(--border-dark);
  border-top: none;
  border-bottom-left-radius: 6px;
  border-bottom-right-radius: 6px;
  background: var(--tb-bg-page);
  overflow: hidden;
}

.group-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 1px solid var(--border-dark);
  border-radius: 6px;
  background: var(--tb-bg-page);
  padding: 8px 10px;
  cursor: pointer;
}

.group-item.active {
  border-color: var(--el-color-primary);
  box-shadow: 0 0 0 1px var(--el-color-primary-light-7) inset;
}

.group-meta {
  min-width: 0;
}

.group-name {
  color: var(--text-primary);
  font-size: var(--text-13);
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.group-desc {
  color: var(--text-placeholder);
  font-size: var(--text-12);
}

.param-select {
  display: flex;
  gap: 8px;
  min-height: 500px;
  width: 100%;
  height: 100%;
  background: var(--fill-dark);
}

.dialog-column {
  border-radius: 6px;
  padding: 8px;
  background: var(--vxe-body-row);
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.group-column {
  width: 420px;
  flex: none;
}

.group-search-input {
  padding: 8px;
  border: 1px solid var(--border-dark);
  background: var(--tb-bg-page);
  border-top-left-radius: 6px;
  border-top-right-radius: 6px;
  overflow: hidden;
}

.select-column {
  min-width: 420px;
  flex: 1;
}

.select-body {
  display: flex;
  min-height: 0;
}

.select-body .flex-4 {
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.satellite-tree-panel {
  min-width: 0;
  min-height: 0;
  border: 1px solid var(--border-dark);
  border-right: none;
  border-radius: 6px;
  background: var(--tb-bg-page);
  overflow: hidden;
}

.satellite-search {
  padding: 8px;
  border-bottom: 1px solid var(--border-dark);
}

.satellite-tree-panel :deep(.vxe-table) {
  background: var(--tb-bg-page);
}

.param-table-panel {
  min-width: 0;
  min-height: 0;
  border: 1px solid var(--border-dark);
  border-left: none;
  border-radius: 6px;
  background: var(--tb-bg-page);
  overflow: hidden;
}

.param-table-panel :deep(.vxe-table) {
  background: var(--tb-bg-page);
}

.param-table-panel :deep(.vxe-header--row) {
  background: var(--bg-page);
}

.param-table-panel :deep(.vxe-body--row.row--current) {
  background: var(--el-color-primary-light-9) !important;
}

.selected-tree-panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border: 1px solid var(--border-dark);
  border-top: none;
  border-top-left-radius: 0;
  border-top-right-radius: 0;
  border-bottom-left-radius: 6px;
  border-bottom-right-radius: 6px;
  background: var(--tb-bg-page);
  overflow: hidden;
}

.selected-tree-panel :deep(.vxe-table) {
  background: var(--tb-bg-page);
}

.selected-tree-footer {
  height: 36px;
  flex: none;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 0 10px;
  border-top: 1px solid var(--border-dark);
}

.select-package-panel {
  flex: 1;
  min-height: 0;
}

.selected-column {
  width: 450px;
}

.column-title {
  margin-bottom: 8px;
  color: var(--text-primary);
  font-size: var(--text-14);
  font-weight: 600;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.count-text {
  color: var(--text-secondary);
  font-size: var(--text-12);
}

.group-create {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.group-title-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.hidden-file-input {
  display: none;
}

.group-create .el-input {
  flex: 1;
}

.group-create .el-button {
  flex: none;
}

.selected-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  background-color: var(--tb-bg-page);
  border: 1px solid var(--border-dark);
  border-top-left-radius: 6px;
  border-top-right-radius: 6px;
  justify-content: flex-end;
  overflow: hidden;
}

.column-form {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.pick-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1.4fr;
  gap: 8px;
  height: 420px;
}

.pick-col {
  border: 1px solid var(--border-dark);
  border-radius: 6px;
  background: var(--tb-bg-page);
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.pick-col-title {
  height: 34px;
  line-height: 34px;
  padding: 0 10px;
  font-size: var(--text-12);
  color: var(--text-primary);
  border-bottom: 1px solid var(--border-dark);
}

.pick-col-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 6px 8px;
}

.pick-item {
  font-size: var(--text-12);
  color: var(--text-primary);
  padding: 4px 2px;
}

.pick-clickable {
  cursor: pointer;
  border-radius: 4px;
  padding: 6px 8px;
}

.pick-clickable.active {
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
}

:deep(.el-table) {
  background: var(--tb-bg-page);
}

:deep(.el-table th.el-table__cell) {
  background: var(--tb-bg-page);
}

:deep(.el-table tr) {
  background: var(--tb-bg-page);
}

@media (max-width: 1400px) {
  .param-select {
    flex-direction: column;
  }

  .pick-grid {
    grid-template-columns: 1fr;
    height: auto;
    min-height: 420px;
  }

  .group-column,
  .select-column,
  .selected-column {
    width: 100%;
    min-width: 0;
    border-right: none;
    border-bottom: 1px solid var(--border-dark);
  }

  .selected-column {
    border-bottom: none;
  }

  .field {
    width: 100%;
  }

  .label {
    width: auto;
  }

  .group-create {
    flex-wrap: wrap;
  }

  .save-name-input {
    width: 100%;
  }
}
</style>
