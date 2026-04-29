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

import { computed, onBeforeUnmount, ref, watch } from 'vue'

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

const selectedNodes = ref<ParamGroupRes[]>([])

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

const clearSelected = () => {
  selectedItems.value = []
  selectedNodes.value = []
  AITStore.setSelectedPackages([])
  Bus.$emit('changeSubpackageMonitorSubscription')
  emit('change', [])
}

const paramList = ref<ParamGroupRes[]>([])

const requestSatelliteId = computed(() => {
  const currentWindowId = String(AITStore.currentWindow || '')
  return currentWindowId || ''
})

const getParamGroup = async () => {
  const availableSatelliteIds = (AITStore.selectedSatelliteList || [])
    .map((satellite: any) => String(satellite?.value || satellite?.id || ''))
    .filter(Boolean)

  if (!availableSatelliteIds.length) {
    // 卫星列表还在异步初始化，先不发请求，避免脏参数
    return
  }

  if (!availableSatelliteIds.includes(requestSatelliteId.value)) {
    // currentWindow 可能被其他页面写成包名（如 AGLSJQ安捷伦衰减器）
    // 先纠正为合法卫星 id，再由 watch 触发下一次请求
    AITStore.setCurrentWindow(availableSatelliteIds[0])
    return
  }

  if (!requestSatelliteId.value) {
    clearSelected()
    paramList.value = []
    return
  }

  const requestIdSnapshot = requestSatelliteId.value
  const res = await ParamAPI.getAitParamGroup([requestIdSnapshot])

  // 快速切换页面/卫星时，丢弃过期响应，避免旧数据覆盖
  if (requestIdSnapshot !== requestSatelliteId.value) {
    return
  }

  if (res.status) {
    paramList.value = res.info

    AITStore.selectedPackages = AITStore.selectedPackages.map((item) => {
      const newData = paramList.value.find((i) => i.pkgCode === item.pkgCode)
      return newData || item
    })

    if (!paramList.value.length) {
      clearSelected()
      Bus.$emit('changeSubpackageMonitorSubscription')
      return
    }

    const activeGroup = (paramList.value as any[]).find(
      (i) => i?.sysCode === activeName.value
    )
    const firstPackage = activeGroup?.packageGroups?.[0]
    if (firstPackage) {
      handleClick(firstPackage as ParamGroupRes)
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
  (newId, oldId) => {
    if (newId !== oldId) {
      clearSelected()
      paramList.value = []
    }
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
