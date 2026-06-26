<template>
  <div
    :class="['flex h-full w-full flex-col p-4', rootClass]"
    ref="containerRef"
    :id="uniqueId"
  >
    <div
      class="flex h-[48px] w-full flex-nowrap items-center overflow-x-scroll rounded-tl-[8px] rounded-tr-[8px] border-b border-(--border-dark) bg-(--bg-page) px-[10px] pt-[10px] pb-[8px]"
    >
      <Checkbox
        v-model="checkAll"
        label="全选"
        :indeterminate="isIndeterminate"
        size="large"
        v-if="selectedSatelliteList.length"
        @change="changeAll"
      />

      <CheckboxGroup
        v-model="checkedSatellite"
        class="checkbox-group-wrapper flex w-full flex-nowrap overflow-x-scroll px-[20px]"
        @change="handleCheckedCitiesChange"
      >
        <Checkbox
          v-for="value in selectedSatelliteList"
          :key="value.id"
          :label="value.cnName"
          :value="value.id"
        >
          {{ value.cnName }}
        </Checkbox>
      </CheckboxGroup>
    </div>

    <div class="h-full w-full select-none">
      <el-auto-resizer>
        <template #default="{ height, width }">
          <el-table-v2
            ref="TableRef"
            :cell-props="cellProps"
            :columns="columns"
            :data="tableData"
            row-key="_uniqueKey"
            :width="width"
            :height="height - 5"
            :row-height="40"
            fixed
            :row-class="rowClass"
            @scroll="scrollChange"
          />
        </template>
      </el-auto-resizer>
    </div>
  </div>
</template>

<script setup lang="tsx">
import { ParamGroupRes } from '@common/api/sat-basic/types/ParamTypes'

import { computed, ref, watch } from 'vue'

import { Checkbox, CheckboxGroup } from '@monorepo/ui'
import { getUUID } from '@monorepo/utils'

import { useAppStore } from '@/store'
import { multipleRealTimeTelemetryStore } from '@/store/modules/multipleRealTimeTelemetry'

import { useTableSocket } from '../hooks/table'
import { useColumnResize } from '../hooks/useColumnResize'
import { useHoverHighlight } from '../hooks/useHoverHighlight'
import { useParamFlash } from '../hooks/useParamFlash'
import { useSatelliteSelection } from '../hooks/useSatelliteSelection'
import { useTableColumns } from '../hooks/useTableColumns'
import { useTableData } from '../hooks/useTableData'
import { useTableScroll } from '../hooks/useTableScroll'

const appStore = useAppStore()

const props = defineProps<{
  win: any
}>()

const AITStore = multipleRealTimeTelemetryStore()

const containerRef = ref<HTMLElement>()

const TableRef = ref<any>(null)

const customParamMap = computed(() => {
  return (
    AITStore.selectedPackages.find((e) => e.pkgCode === props.win.value)
      ?.customParamMap || {}
  )
})

const isCustomParam = computed(() => {
  return Object.keys(customParamMap.value).length > 0
})

// 使用表格 Socket Hook
const { checkedSatellite, checkedSatelliteList } = useTableSocket()

// 使用列宽调整 Hook
const { columnWidths, createResizableHeader, initSatelliteColumnWidth } =
  useColumnResize()

// 初始化卫星列的宽度
watch(
  [() => checkedSatelliteList.value],
  () => {
    checkedSatelliteList.value.forEach((item) => {
      initSatelliteColumnWidth(item.id)
    })
  },
  { immediate: true }
)

// 使用悬停高亮 Hook
const { rootClass, uniqueId, cellProps } = useHoverHighlight()

// 使用卫星选择 Hook
const {
  packId,
  satelliteToPackId,
  selectedSatelliteList,
  currentPack,
  checkAll,
  isIndeterminate,
  changeAll,
  handleCheckedCitiesChange,
} = useSatelliteSelection({
  win: props.win,
  checkedSatellite,
  customParamMap: customParamMap,
})

// 计算表格数据
const tableData = computed(() => {
  const paramList =
    AITStore.selectedPackages.find(
      (e: ParamGroupRes) => e.pkgCode === props.win.value
    )?.paramList || []

  return paramList.map((item) => ({
    ...item,
    _uniqueKey: getUUID(),
  }))
})

// 使用参数闪烁 Hook
const { flashIndex } = useParamFlash(TableRef, tableData, () => props.win.value)
const rowClass = ({ rowIndex }: any) => {
  if (rowIndex == flashIndex.value) {
    return 'flash-param-row'
  }
  return ''
}

// 使用表格数据 Hook
const { MSGMap } = useTableData({
  win: props.win,
  packId,
  tableData,
})

// 使用表格列配置 Hook
const { columns } = useTableColumns({
  columnWidths,
  createResizableHeader,
  checkedSatelliteList,
  satelliteToPackId,
  MSGMap,
  dataMap: ref({}), // 这个页面中 dataMap 嵌套在 MSGMap 中，传个空的即可
  isCustomParam: isCustomParam.value,
})

// 使用表格滚动 Hook
const { scrollChange } = useTableScroll(TableRef)
</script>

<style scoped lang="scss">
:deep(.vxe-table--header-wrapper) {
  background: none !important;
}

:deep(.el-table-v2__left) {
  background-color: var(--tb-bg-page) !important;
  z-index: 20;
}

:deep(.el-table-v2__table),
:deep(.el-table-v2__header-cell) {
  background-color: var(--tb-bg-page) !important;
}

:deep(.el-table-v2__table) {
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
}

.checkbox-group-wrapper {
  overflow-y: hidden;
  overflow-x: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--fill-darker) var(--fill-light);

  &::-webkit-scrollbar {
    width: 8px !important;
    height: 8px !important;
  }

  &::-webkit-scrollbar-track {
    background: var(--fill-light) !important;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: linear-gradient(
      135deg,
      var(--fill-darker) 0%,
      var(--border-dark) 100%
    ) !important;
    border-radius: 4px;
    transition: background 0.3s ease;

    &:hover {
      background: linear-gradient(
        135deg,
        var(--text-regular) 0%,
        var(--fill-darker) 100%
      ) !important;
    }
  }
}

:deep(.el-checkbox__label) {
  display: block;
  line-height: 40px;
  // 单行文本
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-regular);
}

:deep(.is-hovered) {
  background: var(--primary-color-9) !important;
}

:deep(.param-name-column) {
  display: block;
  // 单行文本
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-regular);
  line-height: 40px;

  // 超出鼠标悬浮显示浏览器原生tooltip
  // 配合cellRenderer中返回的带title属性的元素，浏览器会自动显示原生tooltip
  cursor: default;
}

.text-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
}

:deep(.el-table-v2__row) {
  position: relative;
  transition: none !important;

  border: none !important;

  &::after {
    content: ' ';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 1px;
    background: var(--border-dark);
    // 去除鼠标事件
    pointer-events: none;
  }
}

// 卫星表头样式
:deep(.satellite-header-wrapper) {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 4px 0;

  .satellite-name {
    font-size: 14px;
    font-weight: 500;
    color: var(--text-regular);
    line-height: 1.2;
  }

  .satellite-value {
    font-size: 12px;
    color: var(--text-regular);
    line-height: 1.2;
    &.flashing {
      color: var(--text-primary) !important;
    }
  }

  .satellite-time {
    font-size: 12px;
    color: var(--success-color);
    line-height: 1.2;

    &.flashing {
      color: var(--text-primary) !important;
    }
  }
}

// 列宽调整相关样式
:deep(.resizable-header-wrapper) {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

:deep(.column-resize-handle) {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 8px;
  cursor: col-resize;
  z-index: 10;
  background: transparent;
  transition: background 0.2s;

  &:hover {
    background: var(--el-color-primary);
    opacity: 0.3;
  }

  &::before {
    content: '';
    position: absolute;
    right: 3px;
    top: 50%;
    transform: translateY(-50%);
    width: 2px;
    height: 20px;
    background: var(--el-color-primary);
    opacity: 0.1;
    transition: background 0.2s;
  }

  &:hover::before {
    background: var(--primary-color-9);
  }
}

:deep([data-col='0']) {
  user-select: none;
  pointer-events: none;
}

:deep(.el-table-v2__row) {
  transition: none !important;

  &:hover {
    span {
      color: var(--text-primary) !important;
    }
  }
}

// 高性能悬停样式 - 使用单个 CSS 规则 + JavaScript 动态类名
// 不再需要循环生成大量 CSS 规则，极大提升性能
:deep(.cell-hover) {
  background: var(--primary-color-9) !important;

  span,
  div {
    color: var(--text-primary) !important;

    &.satellite-time {
      color: var(--success-color) !important;
    }
  }
}

// 参数闪烁动画
:deep(.flash-param-row),
:deep(tr.flash-param-row),
:deep(.el-virtual-table__row.flash-param-row) {
  animation: flashParamAnimation 2s infinite alternate !important;
}

@keyframes flashParamAnimation {
  0% {
    background-color: #a9dfd817;
  }

  50% {
    background-color: #a9dfd893;
  }

  100% {
    background-color: #a9dfd817;
  }
}
</style>
