<template>
  <div class="search-bar">
    <div class="flex flex-1 items-center">
      <FormLabel
        label="星座筛选"
        pickerLabelClass="mr-[32px] !w-[260px] inline-block"
      >
        <SelectV2
          v-model="searchForm.constellationId"
          placeholder="请选择星座"
          clearable
          filterable
          style="width: 200px"
          :options="app.satelliteGroupCascader"
        />
      </FormLabel>
      <FormLabel
        label="卫星查找"
        pickerLabelClass="mr-[32px] !w-[260px] inline-block"
      >
        <Input
          v-model="searchForm.cnName"
          placeholder="请输入卫星名称"
          clearable
          style="width: 200px"
        />
      </FormLabel>
      <FormLabel
        label="在轨管理"
        pickerLabelClass="mr-[32px] !w-[260px] inline-block"
      >
        <SelectV2
          v-model="searchForm.manage"
          placeholder="请选择"
          clearable
          style="width: 200px"
          :options="manageOptions"
        />
      </FormLabel>
      <Button @click="handleReset">重置</Button>
    </div>
    <Button @click="handleSatelliteConfigurationList" type="primary">
      卫星构型配置列表
    </Button>
    <Button @click="handleReferenceOrbitList" type="primary">
      平根轨道列表
    </Button>
    <Button @click="handleInterSatelliteRelationshipGraph" type="primary">
      星间相对关系图
    </Button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { watch } from 'vue'

import { Button, FormLabel, Input, SelectV2 } from '@monorepo/ui'

import { useAppStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { orbitApi } from '@/utils/generatedRequest'

const emit = defineEmits(['search'])
const app = useAppStore()

const manageOptions = [
  { label: '是', value: true },
  { label: '否', value: false },
]

const searchForm = ref<any>({
  constellationId: '',
  cnName: '',
  manage: true,
})

const handleSearch = () => {
  eventbus.$emit('searchSatellite', { ...searchForm.value })
}

watch(
  () => searchForm,
  () => {
    handleSearch()
  },
  {
    deep: true,
  }
)

const handleReset = () => {
  searchForm.value.constellationId = ''
  searchForm.value.cnName = ''
  searchForm.value.manage = true
  eventbus.$emit('searchSatellite', { ...searchForm.value })
}

const handleSatelliteConfigurationList = () => {
  eventbus.$emit('openSatelliteConfigurationListDialog')
}

const handleReferenceOrbitList = () => {
  eventbus.$emit('openReferenceOrbitListDialog')
}

const handleInterSatelliteRelationshipGraph = () => {
  eventbus.$emit('openInterSatelliteRelationshipGraphDialog')
}
</script>

<style lang="scss" scoped>
.search-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 50px;
  padding: 0 16px;
  border-radius: 8px;
  background-color: var(--fill-dark);
}
</style>
