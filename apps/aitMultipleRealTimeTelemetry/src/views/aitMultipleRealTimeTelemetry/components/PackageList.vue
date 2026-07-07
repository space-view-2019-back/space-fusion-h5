<template>
  <div
    class="flex h-full w-full flex-col overflow-hidden rounded-[8px] border border-(--border-dark) bg-(--fill-dark)"
  >
    <div class="flex flex-col justify-around p-[8px] py-2">
      <div class="search-bold-container">
        <CustomInput v-model="search" />
      </div>
    </div>
    <div class="flex-1 overflow-hidden">
      <Tabs v-model="activeName" class="h-full">
        <TabPane
          :label="group.sysCode"
          :name="group.sysCode"
          v-for="(group, index) in paramList"
          :key="index"
          class="h-full overflow-y-auto"
        >
          <div
            v-for="item in getGroupPackageGroups(group)"
            :key="item.pkgCode"
            class="package-list-item"
            :class="{ selected: selectedItems.includes(item.pkgCode) }"
            @click="handleClick(item)"
            :title="item.pkgCode"
          >
            {{ item.pkgCode }}
          </div>
        </TabPane>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import ParamAPI from '@ait/api/param'
import { ParamGroupRes } from '@ait/api/types/ParamTypes'
import { Search } from '@element-plus/icons-vue'
import Bus from '@satManager/utils/eventbus'
import PinyinMatch from 'pinyin-match'

import {
  computed,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { TabPane, Tabs } from '@monorepo/ui'

import CustomInput from '@/components/CustomInput.vue'

import { useAppStore } from '@/store'
import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

const emit = defineEmits<{
  (e: 'change', v: string[]): void
}>()

const activeName = ref('星上')

const appStore = useAppStore()
const AITStore = aitMultipleRealTimeTelemetryStore()
const search = ref('')
const selectedItems = ref<string[]>([])

const localNodesKey = 'aitLocalNodesKey'
const selectedNodes = ref<ParamGroupRes[]>([])
watch(
  [() => selectedItems.value],
  () => {
    localStorage.setItem(localNodesKey, JSON.stringify(selectedItems.value))
  },
  {
    deep: true,
  }
)
onBeforeMount(() => {
  selectedItems.value = JSON.parse(localStorage.getItem(localNodesKey) || '[]')
})

const handleClick = (item: ParamGroupRes) => {
  const index = selectedItems.value.indexOf(item.pkgCode)
  if (index > -1) {
    // 移除设置为选中
    Bus.$emit('showPackage', item)
  } else {
    // 未选中，则添加到选中列表
    selectedItems.value.push(item.pkgCode)
    selectedNodes.value.push(item)
  }

  AITStore.setSelectedPackages(selectedNodes.value)
}

const init = () => {
  paramList.value.forEach((item: any) => {
    item.packageGroups.forEach((node: any) => {
      if (selectedItems.value.includes(node.pkgCode)) {
        selectedNodes.value.push(node)
      }
    })
  })
  // 收集完毕后统一更新一次，避免循环内多次触发 watch
  AITStore.setSelectedPackages([...selectedNodes.value])
}

const clearSelected = () => {
  selectedItems.value = []
  selectedNodes.value = []
  AITStore.setSelectedPackages([])
}

const paramList = ref<ParamGroupRes[]>([])

const isFirst = ref(true)
const getParamGroup = async () => {
  if (!AITStore.satelliteIds.length) {
    clearSelected()
    paramList.value = []
    return
  }

  const res = await ParamAPI.getAitParamGroup(
    AITStore.satelliteIds.map((i) => i[i.length - 1])
  )
  if (res.status) {
    paramList.value = res.info

    // 仅在数据实际变化时才更新 selectedPackages
    const updatedPackages = AITStore.selectedPackages
      .map((item) => {
        let newData = paramList.value.find((i) => i.pkgCode == item.pkgCode)
        return newData || item
      })
      .filter((item) => paramList.value.some((i) => i.pkgCode == item.pkgCode))

    // 只有当映射后的结果与当前不同时才赋值，避免无意义的引用变更触发 watch
    if (
      updatedPackages.length !== AITStore.selectedPackages.length ||
      updatedPackages.some(
        (item, idx) => item !== AITStore.selectedPackages[idx]
      )
    ) {
      AITStore.selectedPackages = updatedPackages
    }

    if (!paramList.value.length) {
      clearSelected()
    }

    if (isFirst.value) {
      init()
      isFirst.value = false
    }
  }
}

const getGroupPackageGroups = (group: any) => {
  if (!search.value) {
    return group.packageGroups
  } else {
    return group.packageGroups.filter((item: any) =>
      PinyinMatch.match(item.pkgCode, search.value)
    )
  }
}

watch(
  [() => AITStore.satelliteIds],
  () => {
    getParamGroup()
  },
  {
    deep: true,
    immediate: true,
  }
)

Bus.$on('closeWindow', (params: any) => {
  console.log(params, 'params --------------')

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
  display: block;
  align-items: center;
  justify-content: flex-end;
  height: 32px;
  line-height: 32px;
  padding: 0 8px;
  font-size: var(--text-14);
  cursor: pointer;
  text-align: right;
  border-right: 2px solid transparent;
  color: var(--text-regular);
  transition: all 0.2s ease;

  // 单行
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  &:hover {
    background-color: var(--fill-darker);
  }

  &.selected {
    border-right-color: var(--primary-color);
    color: var(--text-primary);
  }
}
</style>
