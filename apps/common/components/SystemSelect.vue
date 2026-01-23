<template>
  <div class="system-select-container">
    <Tabs :model-value="selectSystemId" @tab-change="handleChange">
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
import { computed, PropType, watch } from 'vue'

import { TabPaneName } from 'element-plus'

import { TabPane, Tabs } from '@monorepo/ui'

import { SystemVo } from '../api/sat-basic/System'
import { useAppStore } from '../store'

const props = defineProps({
  selectList: {
    type: Array as PropType<SystemVo[]>,
    default: () => [],
  },
})

const appStore = useAppStore()

const selectSystemId = computed(() => appStore.selectSystemId)
const emit = defineEmits(['change'])

const handleChange = (value: TabPaneName) => {
  appStore.setSelectSystemId(value as string)
  emit('change', value as string)
}

watch(
  () => props.selectList,
  () => {
    if (
      !appStore.selectSystemId ||
      props.selectList.findIndex(
        (item) => item.id === appStore.selectSystemId
      ) === -1
    ) {
      const firstSystem = props.selectList[0]
      if (firstSystem) {
        appStore.setSelectSystemId(firstSystem.id as string)
      }
    }
  }
)
</script>

<style scoped lang="scss">
.system-select-container {
  height: 40px;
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
:deep(.el-tabs__item) {
  font-size: var(--text-14);
}

:deep(.el-tabs__nav-wrap::after) {
  display: none;
}

:deep(.el-tabs__content) {
  display: none;
}
</style>
