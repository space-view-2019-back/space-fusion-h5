<template>
  <div class="w-full">
    <VueDragSplit
      ref="VueDragSplitRef"
      :generateWindowConfig="generateWindowConfig"
      v-model:windowListSync="windowList"
      v-model:activeTabKeySync="activeTabKey"
      @close-window="onCloseWindow"
      @resize="onResize"
      @drag-end="onDragend"
    >
      <template #Tab="win">
        <div class="text-regular text-12px">{{ win.label }}</div>
      </template>
      <template #TabView="win">
        <WindowContent :win="win" :key="`${win.key}_${refreshCounter}`" />
        <div></div>
      </template>

      <template #placeHolder>
        <div class="placeholder_cus">
          <div>点击遥测包新增窗口</div>
        </div>
      </template>
    </VueDragSplit>

    <!-- 遥测包订阅 -->
    <WebSocket
      ref="webSocket"
      :pageName="'[多星实时遥测-遥测包]'"
      url="socket/sat-info"
      @reconnect="reconnectSocket"
      @on-w-s-message="onWSMessage"
      @on-ws-open="reconnectSocket"
    />

    <!-- 自选参数订阅 -->
    <WebSocket
      ref="customParamWebSocket"
      :pageName="'[多星实时遥测-自选参数]'"
      url="socket/sat-info"
      @reconnect="reconnectCustomParamSocket"
      @on-w-s-message="onCustomParamWSMessage"
      @on-ws-open="reconnectCustomParamSocket"
    />
  </div>
</template>

<script setup lang="ts">
// 引入组件
import { ParamGroupRes } from '@common/api/sat-basic/types/ParamTypes'
import Bus from '@satManager/utils/eventbus'
import { VueDragSplit } from 'vue-drag-split'
// 引入样式文件
import 'vue-drag-split/dist/style.css'

import { nextTick, onMounted, ref, watch } from 'vue'

import { WebSocket } from '@monorepo/ui'

import { multipleRealTimeTelemetryStore } from '@/store/modules/multipleRealTimeTelemetry'

import { useTableWebSocket } from '../hooks/table'
import WindowContent from './WindowContent.vue'

// 接收父组件传递的选中参数列表
const props = defineProps<{
  selectedParams: string[]
}>()

const AITStore = multipleRealTimeTelemetryStore()
const activeTabKey = ref('')
const windowList = ref<any[]>([])
const VueDragSplitRef = ref<any>(null)

const {
  onWSMessage,
  reconnectSocket,
  webSocket,
  onCustomParamWSMessage,
  reconnectCustomParamSocket,
  customParamWebSocket,
} = useTableWebSocket()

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
  if (!VueDragSplitRef.value) {
    return
  }

  // 获取当前选中参数的 key 集合
  const selectedKeys = new Set(params.map((node) => node.pkgCode))

  // 找出需要关闭的窗口（之前存在但现在不在选中列表中的）
  const keysToClose = Array.from(existingWindowKeys.value).filter(
    (key) => !selectedKeys.has(key)
  )

  // 找出需要新建的窗口（现在选中但之前不存在的）
  const nodesToAdd = params.filter(
    (node) => !existingWindowKeys.value.has(node.pkgCode)
  )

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
      // 创建新的数组，过滤掉需要关闭的窗口，确保触发响应式更新
      // 使用展开运算符创建全新的数组引用
      const currentList = [...windowList.value]
      const newWindowList = currentList.filter((win) => {
        const shouldKeep = !keysToClose.some((key) => {
          // 匹配 key 或 label
          return win.key === key || win.label === key
        })
        return shouldKeep
      })

      // 直接替换整个数组引用，确保触发响应式更新
      windowList.value = [...newWindowList]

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
  for (const node of nodesToAdd) {
    // 使用 newWindow 方法创建窗口，传递完整的窗口配置
    // 确保 key 是字符串或数字类型
    const windowConfig: any = {
      key: node.pkgCode || Date.now().toString(),
      label: node.pkgCode || '未命名参数',
      value: node.pkgCode || '',
      count: 1,
    }

    // 添加安全检查，确保组件状态正常
    try {
      if (
        VueDragSplitRef.value &&
        typeof VueDragSplitRef.value.newWindow === 'function'
      ) {
        VueDragSplitRef.value.newWindow(windowConfig)
        existingWindowKeys.value.add(node.pkgCode)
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
  [() => AITStore.selectedPackages],
  () => {
    handleChangePackageList(AITStore.selectedPackages)
  },
  {
    deep: true,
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

onMounted(() => {
  Bus.$on('showPackage', async (params: any) => {
    setActiveTab(params)
  })
})

function onCloseWindow(params: ParamGroupRes) {
  refreshAllWindows()
  console.log('onCloseWindow :>> ', params)
  Bus.$emit('closeWindow', params)
  if (params && params.pkgCode) {
    existingWindowKeys.value.delete(params.pkgCode)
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
  // height: calc(100% - 350px);
  background: none !important;
}

:deep(.split_container) {
  .split_view_label_box {
    // max-width: 100%;
    // overflow-x: auto;
    // overflow-y: hidden;
    // scrollbar-width: thin;
    // scrollbar-color: var(--fill-darker) var(--fill-light);

    // &::-webkit-scrollbar {
    //   width: 8px !important;
    //   height: 8px !important;
    // }

    // &::-webkit-scrollbar-track {
    //   background: var(--fill-light) !important;
    //   border-radius: 4px;
    // }

    // &::-webkit-scrollbar-thumb {
    //   background: linear-gradient(
    //     135deg,
    //     var(--fill-darker) 0%,
    //     var(--border-dark) 100%
    //   ) !important;
    //   border-radius: 4px;
    //   transition: background 0.3s ease;

    //   &:hover {
    //     background: linear-gradient(
    //       135deg,
    //       var(--text-regular) 0%,
    //       var(--fill-darker) 100%
    //     ) !important;
    //   }
    // }

    // .header_item {
    //   min-width: 160px !important;
    // }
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
      padding: 9px 8px;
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
