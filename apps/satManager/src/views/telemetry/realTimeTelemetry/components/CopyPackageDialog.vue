<template>
  <BaseDialog
    v-model:visible="visible"
    :showFullScreen="false"
    :showHeader="false"
    contentClass="copy-package-dialog"
    class="copy-package-dialog-wrapper"
    :dismissableMask="true"
    width="1344px"
  >
    <template #right-header>
      <div class="flex-1">
        <div class="w-[99%] text-(--text-primary)">
          <FormLabel label="复制包">
            <Input v-model="authName" placeholder="请输入复制参数包名称" />
          </FormLabel>
        </div>
      </div>
    </template>
    <div class="copy-package-content flex" ref="dialogContainer">
      <!-- 第一列：星座单选 -->
      <div class="constellation-column">
        <div class="column-header">星座</div>
        <div
          class="column-list"
          :style="{ height: containerHeight - 60 + 'px' }"
        >
          <div
            v-for="name in constellationList"
            :key="name"
            class="list-item"
            :class="{ active: selectedConstellation === name }"
            @click="selectConstellation(name)"
          >
            <span class="item-name">{{ name }}</span>
            <svg-icon
              v-if="selectedConstellation === name"
              icon-class="back2"
              size="16px"
            />
          </div>
        </div>
      </div>

      <!-- 第二列：卫星多选 -->
      <div class="satellite-column" ref="satelliteColumnRef">
        <div class="column-header flex items-center justify-between">
          <span>卫星</span>
          <span class="text-sm text-(--text-placeholder)">
            {{ currentSelectedCount }}/{{ currentSatelliteList.length }}
          </span>
        </div>
        <div
          class="table-container"
          :style="{ height: containerHeight - 60 + 'px' }"
        >
          <vxe-table
            ref="satelliteTableRef"
            :data="currentSatelliteList"
            border="none"
            :show-header="false"
            :row-config="{
              keyField: 'id',
              isHover: true,
              height: 40,
            }"
            :height="containerHeight - 60"
            :scroll-y="{ enabled: true, gt: 0 }"
            @checkbox-change="handleSatelliteCheckboxChange"
            @checkbox-all="handleSatelliteCheckboxAll"
            @cell-click="handleSatelliteRowClick"
          >
            <vxe-column type="checkbox" width="40" />
            <vxe-column field="cnName">
              <template #default="{ row }">
                <span>{{ row.cnName }}</span>
              </template>
            </vxe-column>
          </vxe-table>
        </div>
      </div>

      <!-- 第三列：已选树形结构 -->
      <div class="selected-column">
        <div class="column-header flex items-center justify-between">
          <span>已选卫星</span>
          <span class="selected-count text-(--text-placeholder)">
            {{ selectedCount }} 颗
          </span>
        </div>
        <div
          class="tree-container"
          :style="{ height: containerHeight - 100 + 'px' }"
        >
          <vxe-table
            ref="treeTableRef"
            :data="selectedTreeData"
            border="none"
            :show-header="false"
            :row-config="{
              keyField: 'id',
              isHover: true,
              height: 36,
            }"
            :height="containerHeight - 150"
            :tree-config="{
              transform: true,
              rowField: 'id',
              parentField: 'parentId',
              expandAll: true,
            }"
            :scroll-y="{ enabled: true, gt: 0 }"
            @checkbox-change="handleCheckboxChange"
            @checkbox-all="handleCheckboxAll"
            @cell-click="handleTreeRowClick"
          >
            <vxe-column type="checkbox" width="40" />
            <vxe-column field="label" tree-node>
              <template #default="{ row }">
                <span :class="{ 'font-bold': row.type === 'constellation' }">
                  {{ row.label }}
                </span>
              </template>
            </vxe-column>
          </vxe-table>
        </div>
        <div class="column-footer flex justify-end gap-2">
          <Button size="small" @click="clearAll">清空</Button>
          <Button size="small" @click="removeSelected">移除</Button>
        </div>
      </div>
    </div>
    <template #footer>
      <div class="flex justify-end gap-2">
        <Button @click="handleCancel">取消</Button>
        <Button type="primary" @click="handleConfirm" :loading="loading">
          确认
        </Button>
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { computed, nextTick, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { BaseDialog, Button, FormLabel, Input } from '@monorepo/ui'

import SatelliteModel from '@/api/sat-basic/SatelliteModel'
import { useAppStore } from '@/store'

interface Props {
  modelValue: boolean
  packageItem: any
}

const props = defineProps<Props>()

const authName = ref('')
watch(
  [() => props.packageItem],
  () => {
    authName.value = props.packageItem?.l
  },
  {
    immediate: true,
    deep: true,
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'confirm', selectedSatellites: string[]): void
}>()

const appStore = useAppStore()
const loading = ref(false)
// 弹窗可见性
const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

// 容器高度
const dialogContainer = ref<HTMLElement>()
const { height: containerHeight } = useElementSize(dialogContainer)

// 星座列表
const constellationList = computed(() => {
  return Object.keys(appStore.satelliteGroup || {})
})

// 当前选中星座
const selectedConstellation = ref('')

// 当前星座下的卫星列表（带选中状态）
const currentSatelliteList = ref<any[]>([])

// 已选卫星ID集合
const selectedSatelliteIds = ref<Set<string>>(new Set())

// vxeTable 引用
const satelliteTableRef = ref()
const treeTableRef = ref()

// 勾选的树节点ID
const checkedNodeIds = ref<string[]>([])

// 当前星座已选卫星数量
const currentSelectedCount = computed(() => {
  return currentSatelliteList.value.filter((sat: any) =>
    selectedSatelliteIds.value.has(sat.id)
  ).length
})

// 选择星座
const selectConstellation = (name: string) => {
  selectedConstellation.value = name
  const satellites = appStore.satelliteGroup[name] || []
  currentSatelliteList.value = satellites.map((sat: any) => ({
    ...sat,
  }))
}

// 卫星表格勾选变化
const handleSatelliteCheckboxChange = ({ checked, row }: any) => {
  if (checked) {
    selectedSatelliteIds.value.add(row.id)
  } else {
    selectedSatelliteIds.value.delete(row.id)
  }
}

// 卫星表格行点击 - 点击行切换勾选状态
const handleSatelliteRowClick = ({ row, column }: any) => {
  // 如果点击的是 checkbox 列，不处理（由 checkbox 事件处理）
  if (column.type === 'checkbox') return

  const isSelected = selectedSatelliteIds.value.has(row.id)
  if (isSelected) {
    selectedSatelliteIds.value.delete(row.id)
  } else {
    selectedSatelliteIds.value.add(row.id)
  }
}

// 卫星表格全选/取消全选
const handleSatelliteCheckboxAll = ({ checked }: any) => {
  currentSatelliteList.value.forEach((sat: any) => {
    if (checked) {
      selectedSatelliteIds.value.add(sat.id)
    } else {
      selectedSatelliteIds.value.delete(sat.id)
    }
  })
}

// 已选卫星数量
const selectedCount = computed(() => selectedSatelliteIds.value.size)

// 构建树形数据
interface TreeNode {
  id: string
  parentId: string
  label: string
  type: 'constellation' | 'satellite'
}

// 根据卫星ID查找卫星信息
const findSatelliteById = (satId: string) => {
  for (const constName of Object.keys(appStore.satelliteGroup || {})) {
    const satellites = appStore.satelliteGroup[constName] || []
    const found = satellites.find((sat: any) => sat.id === satId)
    if (found) {
      return { ...found, constellation: constName }
    }
  }
  return null
}

// 树形数据
const selectedTreeData = computed<TreeNode[]>(() => {
  const result: TreeNode[] = []
  const constellationMap = new Map<string, string[]>()

  // 按星座分组
  selectedSatelliteIds.value.forEach((id) => {
    const sat = findSatelliteById(id)
    if (sat) {
      const constName = sat.constellation
      if (!constellationMap.has(constName)) {
        constellationMap.set(constName, [])
      }
      constellationMap.get(constName)!.push(id)
    }
  })

  // 构建树节点
  constellationMap.forEach((satIds, constName) => {
    // 星座节点
    result.push({
      id: `const_${constName}`,
      parentId: '',
      label: constName,
      type: 'constellation',
    })
    // 卫星节点
    satIds.forEach((satId) => {
      const sat = findSatelliteById(satId)
      if (sat) {
        result.push({
          id: satId,
          parentId: `const_${constName}`,
          label: sat.cnName,
          type: 'satellite',
        })
      }
    })
  })

  return result
})

// 树节点勾选变化
const handleCheckboxChange = ({ checked, row }: any) => {
  if (checked) {
    if (!checkedNodeIds.value.includes(row.id)) {
      checkedNodeIds.value.push(row.id)
    }
  } else {
    checkedNodeIds.value = checkedNodeIds.value.filter((id) => id !== row.id)
  }
}

// 全选/取消全选树节点
const handleCheckboxAll = ({ checked }: any) => {
  if (checked) {
    checkedNodeIds.value = selectedTreeData.value.map((node) => node.id)
  } else {
    checkedNodeIds.value = []
  }
}

// 树形表格行点击 - 点击行切换勾选状态
const handleTreeRowClick = ({ row, column }: any) => {
  // 如果点击的是 checkbox 列，不处理（由 checkbox 事件处理）
  if (column.type === 'checkbox') return

  const isChecked = checkedNodeIds.value.includes(row.id)
  if (isChecked) {
    checkedNodeIds.value = checkedNodeIds.value.filter((id) => id !== row.id)
  } else {
    checkedNodeIds.value.push(row.id)
  }
}

// 移除选中的节点
const removeSelected = () => {
  checkedNodeIds.value.forEach((id) => {
    // 如果是星座节点，移除该星座下所有卫星
    if (id.startsWith('const_')) {
      const constName = id.replace('const_', '')
      // 找到该星座下所有卫星并移除
      selectedTreeData.value.forEach((node) => {
        if (node.parentId === id) {
          selectedSatelliteIds.value.delete(node.id)
        }
      })
    } else {
      // 是卫星节点，直接移除
      selectedSatelliteIds.value.delete(id)
    }
  })
  checkedNodeIds.value = []
}

// 清空所有
const clearAll = () => {
  selectedSatelliteIds.value.clear()
  checkedNodeIds.value = []
}

// 取消
const handleCancel = () => {
  visible.value = false
}

// 确认
const handleConfirm = async () => {
  if (!authName.value) {
    ElMessage.warning('请输入复制包名称')
    return
  }
  loading.value = true
  const selectedIds = Array.from(selectedSatelliteIds.value)
  const res = await SatelliteModel.copyParamAuth(
    props.packageItem.v,
    authName.value,
    selectedIds
  )
  if (res.status) {
    visible.value = false
  }
  loading.value = false
}

// 监听弹窗打开，初始化
watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      // 重置状态
      selectedSatelliteIds.value.clear()
      checkedNodeIds.value = []
      selectedConstellation.value = ''
      currentSatelliteList.value = []

      // 默认选中第一个星座
      if (constellationList.value.length > 0) {
        selectConstellation(
          appStore.constellation || constellationList.value[0]
        )
      }
    }
  }
)

// 同步卫星表格选中状态
watch(
  [() => selectedSatelliteIds.value.size, () => currentSatelliteList.value],
  () => {
    nextTick(() => {
      if (satelliteTableRef.value) {
        currentSatelliteList.value.forEach((row: any) => {
          const isChecked = selectedSatelliteIds.value.has(row.id)
          satelliteTableRef.value.setCheckboxRow(row, isChecked)
        })
      }
    })
  },
  { deep: true }
)

// 树形数据变化时展开所有节点
watch(
  () => selectedTreeData.value.length,
  () => {
    nextTick(() => {
      if (treeTableRef.value && selectedTreeData.value.length > 0) {
        treeTableRef.value.setAllTreeExpand(true)
      }
    })
  }
)
</script>

<style scoped lang="scss">
:deep(.copy-package-dialog-wrapper) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-header {
    background: var(--fill-dark) !important;
  }
  .right-footer {
    display: none !important;
  }

  .left-container {
    display: none !important;
  }
}

.copy-package-content {
  height: 100%;
  background: var(--fill-dark);
  border-radius: 8px;
  overflow: hidden;
}

.constellation-column,
.satellite-column,
.selected-column {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.constellation-column {
  min-width: 200px;
  flex: 1;
  border-right: 1px solid var(--border-dark);
}

.satellite-column {
  width: 740px;
  border-right: 1px solid var(--border-dark);
}

.selected-column {
  width: 320px;
  height: calc(100% - 50px);
}

.column-header {
  height: 40px;
  padding: 0 12px;
  line-height: 40px;
  font-weight: 500;
  border-bottom: 1px solid var(--border-dark);
}

.column-list {
  overflow-y: auto;

  .list-item {
    height: 36px;
    padding: 0 12px;
    line-height: 36px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: background-color 0.2s;

    &:hover {
      background: var(--fill-darker);
    }

    &.active {
      color: var(--primary-color);
      background: var(--fill-darker);
    }

    .item-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .satellite-item {
    cursor: default;
  }
}

.tree-container,
.table-container {
  overflow: auto;
  flex: 1;
}

.column-footer {
  height: 40px;
  padding: 0 12px;
}

.selected-count {
  font-size: 12px;
}

:deep(.vxe-table) {
  .vxe-body--row {
    background: transparent;
  }

  .vxe-checkbox--icon {
    color: var(--text-placeholder);
  }

  .vxe-checkbox--icon.is--checked {
    color: var(--primary-color);
  }
}
</style>
