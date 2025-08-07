<template>
  <div class="system-select-container">
    <Tabs v-model="selectSystemId" @tab-change="handleChange" class="h-full">
      <TabPane
        v-for="item in assignList"
        :key="item.id"
        :label="item.name"
        :name="item.id!"
        class="h-[32px]"
      />
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

import { TabPaneName } from 'element-plus'

import { TabPane, Tabs } from '@monorepo/ui'

import { useAppStore } from '@/store'

const emit = defineEmits<{
  (e: 'change', value: string): void
}>()

const appStore = useAppStore()

const assignList = computed(() => appStore.systemList)
const selectSystemId = ref<string>('')
onMounted(async () => {
  selectSystemId.value = appStore.systemId
  appStore.setSelectSystemId(selectSystemId.value)
})

const handleChange = (value: TabPaneName) => {
  emit('change', value as string)
}
</script>

<style scoped lang="scss">
.system-select-container {
  display: flex;
  width: 100%;
  padding: 0 8px;
  background-color: var(--fill-dark);
  border-top-left-radius: var(--tab-radius);
  border-top-right-radius: var(--tab-radius);
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
}

:deep(.el-tabs__nav-wrap::after) {
  display: none;
}

:deep(.el-tabs__content) {
  display: none;
}
</style>
