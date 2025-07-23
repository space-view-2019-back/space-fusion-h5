<template>
  <el-tabs
    v-model="currentValue"
    v-bind="mergedAttrs"
    @update:model-value="handleModelValueUpdate"
    @tab-click="handleTabClick"
    @tab-remove="handleTabRemove"
    @tab-add="handleTabAdd"
    @tab-change="handleTabChange"
    class="custom-tabs-container"
  >
    <slot></slot>
  </el-tabs>
</template>

<script lang="ts" setup>
import { computed, useAttrs } from 'vue'

import { ElTabs, TabPaneName, TabsProps } from 'element-plus'

// 从 Element Plus 类型中提取完整的 Tabs props 类型
type ElTabsProps = TabsProps

// 定义 Props 类型（继承自 Element Plus 的 TabsProps）
interface Props {
  modelValue?: TabPaneName
  tabPosition?: 'top' | 'right' | 'bottom' | 'left'
  type?: '' | 'card' | 'border-card'
  closable?: boolean
  addable?: boolean
  editable?: boolean
  stretch?: boolean
}

// 定义 Emits 类型（使用 Element Plus 原生事件名称）
type Emits = {
  (e: 'update:modelValue', value: TabPaneName): void
  (e: 'tab-click', tab: any, event: Event): void
  (e: 'tab-remove', name: TabPaneName): void
  (e: 'tab-add'): void
  (e: 'tab-change', name: TabPaneName): void
}

// 设置默认值（补充必须属性的默认值）
const props = withDefaults(defineProps<Props>(), {
  modelValue: undefined,
  tabPosition: 'top',
  type: '', // 默认类型为空（对应 Element Plus 默认类型）
  closable: false,
  addable: false,
  editable: false,
  stretch: false,
})

const emit = defineEmits<Emits>()
const attrs = useAttrs() as any

// 合并处理属性（包含所有原生属性和透传属性）
const mergedAttrs = computed(() => {
  const { modelValue, ...rest } = props
  return {
    ...rest,
    ...attrs,
  } as ElTabsProps
})

// 处理 v-model 双向绑定
const currentValue = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val as TabPaneName),
})

// 事件转发（保持原生事件名称）
const handleTabClick = (tab: any, event: Event) => {
  emit('tab-click', tab, event)
}

const handleTabRemove = (name: TabPaneName) => {
  emit('tab-remove', name as TabPaneName)
}

const handleTabAdd = () => {
  emit('tab-add')
}

const handleTabChange = (name: TabPaneName) => {
  emit('tab-change', name as TabPaneName)
}

const handleModelValueUpdate = (val: TabPaneName) => {
  emit('update:modelValue', val)
}

defineOptions({
  name: 'EnhancedTabs',
  inheritAttrs: false,
})
</script>

<style scoped lang="scss">
:deep(.el-tabs__nav-wrap::after) {
  height: 1px !important;
  background-color: var(--border-dark);
}
:deep(.el-tabs__nav-scroll::after) {
  background-color: var(--border-dark);
}

:deep(.el-tabs__active-bar) {
  display: none;
}

:deep(.el-tabs__nav) {
  &.is-top {
    margin-left: 4px;
  }
}

:deep(.el-tabs__item) {
  padding: 0;
  transition: all 0.3s;

  &:nth-child(2) {
    margin-left: 5px;
  }

  .custom-tab-pane-label-text {
    span {
      background-color: transparent;
      transition: all 0.3s;

      &:hover {
        background-color: var(--bg-page);
      }
    }
  }

  .svg-icon {
    fill: transparent;
  }
}

:deep(.is-active) {
  .custom-tab-pane-label-text {
    span {
      background-color: var(--bg-page);
      border-radius: 0;
      border-top-left-radius: 8px;
      border-top-right-radius: 8px;
      transition: all 0.3s;
    }

    .active-line {
      background-color: var(--bg-page);
      transition: all 0.3s;
    }
  }

  .svg-icon {
    use {
      fill: var(--bg-page) !important;
      transition: all 0.3s;
    }
  }
}
</style>
