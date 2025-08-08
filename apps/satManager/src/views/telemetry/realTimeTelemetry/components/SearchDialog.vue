<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0 scale-95"
    enter-to-class="opacity-100 scale-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100 scale-100"
    leave-to-class="opacity-0 scale-95"
  >
    <div v-if="modelValue" class="search-dialog" @click="handleOverlayClick">
      <div class="overlay-content" @click.stop>
        <div
          class="backdrop-blur-blur inline-flex h-[309px] w-[600px] flex-col items-center justify-center rounded-lg border border-(--border-dark) bg-(--fill-base)"
        >
          <!-- 搜索栏 -->
          <div
            class="inline-flex items-center justify-between self-stretch border-b border-(--border-dark) px-4"
          >
            <div
              class="backdrop-blur-blur ipt flex items-center justify-start overflow-hidden rounded-xl"
            >
              <div class="relative h-5 w-5 overflow-hidden text-center">
                <svg-icon
                  icon-class="search-2"
                  size="12px"
                  color="(--text-placeholder)"
                />
              </div>
              <div
                class="font-['MiSans VF'] ml-[12px] flex-1 text-xs text-zinc-400"
              >
                <input
                  type="text"
                  v-model="searchValue"
                  placeholder="搜索页面内容"
                  class="w-full bg-transparent outline-none"
                  @input="handleSearch"
                  ref="inputRef"
                />
              </div>
            </div>
            <div
              class="close relative flex h-4 w-4 cursor-pointer items-center justify-center overflow-hidden"
              @click="handleClose"
            >
              <svg-icon
                icon-class="close"
                size="12px"
                color="(--text-placeholder)"
              />
            </div>
          </div>

          <!-- 标签栏 -->
          <div
            class="inline-flex items-start justify-start gap-3 self-stretch px-4 py-2"
          >
            <div
              v-for="tag in tags"
              :key="tag.id"
              :class="[
                'backdrop-blur-blur flex cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl px-3 py-1 transition-colors duration-200',
                tag.active
                  ? 'border border-(--border-dark) bg-(--fill-darker)'
                  : 'border border-(--border-dark)',
              ]"
              @click="handleTagClick(tag)"
            >
              <div
                class="font-['MiSans VF'] text-[10px] select-none"
                :class="
                  tag.active
                    ? 'text-(--text-primary)'
                    : 'text-(--text-placeholder)'
                "
              >
                {{ tag.name }}
              </div>
            </div>
          </div>

          <!-- 虚拟列表区域 -->
          <div
            ref="scrollContainerRef"
            class="list-container"
            @scroll="handleScroll"
          >
            <div
              class="virtual-list-phantom"
              :style="{ height: listHeight + 'px' }"
            ></div>
            <div
              class="virtual-list"
              :style="{ transform: `translate3d(0, ${offset}px, 0)` }"
            >
              <div
                v-for="(item, index) in visibleItems"
                :key="item.v + index"
                :ref="
                  (el) => {
                    if (currentIndex === startIndex + index) activeItemRef = el
                  }
                "
                class="flex flex-col items-start justify-center gap-2 self-stretch px-4"
              >
                <div
                  class="item-list mb-[8px] inline-flex h-[40px] items-center justify-between self-stretch px-[8px]"
                  :class="{
                    'active-item':
                      currentIndex === startIndex + index ||
                      item.v === RTTStore.currentTab,
                  }"
                  @click="handleItemClick(item)"
                >
                  <div class="flex items-center justify-start">
                    <div class="relative w-6 overflow-hidden">
                      <svg-icon
                        icon-class="遥测包"
                        size="22px"
                        color="(--text-placeholder)"
                        v-if="item.type"
                      />
                      <svg-icon
                        icon-class="参数"
                        size="22px"
                        color="(--text-placeholder)"
                        v-else
                      />
                    </div>
                    <div
                      class="ml-[16px] inline-flex flex-col items-start justify-center gap-1"
                    >
                      <div
                        class="font-['MiSans VF'] text-xs text-(--text-primary)"
                      >
                        {{ item.l || item.title }}
                      </div>
                      <div
                        class="font-['MiSans VF'] text-[10px] text-(--text-placeholder)"
                        v-if="item.p"
                      >
                        {{ item.p }}
                      </div>
                    </div>
                  </div>
                  <div
                    class="relative flex h-4 w-4 items-center justify-center overflow-hidden rounded-sm"
                    :class="{
                      'opacity-0': currentIndex !== startIndex + index,
                      'opacity-100': currentIndex === startIndex + index,
                    }"
                  >
                    <svg-icon
                      icon-class="回车"
                      size="14px"
                      color="var(--text-white)"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 底部快捷键提示 -->
          <div
            class="inline-flex h-8 items-center justify-start gap-3 self-stretch px-4"
          >
            <div class="flex items-center justify-start gap-1">
              <div
                class="relative flex h-[10px] w-[10px] items-center justify-center overflow-hidden rounded-sm bg-(--border-dark)"
              >
                <svg-icon
                  icon-class="回车"
                  size="6px"
                  color="var(--text-primary)"
                />
              </div>
              <div class="font-['MiSans VF'] text-[10px] text-(--text-primary)">
                选择
              </div>
            </div>
            <div class="flex items-center justify-start gap-1">
              <div
                class="relative flex h-[10px] w-[10px] items-center justify-center overflow-hidden rounded-sm"
              >
                <svg-icon
                  icon-class="上键"
                  size="10px"
                  color="var(--border-dark)"
                />
              </div>
              <div
                class="relative flex h-[10px] w-[10px] items-center justify-center overflow-hidden rounded-sm"
              >
                <svg-icon
                  icon-class="下键"
                  size="10px"
                  color="var(--border-dark)"
                />
              </div>
              <div class="font-['MiSans VF'] text-[10px] text-(--text-primary)">
                导航
              </div>
            </div>
            <div class="flex items-center justify-start gap-1">
              <div
                class="relative flex h-[12px] w-[14px] items-center justify-center overflow-hidden rounded-sm bg-(--border-dark)"
              >
                <span style="font-size: 8px" class="text-(--text-primary)">
                  esc
                </span>
              </div>
              <div class="font-['MiSans VF'] text-[10px] text-(--text-primary)">
                关闭
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
// import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { debounce } from 'lodash-es'

import { computed, nextTick, onMounted, ref, watch } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'

import { PackParam } from '@/api/sat-basic/constellation'
import { useRealTimeTelemetryStore } from '@/store/modules/realTimeTelemetry'

interface Tag {
  id: number
  name: string
  active: boolean
}

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits(['update:modelValue', 'select'])

// refs
const inputRef = ref<HTMLInputElement | null>(null)
const searchValue = ref('')
const currentIndex = ref(-1)
const scrollContainerRef = ref<HTMLElement | null>(null)
const activeItemRef = ref<HTMLElement | null>(null)

// 虚拟滚动相关
const itemHeight = 48 // 每项高度
const visibleCount = 10 // 可见项数量
const startIndex = ref(0)
const offset = ref(0)

// store
const RTTStore = useRealTimeTelemetryStore()

// 所有遥测包
const paramGroup = computed(() => {
  return RTTStore.satelliteParamList
})

// 标签数据
const tags = ref<Tag[]>([
  { id: 1, name: '遥测包', active: true },
  { id: 2, name: '遥测参数', active: true },
])

// 根据搜索值和标签过滤遥测包
const filterPacks = () => {
  if (tags.value[0].active) {
    return paramGroup.value
      .filter((i) => i)
      .filter((i) =>
        i.l.toLowerCase().includes(searchValue.value.toLowerCase())
      )
  }
  return []
}

// 所有遥测参数
const allParams = computed(() => {
  return RTTStore.satelliteParamList.map((i) => i.c).flat()
})

// 根据搜索值和标签过滤遥测参数
const filterParams = () => {
  if (tags.value[1].active) {
    return allParams.value
      .filter((i) => i)
      .filter((i) =>
        i.l.toLowerCase().includes(searchValue.value.toLowerCase())
      )
  }
  return []
}

// 过滤后的所有项目
const filteredItems = computed<Array<any>>(() => {
  const packs = filterPacks()
  const params = filterParams()
  // @ts-ignore
  console.log(packs.concat(params), 'packs.concat(params)')

  // @ts-ignore
  return packs.concat(params)
})

// 列表总高度
const listHeight = computed(() => {
  return filteredItems.value.length * itemHeight
})

// 当前可见的项目
const visibleItems = computed(() => {
  const endIndex = Math.min(
    startIndex.value + visibleCount,
    filteredItems.value.length
  )

  console.log(filteredItems.value, '----')

  return filteredItems.value.slice(startIndex.value, endIndex)
})

// 处理滚动事件

// 区分按键触发的滚动事件
const keyUp = ref(false)
const isScroll = ref(false)
const newCurrentIndex = ref(-1)
const handleScroll = () => {
  if (!scrollContainerRef.value) return

  const scrollTop = scrollContainerRef.value.scrollTop
  // 根据滚动位置计算当前应高亮项的索引
  const newIndex = Math.floor(scrollTop / itemHeight)

  // 只有当滚动不是由按键触发时才更新currentIndex
  if (!keyUp.value && newIndex !== currentIndex.value) {
    // currentIndex.value = newCurrentIndex
    newCurrentIndex.value = newIndex
    isScroll.value = true
  }

  startIndex.value = Math.floor(scrollTop / itemHeight)
  offset.value = scrollTop - (scrollTop % itemHeight)
}
// 滚动到指定索引
const scrollToIndex = (index: number) => {
  if (!scrollContainerRef.value) return

  const containerHeight = scrollContainerRef.value.clientHeight
  const visibleItemCount = Math.floor(containerHeight / itemHeight)
  const totalItems = filteredItems.value.length

  // 如果目标项在当前可视区域的下方
  if (index > startIndex.value + visibleItemCount - 1) {
    // 修正startIndex，确保不会越界，且最后一项不会被漏掉
    startIndex.value = Math.min(
      index - visibleItemCount + 1,
      totalItems - visibleItemCount
    )
  }
  // 如果目标项在当前可视区域的上方
  else if (index < startIndex.value) {
    // 更新startIndex，确保在容器内可见
    startIndex.value = Math.max(index, 0)
  }

  // 更新滚动位置
  scrollContainerRef.value.scrollTop = startIndex.value * itemHeight
  offset.value = startIndex.value * itemHeight
  currentIndex.value = index
}

// 处理搜索输入
const handleSearch = debounce(() => {
  startIndex.value = 0
  offset.value = 0
  if (scrollContainerRef.value) {
    scrollContainerRef.value.scrollTop = 0
  }
  currentIndex.value = -1
}, 300)

// 处理标签点击
const handleTagClick = (tag: Tag) => {
  scrollToIndex(0)
  tag.active = !tag.active
  currentIndex.value = 0
  startIndex.value = 0
  offset.value = 0
}
const setKeyUp = debounce(() => {
  keyUp.value = false
}, 300)
// 处理键盘事件
const handleKeyDown = (e: KeyboardEvent) => {
  switch (e.key) {
    case 'ArrowDown':
      if (currentIndex.value < filteredItems.value.length - 1) {
        e.preventDefault()
        if (isScroll.value) {
          currentIndex.value = newCurrentIndex.value
          isScroll.value = false
        }
        const _newIndex = Math.min(
          currentIndex.value + 1,
          filteredItems.value.length - 1
        )
        scrollToIndex(_newIndex)
        keyUp.value = true
        setKeyUp()
      }

      break
    case 'ArrowUp': {
      e.preventDefault()
      if (isScroll.value) {
        currentIndex.value = newCurrentIndex.value
        isScroll.value = false
      }
      const newIndex = Math.max(currentIndex.value - 1, 0)
      scrollToIndex(newIndex)
      keyUp.value = true
      setKeyUp()
      break
    }
    case 'Enter':
      if (filteredItems.value.length > 0 && currentIndex.value >= 0) {
        handleSelect()
      }
      break
    case 'Escape':
      handleClose()
      break
  }
}

// 处理选择
const handleSelect = () => {
  const selectedItem = filteredItems.value[currentIndex.value]
  emit('select', selectedItem)
  handleClose()
}

const handleItemClick = (item: any) => {
  emit('select', item)
  handleClose()
}

// 处理关闭
const handleClose = () => {
  emit('update:modelValue', false)
  searchValue.value = ''
  currentIndex.value = 0
  startIndex.value = 0
  offset.value = 0
}

// 处理遮罩层点击
const handleOverlayClick = () => {
  handleClose()
}

// 监听器
watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal) {
      currentIndex.value = -1
      startIndex.value = 0
      offset.value = 0
      nextTick(() => {
        inputRef.value?.focus()
      })
    }

    if (props.modelValue) {
      window.addEventListener('keydown', handleKeyDown)
    } else {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }
)

// 生命周期
onMounted(() => {
  if (props.modelValue) {
    nextTick(() => {
      inputRef.value?.focus()
    })
  }
})
</script>

<style scoped lang="scss">
.search-dialog {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 99999999999;
  width: 100vw;
  height: 100vh;
  background-color: rgb(0 0 0 / 50%);
  backdrop-filter: blur(6px);
}

.overlay-content {
  position: absolute;
  top: 15%;
  left: 50%;
  width: 600px;
  height: 310px;
  transform: translate(-50%, 0);
}

.list-container {
  position: relative;
  width: 100%;
  height: 186px;
  overflow-y: auto;
  scroll-behavior: auto;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: #4a4a4a;
    border-radius: 2px;
  }
}

.virtual-list-phantom {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  z-index: -1;
}

.virtual-list {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
}

.ipt {
  width: 100%;
  height: 40px;

  input {
    color: var(--text-primary);

    &::placeholder {
      color: var(--text-placeholder);
    }
  }
}

.close {
  &:hover {
    :deep(.svg-icon) {
      use {
        fill: var(--text-primary);
      }
    }
  }
}

.active-item {
  background: var(--fill-darker);
  border-radius: 8px;
}

.item-list {
  &:hover {
    background: var(--fill-darker);
    border-radius: 8px;
  }
}

.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}

.list-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

.list-move {
  transition: transform 0.3s ease;
}
</style>
