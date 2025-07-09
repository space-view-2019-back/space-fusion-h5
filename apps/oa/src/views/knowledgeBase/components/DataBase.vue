<template>
  <div class="h-full" ref="container">
    <div class="px-[12px]">
      <div
        class="mb-[8px] flex h-[56px] items-center"
        :class="{ 'flex-wrap': AppStore.isMobile }"
      >
        <span
          class="title flex-1 text-base"
          :class="{ '!leading-[18px]': AppStore.isMobile }"
        >
          知识库管理
        </span>
        <div class="flex items-center" :class="{ 'w-full': AppStore.isMobile }">
          <div class="relative" :class="{ 'w-full': AppStore.isMobile }">
            <Input
              v-model="search"
              placeholder="搜索"
              class="search-input"
              :class="{ '!mr-[10px] !w-[calc(100%-10px)]': AppStore.isMobile }"
            />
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
      ref="scrollContainer"
      class="overflow-auto pr-[24px]"
      :style="{ height: height - 82 + 'px' }"
      :class="{ 'use-vxe-loading': loading }"
    >
      <div
        :style="{ height: `${virtualizer?.getTotalSize() || 0}px` }"
        class="relative"
      >
        <div
          v-for="virtualRow in virtualItems"
          :key="String(virtualRow.key)"
          :style="{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: `${virtualRow.size}px`,
            transform: `translateY(${virtualRow.start}px)`,
          }"
          class="mx-[12px] flex gap-[10px]"
        >
          <KnowledgeCard
            v-for="obj in filteredList[virtualRow.index]?.items || []"
            :key="obj.id || `empty-${Math.random()}`"
            :data="obj"
          />
        </div>
      </div>
    </div>
    <AddOrUpdateDataBase v-model:visible="visible" />
    <DataBaseFileListDialog v-model:visible="isDataBaseFileListDialog" />
  </div>
</template>

<script setup lang="ts">
import { useVirtualizer } from '@tanstack/vue-virtual'
import { useElementSize } from '@vueuse/core'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Input } from '@monorepo/ui'

import { getRegDatasetList } from '@/api/reg-dataset'
import type { DatasetRecord } from '@/api/reg-dataset/types'
import { useAppStore } from '@/store/modules/app'
import { useDataBaseStore } from '@/store/modules/DataBase'
import eventbus from '@/utils/eventbus'

import AddOrUpdateDataBase from './AddOrUpdateDataBase.vue'
import DataBaseFileListDialog from './DataBaseFileListDialog.vue'
import KnowledgeCard from './KnowledgeCard.vue'

const DataBaseStore = useDataBaseStore()
const AppStore = useAppStore()

const container = ref<HTMLElement>()
const { width, height } = useElementSize(container)

const scrollContainer = ref<HTMLElement>()

const domWidth = ref(534)

const lineSize = computed(() => Math.floor(width.value / domWidth.value))

const search = ref('')

// 先定义基础数据
const tableList = ref<any[]>([])

const searchList = computed(() => {
  return tableList.value.filter((item) => item.name.includes(search.value))
})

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

  return list
})

// 虚拟滚动配置
const virtualizerOptions = computed(() => ({
  count: filteredList.value.length,
  getScrollElement: () => scrollContainer.value || null,
  estimateSize: () => 198, // 每行的高度
  overscan: 2, // 减少预渲染行数，从5改为2
}))

// 添加延迟初始化标志
const isVirtualizerReady = ref(false)

// 创建虚拟滚动实例，添加条件判断
const virtualizer = computed(() => {
  if (!isVirtualizerReady.value || loading.value || !scrollContainer.value) {
    return null
  }
  return useVirtualizer(virtualizerOptions.value).value
})

// 获取虚拟项目，添加安全检查
const virtualItems = computed(() => {
  if (!virtualizer.value || loading.value) {
    return []
  }
  return virtualizer.value.getVirtualItems() || []
})

const loading = ref(false)
// 页面已关闭
const isPageClosed = ref(false)

const getList = async (showLoading = false) => {
  if (isDataBaseFileListDialog.value || isPageClosed.value) {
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
    // 延迟启用虚拟滚动
    setTimeout(() => {
      isVirtualizerReady.value = true
    }, 100)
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
  isPageClosed.value = false
  getList(true)
  eventbus.$on('getRegDatasetList', () => {
    getList()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('getRegDatasetList')
  isPageClosed.value = true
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
