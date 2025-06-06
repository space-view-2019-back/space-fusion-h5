<template>
  <div class="h-full" ref="container">
    <div class="px-[12px]">
      <div class="mb-[8px] flex h-[56px] items-center">
        <span class="title flex-1 text-base">知识库管理</span>
        <div class="flex items-center">
          <div class="relative">
            <Input v-model="search" placeholder="搜索" class="search-input" />
            <svg-icon
              v-if="!search"
              icon-class="search-2"
              size="12"
              color="var(--text-placeholder)"
              class="absolute top-1/2 left-[8px] -translate-y-1/2"
            />
          </div>
          <Button
            class="add-button !border-none !bg-(--info-color) !py-[4px]"
            @click="addDataBase"
          >
            <div class="flex items-center">
              <div
                class="flex h-[16px] w-[16px] items-center justify-center rounded-full bg-(--fill-dark) text-base font-normal"
              >
                <svg-icon
                  icon-class="add"
                  size="12"
                  color="var(--fill-darker)"
                />
              </div>

              <div class="ml-[8px] text-xs">添加</div>
            </div>
          </Button>
        </div>
      </div>
    </div>
    <div
      class="flex flex-wrap gap-[10px]"
      :style="{ height: height - 82 + 'px' }"
      :class="{ 'vxe-loading': loading }"
    >
      <RecycleScroller
        class="scroller"
        :items="filteredList"
        :item-size="198"
        :prerender="10"
        key-field="id"
      >
        <template #default="{ item }">
          <div class="mx-[12px] flex gap-[10px]">
            <KnowledgeCard
              v-for="obj in item.items"
              :key="obj.id"
              :data="obj"
            />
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

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Input } from '@monorepo/ui'

import { getRegDatasetList } from '@/api/reg-dataset'
import type { DatasetRecord } from '@/api/reg-dataset/types'
import { useDataBaseStore } from '@/store/modules/DataBase'
import eventbus from '@/utils/eventbus'

import AddOrUpdateDataBase from './AddOrUpdateDataBase.vue'
import DataBaseFileListDialog from './DataBaseFileListDialog.vue'
import KnowledgeCard from './KnowledgeCard.vue'

const DataBaseStore = useDataBaseStore()

const container = ref<HTMLElement>()
const { width, height } = useElementSize(container)

const domWidth = ref(534)

const lineSize = computed(() => Math.floor(width.value / domWidth.value))

const search = ref('')

const filteredList = computed(() => {
  const list = searchList.value.reduce((acc, item: DatasetRecord, index) => {
    const lineIndex = Math.floor(index / (lineSize.value || 1))
    if (!acc[lineIndex]) {
      acc[lineIndex] = {
        id: lineIndex,
        items: [],
      }
    }
    acc[lineIndex].items.push(item)

    return acc
  }, [])

  if (list.length && list[list.length - 1].items.length < lineSize.value) {
    const len = lineSize.value - list[list.length - 1].items.length
    for (let i = 0; i < len; i++) {
      list[list.length - 1].items.push({
        id: '',
        name: '',
        canEdit: false,
        docLength: 0,
      })
    }
  }

  console.log(list, '--------list----------')
  return list
})

const tableList = ref<any[]>([])

const searchList = computed(() => {
  return tableList.value.filter((item) => item.name.includes(search.value))
})

const loading = ref(false)
const getList = async (showLoading = false) => {
  if (isDataBaseFileListDialog.value) {
    return
  }
  if (showLoading) {
    loading.value = true
  }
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

  const isInit = res.info.records.find((item) => item.initStatus == 0)
  if (isInit) {
    return setTimeout(() => {
      getList()
    }, 3000)
  }

  const isProgress = res.info.records.find(
    (item) => item.progress > 0 && item.progress < 1
  )
  if (isProgress) {
    return setTimeout(() => {
      getList()
    }, 3000)
  }
}
onMounted(() => {
  getList(true)
  eventbus.$on('getRegDatasetList', () => {
    getList()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('getRegDatasetList')
})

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

.search-input {
  width: 160px !important;
  height: 28px !important;
  border-radius: 20px !important;
  background: var(--bg-page) !important;
  margin-right: 8px;

  :deep(.el-input__wrapper) {
    border-radius: 20px !important;
    background: var(--bg-page) !important;
    box-shadow: none !important;
    input {
      font-size: 12px;
    }
    input::placeholder {
      font-size: 12px;
      text-indent: 15px;
    }
  }
}

.add-button {
  padding: 4px 10px !important;
  line-height: 12px !important;
  font-size: 0;
  height: auto !important;

  :deep(.svg-icon) {
    fill: var(--fill-dark);

    use {
      fill: var(--fill-darker);
    }
  }
}
</style>
