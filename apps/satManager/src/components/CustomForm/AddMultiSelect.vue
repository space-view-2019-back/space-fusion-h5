<template>
  <div class="relative w-full" ref="dropdownRef">
    <!-- 输入框区域 -->
    <div
      class="cursor-text rounded-[4px] border border-(--border-dark) bg-(--fill-dark) px-[12px] py-[2px]"
      id="test"
      @click="toggleDropdown(true)"
    >
      <div
        class="input-box flex flex-wrap gap-2"
        :class="{ 'justify-center': !isFocused }"
      >
        <!-- 已选择的标签 -->
        <div
          v-for="item in selectedItems"
          :key="item.id"
          class="flex h-[14px] items-center rounded-[4px] bg-(--fill-darker) px-[6px] text-[10px] leading-[2px] text-(--icon-primary)"
          style="font-size: 8px"
        >
          {{ item.label }}
          <button
            @click.stop="removeItem(item)"
            class="ml-[4px] hover:text-gray-400"
          >
            ×
          </button>
        </div>
        <!-- 输入框 -->
        <input
          v-model="searchText"
          type="text"
          @focus="handleFocus"
          @blur="handleBlur"
          @keydown.enter="handleAddNew"
          v-if="isFocused || !selectedItems.length"
          class=""
          :class="[
            'h-[16px] bg-transparent text-center text-white transition-all duration-200 outline-none',
            !selectedItems.length && !isFocused ? 'min-w-20' : 'w-16',
          ]"
          :placeholder="
            !selectedItems.length && !isFocused
              ? placeholder || '请选择'
              : '输入'
          "
        />
      </div>
    </div>

    <!-- 使用 Teleport 将下拉列表渲染到 body -->
    <Teleport to="body">
      <div
        v-show="isOpen"
        :style="dropdownStyle"
        class="fixed z-[999999] overflow-auto rounded-lg border border-(--border-dark) bg-(--fill-dark) shadow-lg"
      >
        <div class="py-2" v-if="filteredOptions.length > 0">
          <!-- 选项列表 -->
          <div
            v-for="(option, index) in filteredOptions"
            :key="index"
            class="group flex cursor-pointer items-center justify-between px-4 py-2 hover:bg-(--fill-darker)"
            @click.stop="selectItem(option)"
            :class="{ 'bg-(--fill-darker)': isSelected(option) }"
          >
            <span :class="['transition-colors']" class="text-(--icon-primary)">
              {{ option?.label || option }}
            </span>
            <span v-if="isSelected(option)" class="text-[#e0957c]">
              <svg-icon
                class="check"
                icon-class="check"
                size="16px"
                color="#a9dfd8"
              />
            </span>
          </div>
          <!-- 创建新选项 -->
          <div
            v-if="searchText && !hasExactMatch"
            class="cursor-pointer px-4 py-2 text-(--text-secondary) hover:bg-(--fill-darker)"
            @click="handleAddNew"
          >
            创建 "{{ searchText }}"
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

import SvgIcon from '@/components/SvgIcon/index.vue'

interface Option {
  id: number
  label: string
}

// 定义 props
const props = defineProps<{
  modelValue?: Option[] // v-model 的值
  optionList?: Option[] // 可选的选项列表
  placeholder?: string // 占位符
}>()

// 定义 emits
const emit = defineEmits<{
  'update:modelValue': [value: Option[]]
  change: [
    value: {
      checked: boolean
      Option: Option
    },
  ]
}>()

// 状态
const isOpen = ref(false)
const isFocused = ref(false)
const searchText = ref('')

// 将 selectedItems 改为计算属性
const selectedItems = computed({
  get: () => props.modelValue || [],
  set: (value) => {
    emit('update:modelValue', value)
  },
})

// 选项列表
const options = ref<Option[]>(props.optionList || [{ id: 1, label: '新分组' }])

watch(
  [() => props.optionList],
  () => {
    if (!props.optionList?.length) {
      options.value = [{ id: 1, label: '新分组' }]
      return
    }
    options.value = props.optionList || [{ id: 1, label: '新分组' }]
  },
  {
    immediate: true,
  }
)

const dropdownRef = ref<HTMLElement | null>(null)
const dropdownStyle = ref({
  top: '0px',
  left: '0px',
  width: '0px',
  maxHeight: '0px',
})

// 常量定义
const ITEM_HEIGHT = 36 // 每个选项的高度
const MAX_DROPDOWN_ITEMS = 6 // 最大显示选项数
const DROPDOWN_PADDING = 8 // 下拉框padding
const GAP = 4 // 间距

// 计算属性
const filteredOptions = computed(() => {
  if (!searchText.value) return options.value
  return options.value.filter((option) =>
    option.label.toLowerCase().includes(searchText.value.toLowerCase())
  )
})

const hasExactMatch = computed(() => {
  return options.value.some((option) => option.label === searchText.value)
})

// 方法
const handleFocus = () => {
  isFocused.value = true
}

const handleBlur = () => {
  isFocused.value = false
  if (!searchText.value) {
    setTimeout(() => {
      isFocused.value = false
    }, 200)
  }
}

const updateDropdownPosition = () => {
  nextTick(() => {
    if (!dropdownRef.value) return

    const rect = dropdownRef.value.getBoundingClientRect()
    const viewportHeight = window.innerHeight

    // 计算下拉列表实际高度
    const itemsCount = Math.min(
      filteredOptions.value.length +
        (searchText.value && !hasExactMatch.value ? 1 : 0),
      MAX_DROPDOWN_ITEMS
    )
    const dropdownHeight = itemsCount * ITEM_HEIGHT + DROPDOWN_PADDING * 2

    // 计算下方剩余空间
    const spaceBelow = viewportHeight - rect.bottom
    // 计算上方剩余空间
    const spaceAbove = rect.top

    // 判断是否应该向上展示
    const shouldShowAbove =
      spaceBelow < dropdownHeight && spaceAbove > spaceBelow

    dropdownStyle.value = {
      width: `${rect.width}px`,
      left: `${rect.left + window.scrollX}px`,
      maxHeight: `${MAX_DROPDOWN_ITEMS * ITEM_HEIGHT + DROPDOWN_PADDING * 2}px`,
      top: shouldShowAbove
        ? `${rect.top + window.scrollY - dropdownHeight - GAP}px`
        : `${rect.bottom + window.scrollY + GAP}px`,
    }
  })
}

const toggleDropdown = (value: boolean) => {
  isOpen.value = value
  isFocused.value = true
  if (value) {
    updateDropdownPosition()
  }
}

const isSelected = (option: Option) => {
  return selectedItems.value.some((item) => item.id === option.id)
}

const selectItem = (option: Option) => {
  const currentSelected = selectedItems.value
  if (!currentSelected.find((item) => item.id === option.id)) {
    selectedItems.value = [...currentSelected, option]
    emit('change', {
      checked: true,
      Option: option,
    })
  } else {
    selectedItems.value = currentSelected.filter(
      (item) => item.id !== option.id
    )
    emit('change', {
      checked: false,
      Option: option,
    })
  }
  searchText.value = ''
}

const removeItem = (item: Option) => {
  selectedItems.value = selectedItems.value.filter((i) => i.id !== item.id)
  emit('change', {
    checked: false,
    Option: item,
  })
}

const handleAddNew = () => {
  if (searchText.value.trim()) {
    const newOption = {
      id: options.value.length + 1,
      label: searchText.value.trim(),
    }
    options.value.push(newOption)
    selectItem(newOption)
  }
}

const handleClickOutside = (event: MouseEvent) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    isOpen.value = false
    isFocused.value = false
  }
}

const handleResize = () => {
  if (isOpen.value) {
    updateDropdownPosition()
  }
}

// 生命周期钩子
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  window.addEventListener('resize', handleResize)
  window.addEventListener('scroll', handleResize)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('scroll', handleResize)
})

// 监听搜索文本和过滤选项变化时更新位置
watch([searchText, filteredOptions], () => {
  if (isOpen.value) {
    updateDropdownPosition()
  }
})

// 对外暴露的属性和方法
defineExpose({
  selectedItems,
  options,
  clearSelection: () => {
    selectedItems.value = []
  },
})
</script>
