<template>
  <div
    class="search-bar-container"
    :class="{
      'search-bar-pc': !isMobile,
      'search-bar-mobile': isMobile,
    }"
  >
    <!-- PC端：水平排列 -->
    <template v-if="!isMobile">
      <Input v-model="searchName" clearable class="w-[280px]!">
        <template #prepend>群组名称</template>
      </Input>

      <FormLabel label="查看范围">
        <SelectV2
          v-model="filterViewType"
          class="w-[150px]!"
          :options="viewTypeFilterOptions"
          clearable
        ></SelectV2>
      </FormLabel>

      <Button class="ml-auto" @click="emit('add')">添加群组</Button>
    </template>

    <!-- 移动端：垂直排列 + 紧凑按钮 -->
    <template v-if="isMobile">
      <Input v-model="searchName" clearable class="w-full">
        <template #prepend>群组名称</template>
      </Input>

      <div class="mt-2 flex items-center gap-2">
        <FormLabel label="查看范围">
          <SelectV2
            v-model="filterViewType"
            class="w-[150px]!"
            :options="viewTypeFilterOptions"
            clearable
          ></SelectV2>
        </FormLabel>
        <Button
          size="small"
          class="ml-auto h-[25px]! p-1! text-[12px]! leading-[25px]!"
          @click="emit('add')"
        >
          添加群组
        </Button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ViewTypeEnum } from '@oa/api/space-cloud-office-platform/meetingRoom'
import { useAppStore } from '@oa/store'

import { computed, ref, watch } from 'vue'

import { Button, FormLabel, Input, SelectV2 } from '@monorepo/ui'

const appStore = useAppStore()
const isMobile = computed(() => appStore.isMobile)

const searchName = ref('')
const filterViewType = ref<number | undefined>(undefined)

const viewTypeFilterOptions = [
  { label: '个人', value: ViewTypeEnum.PRIVATE },
  { label: '所有人', value: ViewTypeEnum.PUBLIC },
]

const emit = defineEmits<{
  (e: 'add'): void
  (e: 'search', name: string): void
  (e: 'filterViewType', viewType: number | undefined): void
}>()

watch(searchName, (val) => {
  emit('search', val)
})

watch(filterViewType, (val) => {
  emit('filterViewType', val)
})
</script>

<style lang="scss" scoped>
.search-bar-pc {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px;
  height: 64px;
}

.search-bar-mobile {
  display: flex;
  flex-direction: column;
  padding: 8px 12px;
  gap: 0;
}

.search-bar-container {
  background-color: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-bottom: 0;
}
</style>
