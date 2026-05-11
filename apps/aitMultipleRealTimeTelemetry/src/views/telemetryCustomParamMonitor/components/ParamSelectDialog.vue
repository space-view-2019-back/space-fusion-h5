<template>
  <BaseDialog
    v-model:visible="visible"
    :showFullScreen="false"
    :isFullScreen="true"
    :showHeader="false"
    contentClass="upload-dialog"
    :dismissableMask="true"
    width="80%"
    class="param-select-dialog"
  >
    <div class="param-select" ref="dialogContainer">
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
            <vxe-column field="name" title="分组名称" min-width="120">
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
              ref="satelliteTreeTableRef"
              :data="satelliteTreeRows"
              border="none"
              :show-header="false"
              :height="satelliteTreeHeight + 40"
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
          <el-button type="primary" :disabled="!canSaveGroup" @click="saveGroup">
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

    <template #footer>
      <div class="flex justify-end">
        <el-button @click="emit('update:modelValue', false)">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确定</el-button>
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import { computed, toRef } from 'vue'

import { ElMessage } from 'element-plus'

import { BaseDialog } from '@monorepo/ui'

import { telemetryCustomParamMonitorStore } from '@/store/modules/telemetryCustomParamMonitor'

import type { DisplayRow } from '../hooks/types'
import { useParamSelectDialog } from '../hooks/useParamSelectDialog'
import SourcePackagePanel from './SourcePackagePanel.vue'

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
  satelliteTreeHeight,
  satelliteSearchText,
  paramSearchText,
  groupSearchText,
  groupName,
  canSaveGroup,
  saveGroupButtonLabel,
  restorePackageValues,
  groupImportInputRef,
  selectedGroupIds,
  groupListTableRef,
  filteredSavedGroups,
  savedGroups,
  satelliteTreeRows,
  satelliteTreeTableRef,
  selectedSatelliteLeafIds,
  selectedParamKeys,
  filteredParamRows,
  paramTableRef,
  selectedTreeTableRef,
  selectedTreeRows,
  handleSatelliteCheckboxChange,
  handleSatelliteCheckboxAll,
  handleSatelliteRowClick,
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
  handlePackagesRestored,
  handlePackageRestoreMiss,
  handlePackagesCleared,
  handleParamCheckboxChange,
  handleParamCheckboxAll,
  handleParamRowClick,
  handleSelectedTreeCheckboxChange,
  handleSelectedTreeCheckboxAll,
  handleSelectedTreeRowClick,
  removeSelectedParams,
  resetAllSelections,
  getConfirmedSavedGroup,
  getConfirmApplyPayload,
} = useParamSelectDialog({ modelValueRef: toRef(props, 'modelValue') })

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
