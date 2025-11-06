<template>
  <!-- 注册 VxeTooltip 组件供 VxeTable 使用 -->
  <VxeTooltip v-if="false" />

  <div class="flex h-full flex-col p-4" ref="containerRef">
    <div
      class="flex h-[48px] flex-nowrap overflow-x-scroll rounded-tl-[8px] rounded-tr-[8px] border-b border-(--border-dark) bg-(--bg-page) pt-[10px]"
    >
      <CheckboxGroup
        v-model="checkedSatellite"
        class="checkbox-group-wrapper flex flex-nowrap overflow-x-scroll px-[20px]"
      >
        <Checkbox
          v-for="value in appStore.satelliteMultiSelectList"
          :key="value.id"
          :label="value.cnName"
          :value="value.id"
        >
          {{ value.cnName }}
        </Checkbox>
      </CheckboxGroup>
    </div>

    <div>
      <el-table-v2
        :columns="columns"
        :data="tableData"
        :estimated-row-height="40"
        :width="width"
        :height="_height - 60"
        fixed
      />
    </div>

    <WebSocket
      ref="webSocket"
      :pageName="'[Test 测试窗口]'"
      url="socket/sat-info"
      @reconnect="reconnectSocket"
      @on-w-s-message="onWSMessage"
      @on-ws-open="reconnectSocket"
    />
  </div>
</template>

<script setup lang="tsx">
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import { VxeTooltip } from 'vxe-pc-ui'
import 'vxe-pc-ui/lib/style.css'
import { VxeColumn, VxeTable } from 'vxe-table'
import 'vxe-table/lib/style.css'

import { computed, h, onMounted, onUnmounted, ref, watch } from 'vue'

import { ElTooltip } from 'element-plus'

import { WebSocket } from '@monorepo/ui'
import { Checkbox, CheckboxGroup } from '@monorepo/ui'

import { useAppStore } from '@/store'
import { useAitRealTimeTelemetryStore } from '@/store/modules/aitRealTimeTelemetry'

import { useTableSocket } from '../hooks/table'

const appStore = useAppStore()

const props = defineProps<{
  win: any
}>()

const containerRef = ref<HTMLElement>()
const { height, width } = useElementSize(containerRef)

const _height = ref(0)

const {
  reconnectSocket,
  onWSMessage,
  webSocket,
  checkedSatellite,
  checkedSatelliteList,
} = useTableSocket()

const columns = computed(() => {
  const columns = []

  columns.push({
    key: 'column-n-1',
    width: 80,
    title: '序号',
    class: 'param-name-column',
    cellRenderer: ({ rowIndex }: { rowIndex: number }) => `${rowIndex + 1}`,
    align: 'center',
  })

  columns.push({
    key: 'code',
    width: 80,
    title: '参数代号',
    class: 'param-name-column',
    dataKey: 'code',
    cellRenderer: ({ rowData }: { rowData: any }) =>
      rowData.l?.split('_')[0] || '-',
    align: 'center',
  })

  columns.push({
    key: 'name',
    width: 150,
    title: '参数名',
    dataKey: 'name',
    class: 'param-name-column',
    align: 'center',
    cellRenderer: ({ rowData }: { rowData: any }) => {
      const text = rowData.l?.split('_')[1] || '-'

      if (text.length < 14) {
        return text
      }

      return h(
        ElTooltip,
        {
          content: text,
          placement: 'top',
          effect: 'dark',
        },
        {
          default: () => h('div', { class: 'param-name-column' }, text),
        }
      )
    },
  })

  checkedSatelliteList.value.forEach((item) => {
    columns.push({
      key: `satelliteId_${item.id}`,
      width: 150,
      title: item.cnName,
      dataKey: `satelliteId_${item.id}`,
      class: 'param-name-column',
      align: 'center',
      cellRenderer: ({ rowData }: { rowData: any }) =>
        rowData[`satelliteId_${item.id}`] || '-',
    })
  })

  return columns
})

watch(
  () => height.value,
  debounce(() => {
    _height.value = height.value
  }, 20)
)

const tableData = computed(() => {
  return (
    appStore.satelliteParamList.find((e: any) => e.v === props.win.value)?.c ||
    []
  )
})
</script>

<style scoped lang="scss">
// :deep(.vxe-table) {
//   background: var(--bg-page) !important;

//   .vxe-table--body-wrapper {
//     border-bottom-left-radius: 8px;
//     border-bottom-right-radius: 8px;
//   }

//   .vxe-body--column,
//   .vxe-header--gutter,
//   .vxe-header--column,
//   .vxe-table--body-wrapper {
//     background: var(--bg-page) !important;
//   }
// }

:deep(.vxe-table--header-wrapper) {
  background: none !important;
}

:deep(.el-table-v2__table),
:deep(.el-table-v2__header-cell) {
  background-color: var(--bg-page) !important;
}

:deep(.el-table-v2__table) {
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
}

:deep(.vxe-table--body-wrapper) {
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

.checkbox-group-wrapper {
  overflow-y: hidden;
  overflow-x: scroll;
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

:deep(.param-name-column) {
  // 单行文本
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-primary);
}

.text-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
}
</style>
