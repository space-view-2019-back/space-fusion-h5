<template>
  <div class="form-tree" :class="[selectionMode]">
    <Tree
      :selectionKeys="selectedKey"
      :value="filterOptions"
      :selectionMode="selectionMode"
      class="w-full"
      @update:selection-keys="nodeSelect"
    >
      <template #nodetoggleicon="{ expanded }">
        <span>
          <i
            class="pi pi-sort-up-fill transition-all duration-300"
            :class="[expanded ? 'rotate-180' : 'rotate-[90deg]']"
          ></i>
        </span>
      </template>
    </Tree>
  </div>
</template>

<script setup lang="ts">
import { TreeSelectionKeys } from 'primevue/tree'

import { computed, ref, watch } from 'vue'

type PropsType = {
  modelValue?: any
  filterText?: string
  filterKey?: string // 子级key
  options?: any[]
  checkedAll?: boolean
  indeterminate?: boolean
  getNewTreeEvent?: boolean
  selectionMode?: 'checkbox' | 'single'
}

const Emits = defineEmits(['update:modelValue', 'singleNode', 'multipleSelect'])

const props = withDefaults(defineProps<PropsType>(), {
  filterKey: 'children',
  filterText: '',
  getNewTreeEvent: false,
  selectionMode: 'checkbox',
  indeterminate: false,
  options: () => [
    {
      label: '一级 1',
      key: '0-0',
      children: [
        {
          label: '二级 1-1',
          key: '0-0-1',
        },
        {
          label: '二级 1-2',
          key: '0-0-2',
        },
      ],
    },
  ],
})

const selectedKey = ref<{ [key: string]: {} }>({})
watch(
  () => props.modelValue,
  (newValue) => {
    if (props.modelValue) {
      selectedKey.value = props.modelValue[0]
    }
  },
  {
    immediate: true,
  }
)
watch([() => selectedKey.value], (newValue) => {
  Emits('update:modelValue', newValue)
})

const nodeSelect = (data: TreeSelectionKeys) => {
  // 单选
  if (props.selectionMode === 'single') {
    singleSelect(data)
    return
  }
  // 多选
  multipleSelect(data)
}

/**
 * 单选
 */
const singleSelect = (data: TreeSelectionKeys) => {
  const key = Object.keys(data)[0]
  if (!key || !key.includes('@')) {
    return
  }
  selectedKey.value = data
  Emits('singleNode', {
    id: key.split('@')[1],
    label: key,
  })
}

/**
 * 多选
 */
const multipleSelect = (data: TreeSelectionKeys) => {
  selectedKey.value = data
  Emits('multipleSelect', data)
}

const filterOptions = computed(() => {
  if (!props.filterText) {
    return props.options
  }
  // 递归查找
  const find = (data: any[], list: any[]) => {
    // @ts-ignore
    if (data && data[props.filterKey] && data[props.filterKey].length) {
      // @ts-ignore
      data[props.filterKey].forEach((item: any) => {
        const isIndex = item.label.includes(props.filterText)

        if (isIndex) {
          list.push(item)
        }

        if (item[props.filterKey] && item[props.filterKey].length) {
          const __node: any[] = [] // 子数组
          find(item, __node)
          if (__node.length) {
            list.push(__node)
          }
        }
      })
    }
  }

  const newArr: any[] = [] // 新数组

  props.options.forEach((option) => {
    const isIndex = option.label.includes(props.filterText)
    const __children: any[] = [] // 子数组

    if (isIndex) {
      const data = { ...option }
      find(option, __children)
      data[props.filterKey] = __children
      newArr.push(data)
    } else {
      find(option, __children)

      if (__children.length) {
        const data = { ...option }
        data[props.filterKey] = __children
        newArr.push(data)
      }
    }
  })

  return newArr
})
</script>

<style scoped lang="scss">
.p-tree {
  padding: 0 !important;
}

.form-tree {
  --p-tree-node-selected-background: #000;
  --p-tree-node-border-radius: 0;
  --p-tree-node-selected-color: #a9dfd8;
}

.single {
  :deep(.p-tree-root) {
    max-height: 298px !important ;
    margin-top: 8px;
    overflow-y: auto;

    .p-tree-node-content.p-tree-node-selected {
      color: #a9dfd8;
      background-color: transparent;
      border-right: 1px solid #a9dfd8;
    }
  }
}
</style>
