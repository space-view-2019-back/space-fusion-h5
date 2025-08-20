<template>
  <div class="system-select-container">
    <Tabs v-model="selectSystemId" @tab-change="handleChange">
      <TabPane
        v-for="item in selectList"
        :key="item.id"
        :label="item.name"
        :name="item.id!"
        style="height: 32px"
      />
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

import { TabPaneName } from 'element-plus'

import { TabPane, Tabs } from '../../../../../packages/ui'
import { selectListApi, SystemVo } from '../../../api/sat-basic/System'
import { useAppStore } from '../../../store'

const emit = defineEmits<{
  (e: 'change', value: string): void
}>()

const appStore = useAppStore()

const selectList = ref<SystemVo[]>([])
const selectSystemId = computed({
  get() {
    return appStore.selectSystemId
  },
  set(value) {
    appStore.selectSystemId = value
  },
})
onMounted(async () => {
  const { status, info } = await selectListApi()
  if (status) {
    selectList.value = info
  }
  if (!appStore.selectSystemId) {
    selectSystemId.value = appStore.systemId
  }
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
