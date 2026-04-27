<template>
  <div
    class="flex h-full w-[280px] flex-col overflow-hidden rounded-[8px] border border-(--border-dark) bg-(--fill-dark)"
  >
    <div class="flex flex-col justify-around p-[8px] py-2">
      <div class="search-bold-container">
        <CustomInput v-model="search" />
      </div>
    </div>
    <div class="flex-1 overflow-hidden">
      <Tabs v-model="activeName" class="h-full">
        <TabPane
          v-for="(group, index) in paramList"
          :key="index"
          :label="group.sysCode"
          :name="group.sysCode"
          class="h-full overflow-y-auto"
        >
          <div
            v-for="item in getGroupPackageGroups(group)"
            :key="item.pkgCode"
            class="package-list-item"
            :class="{ selected: selectedItems.includes(item.pkgCode) }"
            :title="item.pkgCode"
            @click="handleClick(item)"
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
import Bus from '@satManager/utils/eventbus'
import PinyinMatch from 'pinyin-match'

import { computed, onBeforeMount, onBeforeUnmount, ref, watch } from 'vue'

import { TabPane, Tabs } from '@monorepo/ui'

import CustomInput from '@/components/CustomInput.vue'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

const emit = defineEmits<{
  (e: 'change', v: string[]): void
}>()

const activeName = ref('星上')
const AITStore = aitMultipleRealTimeTelemetryStore()
const search = ref('')
const selectedItems = ref<string[]>([])

const localNodesKey = 'aitSubpackageLocalNodesKey'
const selectedNodes = ref<ParamGroupRes[]>([])

watch(
  () => selectedItems.value,
  () => {
    localStorage.setItem(localNodesKey, JSON.stringify(selectedItems.value))
  },
  { deep: true }
)

onBeforeMount(() => {
  selectedItems.value = JSON.parse(localStorage.getItem(localNodesKey) || '[]')
})

const handleClick = (item: ParamGroupRes) => {
  const isSameItem = selectedItems.value[0] === item.pkgCode
  if (!isSameItem) {
    Bus.$emit('clearSubpackageMonitorDisplay')
  }
  selectedItems.value = [item.pkgCode]
  selectedNodes.value = [item]
  AITStore.setSelectedPackages(selectedNodes.value)
  Bus.$emit('changeSubpackageMonitorSubscription')
  if (isSameItem) {
    Bus.$emit('showPackage', item)
  }
  emit('change', selectedItems.value)
}

const init = () => {
  let initialized = false
  paramList.value.forEach((item: any) => {
    item.packageGroups.forEach((node: any) => {
      if (!initialized && selectedItems.value.includes(node.pkgCode)) {
        selectedItems.value = [node.pkgCode]
        selectedNodes.value = [node]
        AITStore.setSelectedPackages(selectedNodes.value)
        initialized = true
      }
    })
  })
}

const clearSelected = () => {
  selectedItems.value = []
  selectedNodes.value = []
  AITStore.setSelectedPackages([])
  Bus.$emit('changeSubpackageMonitorSubscription')
  emit('change', [])
}

const paramList = ref<ParamGroupRes[]>([])
const isFirst = ref(true)

const requestSatelliteId = computed(() => {
  const currentWindowId = String(AITStore.currentWindow || '')
  return currentWindowId || ''
})

const getParamGroup = async () => {
  if (!requestSatelliteId.value) {
    clearSelected()
    paramList.value = []
    return
  }

  const res = await ParamAPI.getAitParamGroup([requestSatelliteId.value])
  if (res.status) {
    paramList.value = res.info

    AITStore.selectedPackages = AITStore.selectedPackages.map((item) => {
      const newData = paramList.value.find((i) => i.pkgCode === item.pkgCode)
      return newData || item
    })

    if (!paramList.value.length) {
      clearSelected()
      Bus.$emit('changeSubpackageMonitorSubscription')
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
  }
  return group.packageGroups.filter((item: any) =>
    PinyinMatch.match(item.pkgCode, search.value)
  )
}

watch(
  () => String(AITStore.currentWindow || ''),
  () => {
    getParamGroup()
  },
  { immediate: true }
)

Bus.$on('closeWindow', (params: any) => {
  selectedItems.value = selectedItems.value.filter(
    (item) => item !== params.value
  )
  selectedNodes.value = selectedNodes.value.filter(
    (node) => node.pkgCode !== params.value
  )
  AITStore.setSelectedPackages(selectedNodes.value)
  emit('change', selectedItems.value)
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
