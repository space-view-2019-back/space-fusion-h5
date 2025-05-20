<template>
  <div class="h-full" ref="container">
    <div class="">
      <div class="mb-[8px] flex h-[56px] items-center">
        <span class="title flex-1 text-base font-bold">知识库管理</span>
        <Button class="font-bold" circle @click="addDataBase">
          <el-icon><Plus /></el-icon>
        </Button>
      </div>
    </div>
    <div
      class="flex flex-wrap gap-8"
      :style="{ height: height - 82 + 'px' }"
      :class="{ 'vxe-loading': loading }"
    >
      <RecycleScroller
        class="scroller"
        :items="filteredList"
        :item-size="150"
        :prerender="10"
        key-field="id"
      >
        <template #default="{ item }">
          <div class="flex flex-wrap justify-between gap-[10px]">
            <KnowledgeCard
              v-for="obj in item.items"
              :key="obj.id"
              :data="obj"
            />
            <div class="w-[calc(25%-10px)]"></div>
            <div class="w-[calc(25%-10px)]"></div>
            <div class="w-[calc(25%-10px)]"></div>
          </div>
        </template>
      </RecycleScroller>
    </div>
    <AddOrUpdateDataBase v-model:visible="visible" />
    <DataBaseFileListDialog v-model:visible="isDataBaseFileListDialog" />
  </div>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import { RecycleScroller } from 'vue3-virtual-scroller'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { Button } from '@monorepo/ui'

import { getRegDatasetList } from '@/api/reg-dataset'
import type { DatasetRecord } from '@/api/reg-dataset/types'
import { useDataBaseStore } from '@/store/modules/DataBase'
import eventbus from '@/utils/eventbus'

import AddOrUpdateDataBase from './AddOrUpdateDataBase.vue'
import DataBaseFileListDialog from './DataBaseFileListDialog.vue'
import KnowledgeCard from './KnowledgeCard.vue'

const DataBaseStore = useDataBaseStore()

const filteredList = computed(() => {
  const lineSize = Math.floor(width.value / (width.value / 4))
  const list = tableList.value.reduce((acc, item: DatasetRecord, index) => {
    const lineIndex = Math.floor(index / lineSize)
    if (!acc[lineIndex]) {
      acc[lineIndex] = {
        id: lineIndex,
        items: [],
      }
    }
    acc[lineIndex].items.push(item)
    return acc
  }, [])

  return list
})
const tableList = ref<any[]>([])
const loading = ref(false)
const getList = async () => {
  loading.value = true
  const res = await getRegDatasetList({
    current: 1,
    size: 10000,
  })
  if (res.status) {
    tableList.value = res.info.records.map((item) => ({
      ...item,
      _collaboratorIds: JSON.parse(item.collaboratorIds),
    }))
    DataBaseStore.setDataBaseList(tableList.value)
  }
  setTimeout(() => {
    loading.value = false
  }, 300)
}
onMounted(() => {
  getList()
  eventbus.$on('getRegDatasetList', () => {
    getList()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('getRegDatasetList')
})

const container = ref<HTMLElement>()
const { width, height } = useElementSize(container)

const visible = ref(false)
const addDataBase = () => {
  eventbus.$emit('knowledgeBaseEdit', {})
}

const isDataBaseFileListDialog = ref(false)
</script>

<style scoped lang="scss">
.title {
  font-size: var(--text-16);
  line-height: 56px;
}

.scroller {
  height: 100%;
  width: 100%;
  overflow-y: auto;
}
</style>
