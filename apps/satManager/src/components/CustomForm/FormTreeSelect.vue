<template>
  <div class="tree-select">
    <TreeSelect
      v-model="value"
      :options="filterOptions"
      :placeholder="props.placeholder"
      selectionMode="checkbox"
      :class="props.className"
      @node-select="handleNodeSelect"
      :style="{ width: props.width }"
    >
      <template #header>
        <div class="header" v-if="filter">
          <div class="flex items-center justify-between">
            <div class="relative flex flex-1 items-center">
              <InputText
                type="text"
                placeholder="请输入"
                v-model="filterValue"
              />
              <i class="pi pi-search absolute right-0 mr-2"></i>
            </div>
          </div>
        </div>
      </template>
      <template #dropdownicon>
        <div>
          <i class="pi pi-sort-down-fill"></i>
        </div>
      </template>
      <template v-if="isTag" #value="{ value: val }">
        <div class="flex gap-1" v-if="val && val.length">
          <div
            class="rounded-3xl bg-[#3d3c40] px-2 py-0 text-[#e7eff9]"
            v-for="item in val.slice(0, Math.max(maxCount, 1))"
            :key="item.key"
          >
            {{ item.label }}
          </div>
          <div
            class="rounded-3xl bg-[#3d3c40] px-2 py-0 text-[#e7eff9]"
            v-if="val.length - Math.max(maxCount, 1) > 0"
          >
            +{{ val.length - Math.max(maxCount, 1) }}
          </div>
        </div>
        <div v-else>{{ placeholder }}</div>
      </template>
    </TreeSelect>
  </div>
</template>

<script setup lang="ts">
import { InputText, TreeSelect } from 'primevue'

import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

/**
 * 数据量大慎用
 */
type Props = {
  filterKey?: string
  options: any[]
  placeholder?: string
  className?: string
  width?: string
  filter?: boolean
  isTag?: boolean
  maxCount?: number
}
const props = withDefaults(defineProps<Props>(), {
  filterKey: 'children',
  options: () => [],
  placeholder: '请选择',
  className: 'w-full md:w-80 min-w-44',
  width: '100%',
  filter: true,
  isTag: true,
  maxCount: 2,
})

const Emits = defineEmits(['change'])

const value = ref<any>([])

const filterValue = ref('')

const filterOptions = computed(() => {
  if (!filterValue.value) {
    return props.options
  }
  // 递归查找
  const find = (data: any[], list: any[]) => {
    // @ts-ignore
    if (data && data[props.filterKey] && data[props.filterKey].length) {
      // @ts-ignore
      data[props.filterKey].forEach((item: any) => {
        const isIndex = item.label.includes(filterValue.value)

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
    const isIndex = option.label.includes(filterValue.value)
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

watch([() => value.value], () => {
  nextTick(() => {
    const _data = Object.keys(value.value)
      .filter((key) => key.indexOf('@') > -1)
      .map((i) => ({ label: i.split('@')[0], key: i.split('@')[1] }))
    Emits('change', _data)
  })
})

const _value = ref<string[]>([])
const handleNodeSelect = (node: any) => {
  // 如果包含字段则添加到过滤
  if (node[props.filterKey]) {
    _value.value.push(node.key)
  }
}

onBeforeUnmount(() => {
  _value.value = []
})
</script>

<style scoped lang="scss">
.header {
  padding: 0 8px;
  margin-top: 16px;

  :deep(.p-inputtext:enabled:focus) {
    border: 0.5px solid #565656;
    outline: var(--p-inputtext-focus-ring-width)
      var(--p-inputtext-focus-ring-style) var(--p-inputtext-focus-ring-color);
    outline-offset: var(--p-inputtext-focus-ring-offset);
    box-shadow: var(--p-inputtext-focus-ring-shadow);
  }

  :deep(input) {
    width: 100%;
    padding: 5px 4px;
    font-family: 'MiSans VF';
    font-size: var(--text-10);
    font-style: normal;
    font-weight: 380;
    color: #e7eff9;
    border: 0.5px solid #565656;
    border-radius: 2px;
  }
}
</style>

<style>
.p-treeselect-empty-message {
  text-align: center;
}
</style>
