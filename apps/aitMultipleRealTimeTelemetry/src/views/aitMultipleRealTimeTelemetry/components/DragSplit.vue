<template>
  <div
    class="relative h-full w-full overflow-hidden"
    :style="{ height: `${containerSize.height}px` }"
  >
    <div
      class="flex min-h-[50px] w-full justify-between rounded-[8px] border border-(--border-dark) bg-(--fill-dark) px-[12px] py-[10px] select-none"
    >
      <FormLabel
        label="卫星"
        pickerLabelTextClass=" w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[10px]"
        style="width: calc(100% - 200px) !important"
      >
        <div ref="cascaderContainerRef" class="w-full">
          <Cascader
            v-model="AITStore.satelliteIds"
            :options="authedSatellite"
            :props="{ multiple: true, expandTrigger: 'hover' }"
            clearable
            filterable
            collapse-tags
            :show-all-levels="false"
            :max-collapse-tags="maxTags"
            style="width: 100% !important"
            tag-type="primary"
            placeholder="请选择卫星"
            @change="setSatelliteMultiSelectList"
          />
        </div>
      </FormLabel>
      <div class="w-200px">
        <FormLabel
          label="遥测类型"
          pickerLabelTextClass=" w-[70px] !bg-(--text-white) !text-(--text-secondary)"
          pickerLabelClass="mr-[10px]"
          style="width: 100% !important"
        >
          <div
            class="flex w-[100px] items-center justify-center rounded-br-[4px] border border-(--form-border)"
          >
            <Switch
              v-model="telemetryType"
              inline-prompt
              active-text="实时"
              inactive-text="延时"
            />
          </div>
        </FormLabel>
      </div>

      <div class="w-200px">
        <FormLabel
          label="显示类型"
          pickerLabelTextClass=" w-[70px] !bg-(--text-white) !text-(--text-secondary)"
          pickerLabelClass="mr-[10px]"
          style="width: 100% !important"
        >
          <div
            class="flex w-[100px] items-center justify-center rounded-br-[4px]"
          >
            <Select v-model="AITStore.showType" @change="handleShowTypeChange">
              <SelectOption value="paramValue" label="工程值" />
              <SelectOption value="rawValue" label="源码值" />
              <SelectOption
                value="paramValueAndRawValue"
                label="工程值 + 源码值"
              />
            </Select>
          </div>
        </FormLabel>
      </div>
    </div>

    <div
      class="mt-[10px]"
      :style="{
        height: `${containerSize.height - 66}px`,
      }"
    >
      <el-splitter layout="vertical">
        <el-splitter-panel>
          <VueDragSplit
            ref="VueDragSplitRef"
            :generateWindowConfig="generateWindowConfig"
            v-model:windowListSync="windowList"
            v-model:activeTabKeySync="activeTabKey"
            @close-window="onCloseWindow"
            @resize="onResize"
            @drag-end="onDragend"
            style="height: 100%"
          >
            <template #Tab="win">
              <div class="text-regular text-12px">{{ win.label }}</div>
            </template>
            <template #TabView="win">
              <WindowContent
                :win="win"
                :key="`${win.key}_${refreshCounter}`"
                :showType="showType"
              />
            </template>

            <template #placeHolder>
              <div class="placeholder_cus">
                <div>点击遥测包新增窗口</div>
              </div>
            </template>
          </VueDragSplit>
        </el-splitter-panel>
        <el-splitter-panel :min="0" size="200px" collapsible>
          <Surveillance ref="surveillanceRef" />
        </el-splitter-panel>
      </el-splitter>
    </div>

    <WebSocket
      v-if="isPageActive"
      ref="webSocket"
      pageName="AIT多星实时遥测"
      :url="`${websocketUrl}/socket/ait-info`"
      :sleep="10000"
      @reconnect="reconnectSocket"
      @on-w-s-message="onWSMessage"
      @on-ws-open="reconnectSocket"
    />
  </div>
</template>

<script setup lang="ts">
// 引入组件
import { querySatelliteGroup } from '@ait/api/index'
import { ParamGroupRes } from '@common/api/sat-basic/types/ParamTypes'
import Bus from '@satManager/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import { VueDragSplit } from 'vue-drag-split'
// 引入样式文件
import 'vue-drag-split/dist/style.css'

import { computed, nextTick, onMounted, ref, watch } from 'vue'

import {
  Cascader,
  FormLabel,
  Select,
  SelectOption,
  Switch,
  WebSocket,
} from '@monorepo/ui'
import { isIPAddress } from '@monorepo/utils'

import { usePaneActive } from '@/hooks/usePageActive'
import { usePaneContainerSize } from '@/hooks/usePaneContainerSize'
import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

import { useTableWebSocket } from '../hooks/table'
import Surveillance from './Surveillance.vue'
import WindowContent from './WindowContent.vue'

// 商密网环境使用VITE_APP_WEBSOCKET_SM_URL
const websocketUrl =
  import.meta.env.PROD && isIPAddress()
    ? import.meta.env.VITE_APP_WEBSOCKET_SM_URL
    : import.meta.env.VITE_APP_WEBSOCKET_URL

// 接收父组件传递的选中参数列表
const props = defineProps<{
  selectedParams: string[]
}>()

const { containerSize } = usePaneContainerSize()
const size = ref(containerSize.value.width - 500 - 100)

watch(
  () => containerSize.value.width,
  (width) => {
    size.value = width - 500 - 100
  }
)

const AITStore = aitMultipleRealTimeTelemetryStore()
const { isPageActive } = usePaneActive()

const activeTabKey = ref('')
const windowList = ref<any[]>([])
const VueDragSplitRef = ref<any>(null)
const surveillanceRef = ref<any>(null)

const showType = ref('paramValue')

const cascaderContainerRef = ref(null)
const { width: cascaderWidth } = useElementSize(cascaderContainerRef)

// 创建 Canvas 上下文用于测量文本宽度
let canvasContext: CanvasRenderingContext2D | null = null
const measureTextWidth = (
  text: string,
  font = '12px "Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "微软雅黑", Arial, sans-serif'
) => {
  if (!canvasContext) {
    const canvas = document.createElement('canvas')
    canvasContext = canvas.getContext('2d')
  }
  if (canvasContext) {
    canvasContext.font = font
    return canvasContext.measureText(text).width
  }
  return 0
}

const maxTags = computed(() => {
  const width = cascaderWidth.value
  if (!width) return 1

  const ids = AITStore.satelliteIds || []
  const total = ids.length
  if (total === 0) return 1

  const map = AITStore.satelliteIdMap

  // 常量定义 (px)
  const CONTAINER_PADDING = 280 // 输入框左右内边距 + 箭头图标 + 清除图标
  const TAG_PADDING = 30 // Tag 内边距 + 关闭图标
  const TAG_GAP = 6 // Tag 之间的间距
  const REST_TAG_WIDTH = 45 // "+ N" Tag 的预估宽度

  const available = width - CONTAINER_PADDING
  let currentWidth = 0
  let count = 1

  for (let i = 0; i < total; i++) {
    const path = ids[i]
    // 兼容 id 为数组或字符串的情况
    const id = Array.isArray(path) ? path[path.length - 1] : path
    const item = map?.[id]
    // 获取 label，优先使用 map 中的数据，否则尝试直接展示 id (仅作为兜底)
    const label =
      item?.label || item?.name || (typeof id === 'string' ? id : 'Item')

    console.log(label, 'label')

    const textWidth = measureTextWidth(label)

    console.log(textWidth, 'textWidth')

    const tagWidth = textWidth + TAG_PADDING

    if (i === total - 1) {
      // 如果是最后一个 Tag，不需要预留 "+ N" 的空间

      if (currentWidth + tagWidth <= available) {
        count++
      }
    } else {
      // 如果不是最后一个，需要判断放下当前 Tag 后，是否还有空间放 "+ N"
      // 计算方式：当前累加宽度 + 当前Tag宽度 + 间距 + "+ N"宽度
      const widthNeeded = currentWidth + tagWidth + TAG_GAP + REST_TAG_WIDTH

      if (widthNeeded <= available) {
        currentWidth += tagWidth + TAG_GAP
        count++
      } else {
        // 放不下了，停止计算
        break
      }
    }
  }

  // 当小于最大宽度时（即无法全部展示时），最大展示个数 + 1
  if (count < total && count < 5) {
    count++
  }

  console.log(count, 'count')
  console.log(Math.max(1, count), 'Math.max(1, count)')

  // 至少显示 1 个
  return Math.max(1, count)
})

const handleShowTypeChange = (
  value: 'paramValue' | 'rawValue' | 'paramValueAndRawValue' | any
) => {
  AITStore.setShowType(value)
}

const { onWSMessage, reconnectSocket, webSocket, telemetryType } =
  useTableWebSocket()

// 已存在的窗口 key 集合，用于跟踪当前打开的窗口
const existingWindowKeys = ref<Set<string>>(new Set())

const refreshCounter = ref(0)
// 手动触发所有窗口更新
const refreshAllWindows = () => {
  refreshCounter.value++
  AITStore.setRefreshCounter(refreshCounter.value)
}

// 监听选中参数的变化，更新 windowList
const handleChangePackageList = async (params: ParamGroupRes[]) => {
  console.log(params, 'params --------------')

  if (!VueDragSplitRef.value) {
    return
  }

  // 获取当前选中参数的 key 集合
  const selectedKeys = new Set(params.map((node) => node.pkgCode))

  // 同步 existingWindowKeys 与实际的 windowList，避免状态不一致
  existingWindowKeys.value = new Set(
    windowList.value.map((win) => win.key || win.value)
  )

  // 找出需要关闭的窗口（之前存在但现在不在选中列表中的）
  const keysToClose = Array.from(existingWindowKeys.value).filter(
    (key) => !selectedKeys.has(key)
  )

  // 找出需要新建的窗口（现在选中但之前不存在的）
  // 双重检查：既要检查 existingWindowKeys，也要检查实际的 windowList
  const nodesToAdd = params.filter((node) => {
    const pkgCode = node.pkgCode
    // 检查是否在跟踪集合中
    if (existingWindowKeys.value.has(pkgCode)) {
      return false
    }
    // 检查是否在实际窗口列表中
    const existsInList = windowList.value.some(
      (win) => win.key === pkgCode || win.value === pkgCode
    )
    return !existsInList
  })

  // 先关闭不再选中的窗口
  if (keysToClose.length > 0) {
    // 检查组件是否有关闭窗口的方法
    if (
      VueDragSplitRef.value &&
      typeof VueDragSplitRef.value.closeWindow === 'function'
    ) {
      // 如果组件提供了关闭方法，使用它
      for (const key of keysToClose) {
        const win = windowList.value.find(
          (w) => w.key === key || w.label === key
        )
        if (win) {
          VueDragSplitRef.value.closeWindow(win)
          existingWindowKeys.value.delete(key)
        }
      }
      // 增加等待时间，确保 DOM 完全更新
      await nextTick()
      await new Promise((resolve) => setTimeout(resolve, 50))
    } else {
      // 过滤掉需要关闭的窗口，filter 返回新数组自动触发响应式更新
      windowList.value = windowList.value.filter((win) => {
        const shouldKeep = !keysToClose.some((key) => {
          // 匹配 key 或 label
          return win.key === key || win.label === key
        })
        return shouldKeep
      })

      // 从已存在的窗口集合中移除
      keysToClose.forEach((key) => {
        existingWindowKeys.value.delete(key)
      })

      // 等待 DOM 更新
      await nextTick()
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
  }

  // 为新选中的参数创建窗口（在关闭窗口之后）
  console.log(
    '准备添加的窗口:',
    nodesToAdd.map((n) => n.pkgCode)
  )

  for (const node of nodesToAdd) {
    const pkgCode = node.pkgCode

    // 最后一次检查：确保窗口不存在
    const alreadyExists = windowList.value.some(
      (win) => win.key === pkgCode || win.value === pkgCode
    )

    if (alreadyExists) {
      console.warn(`窗口 ${pkgCode} 已存在，跳过创建`)
      existingWindowKeys.value.add(pkgCode)
      continue
    }

    // 使用 newWindow 方法创建窗口，传递完整的窗口配置
    const windowConfig = {
      key: pkgCode || Date.now().toString(),
      label: pkgCode || '未命名参数',
      value: pkgCode || '',
      count: 1,
    }

    console.log('创建新窗口:', windowConfig)

    // 添加安全检查，确保组件状态正常
    try {
      if (
        VueDragSplitRef.value &&
        typeof VueDragSplitRef.value.newWindow === 'function'
      ) {
        VueDragSplitRef.value.newWindow(windowConfig)
        existingWindowKeys.value.add(pkgCode)
        // 每次创建窗口后等待一下，确保组件有时间处理
        await nextTick()
      }
    } catch (error) {
      console.error('创建窗口失败:', error, windowConfig)
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
  }

  // 如果有窗口，激活第一个窗口
  if (params.length > 0) {
    await nextTick()
    activeTabKey.value = params[0].pkgCode
  } else {
    activeTabKey.value = ''
  }
}

function generateWindowConfig(params: any) {
  return {
    key: Date.now().toString(),
    label: '新标签' + Date.now(),
    value: '',
  }
}

// 监听 windowList 变化，同步 existingWindowKeys
watch(
  () => windowList.value,
  (newList) => {
    // 每次 windowList 变化时，同步更新 existingWindowKeys
    const currentKeys = new Set(
      newList.map((win) => win.key || win.value).filter(Boolean)
    )
    existingWindowKeys.value = currentKeys
  },
  {
    deep: true,
  }
)

watch(
  [() => activeTabKey.value],
  () => {
    AITStore.setCurrentWindow(activeTabKey.value)
  },
  {
    deep: true,
  }
)

watch(
  () => AITStore.selectedPackages,
  (newPackages) => {
    handleChangePackageList(newPackages)
  }
)

const setActiveTab = async (params: any) => {
  if (!VueDragSplitRef.value) {
    console.warn('VueDragSplitRef 未初始化')
    return
  }

  const targetKey = params.pkgCode

  // 等待组件完全初始化
  await nextTick()

  // 验证窗口是否存在于 windowList 中
  const targetWindow = windowList.value.find(
    (win) => win.key === targetKey || win.label === params.pkgCode
  )

  if (!targetWindow) {
    return
  }

  // 使用组件的 activeWindow 方法
  if (typeof VueDragSplitRef.value.activeTab === 'function') {
    try {
      VueDragSplitRef.value.activeTab(targetKey)
      await nextTick()
      return
    } catch (error) {
      console.error('调用 activeTab 方法失败:', error)
    }
  }
}

const setSatelliteMultiSelectList = (data: any) => {
  console.log(data, ' dddd')

  const statelliteIds = data.map(
    (i: string[]) => Array.isArray(i) && i[i.length - 1]
  )

  const statelliteList = statelliteIds.map(
    (i: string) => AITStore.satelliteIdMap[i]
  )

  console.log(statelliteList, 'statelliteList')
  AITStore.setSelectedSatelliteList(statelliteList)
}

const init = () => {
  if (!Object.keys(AITStore.satelliteIdMap).length) {
    return setTimeout(() => {
      init()
    }, 30)
  }

  // const statelliteList = AITStore.satelliteIds.map(
  //   (i: string) => AITStore.satelliteIdMap[i]
  // )

  const statelliteList = AITStore.satelliteIds
    .map((i) => i[i.length - 1])
    .filter(Boolean)
    .map((i) => AITStore.satelliteIdMap[i])
    .filter(Boolean)

  console.log(statelliteList, 'statelliteList 2')

  AITStore.setSelectedSatelliteList(statelliteList)
}

onMounted(() => {
  init()
})

const authedSatellite = ref()
const getSatelliteGroup = async () => {
  const res = await querySatelliteGroup()
  console.log(res, 'res')
  if (res.status) {
    authedSatellite.value = res.info
    AITStore.setSatelliteIdMap(res.info)
  }
}

onMounted(() => {
  getSatelliteGroup()
  Bus.$on('showPackage', async (params: any) => {
    setActiveTab(params)
  })
})

function onCloseWindow(params: any) {
  refreshAllWindows()
  Bus.$emit('closeWindow', params)
  if (params) {
    // 同时检查 key 和 value，确保正确删除
    if (params.key) {
      existingWindowKeys.value.delete(params.key)
    }
    if (params.value) {
      existingWindowKeys.value.delete(params.value)
    }
  }
}

function onResize(params: any) {
  refreshAllWindows()
  console.log('onResize :>> ', params)
}

function onDragend(params: any) {
  console.log('onDragend :>> ', params)
  refreshAllWindows()
}
</script>

<style scoped lang="scss">
:deep(.el-splitter-panel) {
  overflow: hidden;
}

:deep(.el-select__selected-item) {
  span {
    font-size: var(--text-12) !important;
  }
}

.placeholder_cus {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  width: 100%;
  div {
    font-size: 12px;
    color: var(--text-regular);
  }
}

#split_window {
  background: none !important;
}

:deep(.split_container) {
  .split_view_label_box {
    max-width: 100%;
    overflow-x: auto !important;
    overflow-y: hidden !important;
    scrollbar-width: thin !important;
    align-items: center;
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

    .header_item {
      min-width: 160px !important;
    }
  }

  .Resizer.horizontal {
    border: 1px solid transparent !important;
    background: transparent !important;
  }

  .Resizer.vertical {
    background: transparent !important;
    border: 1px solid transparent !important;
  }

  .horizontal,
  .vertical {
    .split_content_wrapper {
      background: none !important;
    }

    .split_view_content_wrapper {
      border-bottom-left-radius: 8px !important;
      border-bottom-right-radius: 8px !important;
      .split_view_content {
        background: var(--fill-dark) !important;
        border-bottom-left-radius: 8px !important;
        border-bottom-right-radius: 8px !important;

        & > div {
          gap: 0 !important;
        }
      }
    }

    .split_view_label_wrapper {
      padding: 4px 8px 0;

      height: 48px !important;
      border-top-left-radius: 8px !important;
      border-top-right-radius: 8px !important;
      border-bottom: 1px solid var(--border-dark);
      background: var(--fill-dark) !important;

      .header_item {
        display: flex;
        justify-content: space-between;
        height: 28px !important;
        border-radius: 4px !important;
        margin-right: 8px;
        background: none !important;
        border: 1px solid var(--border-dark);
        max-width: none !important;

        .text-regular {
          font-size: var(--text-12);
          // 禁止换行
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        &.label_active {
          color: var(--text-white) !important;
          background: var(--primary-color) !important;
          .close_inner {
            color: var(--text-white) !important;

            &:hover {
              color: var(--primary-color) !important;
            }
          }
        }
      }

      .add_btn_wrapper {
        display: none !important;
      }

      .split_view_label_action_wrapper {
        display: none !important;
      }
    }
  }
}
</style>
