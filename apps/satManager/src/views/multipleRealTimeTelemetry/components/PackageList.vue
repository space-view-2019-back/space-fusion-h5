<template>
  <div class="package-list-container" :class="{ collapsed: isCollapsed }">
    <!-- 折叠按钮 -->
    <div class="collapse-btn" @click="toggleCollapse">
      <span class="collapse-arrow"></span>
    </div>

    <!-- 主内容区域 -->
    <div class="package-list-content">
      <div class="flash-config">
        <div class="flash-config-item">
          <span class="config-label">闪烁</span>
          <Switch v-model="flashEnabled" size="small" />
        </div>
        <div class="flash-config-item" :class="{ disabled: !flashEnabled }">
          <span class="config-label ml-1">高亮时间(ms)</span>
          <InputNumber
            v-model="flashDuration"
            :min="100"
            :step="100"
            size="small"
            style="width: 90px"
            :controls="false"
            :disabled="!flashEnabled"
          />
        </div>
      </div>
      <div class="flex flex-col justify-around p-[8px] py-2">
        <!-- 频段选择 -->
        <div v-if="isShowFrequencyChannel">
          <FormLabel label="频段选择">
            <Select
              v-model="frequencyChannel"
              size="small"
              @change="handleFrequencyChannelChange"
            >
              <SelectOption
                v-auth="['虚拟信道切换', route, appStore?.satellite?.id]"
                v-for="option in frequencyChannelOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </Select>
          </FormLabel>
        </div>

        <div class="search-bold-container">
          <CustomInput v-model="search" placeholder="遥测包搜索" />
          <!-- 快捷键部分 - 点击仅检索参数 -->
          <div
            class="shortcut-tag flex h-[21px] items-center rounded-r-full bg-(--disabled-color) text-[10px] leading-[10px] text-[#8E8E8E] select-none"
            style="font-size: 10px"
            @click.stop="openSearchDialogParamOnly"
          >
            Ctrl
            <span class="ml-[4px]">K</span>
          </div>
        </div>
      </div>
      <div class="flex-1 overflow-auto">
        <div
          v-for="item in _paramList"
          :key="item.pkgCode"
          :ref="(el) => setItemRef(el, item.pkgCode)"
          class="package-list-item"
          :class="{
            selected: selectedItems.includes(item.pkgCode),
            'flash-animate': flashPkgCode === item.pkgCode,
          }"
          :title="item.pkgCode"
          @click="handleClick(item)"
        >
          <span class="truncate select-none">
            {{ item.pkgCode }}
          </span>
        </div>
      </div>

      <!-- 搜索对话框 -->
      <SearchPackageDialog
        v-model="showSearchDialog"
        :packages="paramList"
        :tag-mode="searchDialogTagMode"
        @select="handleSearchSelect"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import ParamAPI from '@common/api/sat-basic/param'
import { ParamGroupRes } from '@common/api/sat-basic/types/ParamTypes'
import Bus from '@satManager/utils/eventbus'
import PinyinMatch from 'pinyin-match'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import {
  FormLabel,
  InputNumber,
  Select,
  SelectOption,
  Switch,
} from '@monorepo/ui'

import CustomInput from '@/components/CustomInput.vue'

import {
  getCurrentPushChannel,
  updateAlnesPushChannel,
} from '@/api/sat-telemetry/TelemetryFrameModel'
import { useAppStore } from '@/store'
import { multipleRealTimeTelemetryStore } from '@/store/modules/multipleRealTimeTelemetry'

import SearchPackageDialog from './SearchPackageDialog.vue'

const route = useRoute()

const emit = defineEmits<{
  (e: 'change', v: string[]): void
}>()

// 折叠状态
const isCollapsed = ref(false)

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

const appStore = useAppStore()
const AITStore = multipleRealTimeTelemetryStore()
const search = ref('')
const selectedItems = ref<string[]>([])

// 搜索对话框相关
const showSearchDialog = ref(false)
const searchDialogTagMode = ref<'both' | 'param-only'>('both')

// 点击快捷键标签 - 仅检索参数
const openSearchDialogParamOnly = () => {
  searchDialogTagMode.value = 'param-only'
  showSearchDialog.value = true
}

// 快捷键监听
const handleKeydown = (event: KeyboardEvent) => {
  if (event.ctrlKey && event.key === 'k') {
    event.preventDefault()
    // 快捷键打开时也仅检索参数
    openSearchDialogParamOnly()
  }
}

// 闪烁动画相关（直接使用 store 的响应式引用）
const flashEnabled = computed({
  get: () => AITStore.flashEnabled,
  set: (val) => {
    AITStore.flashEnabled = val
  },
})
const flashDuration = computed({
  get: () => AITStore.flashDuration,
  set: (val) => {
    AITStore.flashDuration = val
  },
})
const flashPkgCode = ref<string | null>(null)
let flashTimer: ReturnType<typeof setTimeout> | null = null

// 滚动定位到指定包
const scrollToPackage = (pkgCode: string) => {
  // 如果闪烁功能未启用，直接返回
  if (!flashEnabled.value) {
    return
  }

  // 设置闪烁状态
  flashPkgCode.value = pkgCode

  // 清除之前的定时器
  if (flashTimer) {
    clearTimeout(flashTimer)
  }

  // 根据配置的时间清除闪烁状态
  flashTimer = setTimeout(() => {
    flashPkgCode.value = null
  }, flashDuration.value)
}

// 存储列表项的DOM引用
const itemRefs = new Map<string, HTMLElement>()

const setItemRef = (el: any, pkgCode: string) => {
  if (el) {
    itemRefs.set(pkgCode, el as HTMLElement)
  }
}

// 处理搜索选择
const handleSearchSelect = (item: {
  type: 'package' | 'param'
  pkgCode: string
  paramData?: any
}) => {
  if (item.pkgCode) {
    // 滚动到指定包并闪烁
    scrollToPackage(item.pkgCode)

    // 找到对应的包数据
    const pkg = paramList.value.find((p) => p.pkgCode === item.pkgCode)
    // 检查包是否已选中（用于后续延迟判断）
    const isPkgSelected = selectedItems.value.includes(item.pkgCode)

    if (pkg) {
      // 模拟点击包，调用 handleClick
      handleClick(pkg)
    }

    // 使用 nextTick 确保 DOM 更新后再滚动
    nextTick(() => {
      const el = itemRefs.get(item.pkgCode)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    })

    // 如果是参数选择，发送定位事件
    if (item.type === 'param' && item.paramData) {
      // 如果包刚被选中，需要等待窗口创建
      // 延迟时间需要足够长，确保 WindowContent 组件完全挂载并注册了事件监听
      const delay = isPkgSelected ? 200 : 800
      setTimeout(() => {
        // paramIdMap 是 { satelliteId: paramId } 映射，取第一个值
        const paramId = item.paramData?.paramIdMap
          ? Object.values(item.paramData.paramIdMap)[0]
          : undefined

        console.log('PackageList emit locateParam:', {
          pkgCode: item.pkgCode,
          paramId,
          pc: item.paramData?.pc,
          pn: item.paramData?.pn,
        })

        Bus.$emit('locateParam', {
          pkgCode: item.pkgCode,
          paramId,
          pc: item.paramData?.pc,
          pn: item.paramData?.pn,
        })
      }, delay)
    }
  }
}

const selectedNodes = ref<ParamGroupRes[]>([])
const handleClick = (item: ParamGroupRes) => {
  nextTick(() => {
    const index = selectedItems.value.findIndex((i) => i == item.pkgCode)
    if (index > -1) {
      // 移除设置为选中
      Bus.$emit('showPackage', item)
    } else {
      // 未选中，则添加到选中列表
      selectedItems.value.push(item.pkgCode)
      selectedNodes.value.push(item)
    }

    console.log(selectedNodes.value, 'selectedNodes.value --------------')
    AITStore.setSelectedPackages(selectedNodes.value)
  })
}

const init = () => {
  paramList.value.forEach((item: any) => {
    item.packageGroups?.forEach((node: any) => {
      if (selectedItems.value.includes(node.pkgCode)) {
        selectedNodes.value.push(node)
        AITStore.setSelectedPackages(selectedNodes.value)
      }
    })
  })
}

const frequencyChannel = ref('X')

const frequencyChannelOptions = [
  { label: '全部', value: '' },
  { label: 'S频道', value: '01' },
  { label: 'X频道', value: '06' },
]
const clearSelected = () => {
  selectedItems.value = []
  selectedNodes.value = []
  AITStore.setSelectedPackages([])
}

const isFirst = ref(true)
const paramList = ref<ParamGroupRes[]>([])
const getParamGroup = async () => {
  const ids = appStore.satelliteMultiSelectList.map((i) => i.id)

  if (!ids.length) {
    ElMessage.warning('请先选择卫星')
    return
  }

  const res = await ParamAPI.getParamGroup(ids)
  if (res.status) {
    paramList.value = res.info

    // 过滤并同步 selectedNodes 和 selectedItems，只保留新数据中存在的选项
    const validPkgCodes = new Set(paramList.value.map((i) => i.pkgCode))
    selectedNodes.value = selectedNodes.value.filter((node) =>
      validPkgCodes.has(node.pkgCode)
    )
    selectedItems.value = selectedNodes.value.map((node) => node.pkgCode)

    // 用新数据替换 selectedNodes 中的旧对象
    selectedNodes.value = selectedNodes.value.map((item) => {
      const newData = paramList.value.find((i) => i.pkgCode === item.pkgCode)
      return newData || item
    })

    AITStore.setSelectedPackages(selectedNodes.value)

    if (!paramList.value.length) {
      clearSelected()
    }

    if (isFirst.value) {
      init()
      isFirst.value = false
    }
  }
}

const _paramList = computed(() => {
  if (!search.value) {
    return paramList.value
  } else {
    return paramList.value.filter((item) =>
      PinyinMatch.match(item.pkgCode, search.value)
    )
  }
})

watch(
  () => appStore.satelliteMultiSelectList,
  (newList) => {
    // 卫星选择数量为 0 时，清空组件列表数据
    if (!newList || newList.length === 0) {
      paramList.value = []
      clearSelected()
      return
    }
    getParamGroup()
  },
  {
    immediate: true,
    deep: true,
  }
)

Bus.$on('closeWindow', (params: any) => {
  selectedItems.value = selectedItems.value.filter(
    (item) => item !== params.value
  )
  selectedNodes.value = selectedNodes.value.filter(
    (node) => node.pkgCode !== params.value
  )
  AITStore.setSelectedPackages(selectedNodes.value)
})

onBeforeUnmount(() => {
  Bus.$off('closeWindow')
  document.removeEventListener('keydown', handleKeydown)
  if (flashTimer) {
    clearTimeout(flashTimer)
  }
})

// 是否展示频段选择
const isShowFrequencyChannel = computed(() => {
  // 微厘的卫星展示
  if (
    // 包含一个都为true
    appStore.satelliteMultiSelectList.some((item) =>
      item.cnName.includes('微厘')
    )
  ) {
    return true
  }
})

const handleFrequencyChannelChange = async (value: any) => {
  const satelliteIds = appStore.satelliteMultiSelectList
    .filter((item) => item.cnName.includes('微厘'))
    .map((i) => i.id)

  if (!satelliteIds.length) {
    ElMessage.warning('请先选择卫星')
    return
  }

  const res = await updateAlnesPushChannel({
    satelliteIds,
    pushChannel: value,
  })

  if (res.status) {
    ElMessage.success('更新成功')
  }
}

const getCurrentPushChannelData = async () => {
  if (!appStore.satellite?.id || !appStore.satelliteMultiSelectList.length) {
    return
  }

  const satelliteIds = appStore.satelliteMultiSelectList
    .filter((item) => item.cnName.includes('微厘'))
    .map((i) => i.id)

  if (!satelliteIds.length) {
    return
  }

  const res = await getCurrentPushChannel({
    satelliteIds,
  })
  if (res.status) {
    frequencyChannel.value = res.info.pushChannel
  }
}
watch(
  [() => appStore.satellite?.id, () => appStore.satelliteMultiSelectList],
  () => {
    getCurrentPushChannelData()
  }
)

onMounted(() => {
  getCurrentPushChannelData()
  document.addEventListener('keydown', handleKeydown)
})
</script>

<style scoped lang="scss">
.package-list-container {
  position: relative;
  display: flex;
  height: 100%;
  width: 250px;
  flex-direction: row;
  // overflow: hidden;
  border-radius: 16px;
  border: 1px solid var(--border-dark);
  background: var(--fill-dark);
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  &.collapsed {
    width: 0;
    border: 0;
    .collapse-btn {
      border-left: 1px solid var(--border-dark);
    }

    .package-list-content {
      opacity: 0;
      pointer-events: none;
    }
  }
}

.collapse-btn {
  position: absolute;
  top: 50%;
  right: -25px;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 48px;
  transform: translateY(-50%);
  cursor: pointer;
  background: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-left: 0;
  border-radius: 0 8px 8px 0;
  transition: all 0.2s ease;

  &:hover {
    background: var(--el-color-primary);

    .collapse-arrow {
      border-color: #fff;
    }
  }

  .collapse-arrow {
    width: 8px;
    height: 8px;
    border-top: 2px solid var(--text-regular);
    border-right: 2px solid var(--text-regular);
    transform: rotate(45deg);
    transition: all 0.3s ease;
  }
}

.package-list-container.collapsed {
  .collapse-arrow {
    transform: rotate(-135deg);
  }
}

.package-list-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  opacity: 1;
  transition: opacity 0.2s ease;
}

.flash-config {
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 8px;
  border-bottom: 1px solid var(--border-dark);

  .flash-config-item {
    display: flex;
    align-items: center;
    gap: 6px;

    &.disabled {
      opacity: 0.5;
    }

    .config-label {
      font-size: 12px;
      color: var(--text-regular);
      white-space: nowrap;
    }

    .config-unit {
      font-size: 12px;
      color: var(--text-secondary);
    }
  }
}

.search-bold-container {
  position: relative;
  height: 48px;
  display: flex;
  align-items: center;
  cursor: pointer;

  .search-bold {
    position: absolute;
    left: 0;
    top: 0;
    width: 20px;
    height: 20px;
  }

  .shortcut-tag {
    position: absolute;
    right: 8px;
    display: flex;
    align-items: center;
    height: 21px;
    padding: 0 4px;
    font-size: 10px;
    line-height: 10px;
    // background: var(--text-secondary);
    border-radius: 0 12px 12px 0;
    user-select: none;
  }
}

.package-list-item {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 32px;
  padding: 0 8px;
  font-size: var(--text-14);
  cursor: pointer;
  text-align: right;
  border-right: 2px solid transparent;
  color: var(--text-regular);
  transition: all 0.2s ease;
  width: 250px;

  span {
    width: 250px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &:hover {
    background-color: var(--fill-darker);
  }

  &.selected {
    border-right-color: var(--primary-color);
    color: var(--text-primary);
  }

  &.flash-animate {
    animation: flashAnimation 2s infinite alternate;
  }
}

/* 闪烁动画 */
@keyframes flashAnimation {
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
