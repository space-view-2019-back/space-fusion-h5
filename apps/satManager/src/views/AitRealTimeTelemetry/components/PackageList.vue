<template>
  <div
    class="flex h-full w-[280px] flex-col overflow-hidden rounded-2xl border border-(--border-dark) bg-(--fill-dark)"
  >
    <div class="flex flex-col justify-around p-[8px] py-2">
      <div class="search-bold-container">
        <CustomInput v-model="search" />
      </div>
    </div>
    <div class="flex-1 overflow-auto">
      <div
        v-for="item in packageList"
        :key="item.v"
        class="package-list-item"
        :class="{ selected: selectedItems.includes(item.v) }"
        @click="handleClick(item)"
      >
        <span class="truncate select-none">
          {{ item.l }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import Bus from '@satManager/utils/eventbus'
import PinyinMatch from 'pinyin-match'

import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

import CustomInput from '@/components/CustomInput.vue'

import { useAppStore } from '@/store'
import { useAitRealTimeTelemetryStore } from '@/store/modules/aitRealTimeTelemetry'

const emit = defineEmits<{
  (e: 'change', v: string[]): void
}>()

const appStore = useAppStore()
const AITStore = useAitRealTimeTelemetryStore()
const search = ref('')
const selectedItems = ref<string[]>([])

interface Node {
  l: string
  v: string
  k: string
}

const selectedNodes = ref<Node[]>([])
const handleClick = (item: Node) => {
  const index = selectedItems.value.indexOf(item.v)
  if (index > -1) {
    // 已选中，则取消选中
    // selectedItems.value.splice(index, 1)
    // 从 selectedNodes 中找到对应的节点并移除
    // const nodeIndex = selectedNodes.value.findIndex((node) => node.v === item.v)
    // if (nodeIndex > -1) {
    //   selectedNodes.value.splice(nodeIndex, 1)
    // }

    // 移除设置为选中
    Bus.$emit('showPackage', item)
  } else {
    // 未选中，则添加到选中列表
    selectedItems.value.push(item.v)
    selectedNodes.value.push(item)
  }

  AITStore.setSelectedPackages(selectedNodes.value)
}

const clearSelected = () => {
  selectedItems.value = []
  selectedNodes.value = []
  AITStore.setSelectedPackages([])
}

const resetSelected = async () => {
  setTimeout(() => {
    const vList = packageAll.value.map((i) => i.v)
    selectedItems.value = selectedItems.value.filter((i) => vList.includes(i))
    selectedNodes.value = selectedNodes.value.filter((i) => vList.includes(i.v))

    AITStore.setSelectedPackages(selectedNodes.value)
  }, 30)
  //
}

const packageList = ref<Node[]>([])
const packageAll = ref<Node[]>([])
watch(
  [() => appStore.satelliteParamList, () => search.value],
  () => {
    const list: Node[] = []
    if (appStore.satelliteParamList.length > 0) {
      appStore.satelliteParamList.forEach((e) => {
        list.push({
          l: e.l,
          v: e.v,
          k: e.k,
        })
      })
    }
    packageAll.value = list
    if (!search.value) {
      packageList.value = list
    } else {
      packageList.value = list.filter((item) =>
        PinyinMatch.match(item.l, search.value)
      )
    }

    console.log(packageList.value, 'packageList.value')

    resetSelected()
  },
  {
    immediate: true,
  }
)

Bus.$on('closeWindow', (params: any) => {
  console.log('Bus -------- :>> ', params)
  selectedItems.value = selectedItems.value.filter(
    (item) => item !== params.value
  )
  selectedNodes.value = selectedNodes.value.filter(
    (node) => node.v !== params.value
  )
})

onBeforeUnmount(() => {
  Bus.$off('closeWindow')
})
</script>

<style scoped lang="scss">
.search-bold-container {
  position: relative;
  height: 48px;
  display: flex;
  align-items: center;
  .search-bold {
    position: absolute;
    left: 0;
    top: 0;
    width: 20px;
    height: 20px;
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

  &:hover {
    background-color: var(--fill-darker);
  }

  &.selected {
    border-right-color: var(--primary-color);
    color: var(--text-primary);
  }
}
</style>
