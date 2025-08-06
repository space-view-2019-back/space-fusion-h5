<template>
  <div class="system-select-container">
    <Tabs v-model="selectSystemId" @tab-change="handleChange" class="h-full">
      <TabPane
        v-for="item in selectList"
        :key="item.id"
        :label="item.name"
        :name="item.id!"
        class="h-[32px]"
      />
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { TabPaneName } from 'element-plus'

import { TabPane, Tabs } from '@monorepo/ui'

import { selectListApi, SystemVo } from '@/api/sat-basic/System'
import { useAppStore } from '@/store'

const emit = defineEmits<{
  (e: 'change', value: string): void
}>()

const appStore = useAppStore()

const selectList = ref<SystemVo[]>([])
const selectSystemId = ref<string>('')
onMounted(async () => {
  selectSystemId.value = appStore.systemId
  const { status, info } = await selectListApi()
  if (status) {
    selectList.value = info
  }
})

const handleChange = (value: TabPaneName) => {
  console.log(value)
  emit('change', value as string)
}
</script>

<style scoped lang="scss">
.system-select-container {
  display: flex;
  width: 100%;
  padding: 0 8px;
  height: 48px;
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
