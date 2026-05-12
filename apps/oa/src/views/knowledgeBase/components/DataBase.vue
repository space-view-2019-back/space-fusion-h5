<template>
  <div class="database-container" ref="container">
    <div class="header px-[12px]">
      <div
        class="mb-[8px] flex h-[50px] items-center"
        :class="{ '!h-[30px] flex-wrap': AppStore.isMobile }"
      >
        <div class="title flex flex-1 flex-col" v-if="!AppStore.isMobile">
          <span class="text-base leading-tight">知识库管理</span>
          <span class="mt-[2px] text-xs">
            业务管理员：
            <span class="">林玉烜</span>
          </span>
        </div>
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
            v-if="!AppStore.isMobile"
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
          <Button
            class="add-button !ml-[8px] !border-none !bg-(--info-color) !py-[4px]"
            @click="openPermissionConfig"
            v-if="!AppStore.isMobile"
            v-auth="['权限配置', useRoute()]"
          >
            <div class="flex items-center">
              <div
                class="flex h-[16px] w-[16px] items-center justify-center rounded-full bg-(--fill-dark) text-base font-normal"
              >
                <el-icon :size="12"><Lock /></el-icon>
              </div>
              <div class="ml-[8px] text-xs">审批配置</div>
            </div>
          </Button>
          <Button
            class="add-button !ml-[8px] !border-none !bg-(--info-color) !py-[4px]"
            @click="openApprovalListDialog"
            v-if="!AppStore.isMobile"
          >
            <div class="flex items-center">
              <div
                class="flex h-[16px] w-[16px] items-center justify-center rounded-full bg-(--fill-dark) text-base font-normal"
              >
                <el-icon :size="12"><Tickets /></el-icon>
              </div>
              <div class="ml-[8px] text-xs">审批列表</div>
            </div>
          </Button>
        </div>
      </div>
    </div>
    <div
      ref="scrollContainer"
      class="scroll-content overflow-auto"
      :class="{ 'use-vxe-loading': loading, 'pr-[24px]': !AppStore.isMobile }"
    >
      <div
        :style="{ height: `${virtualizer?.getTotalSize() || 0}px` }"
        class="relative"
      >
        <div
          v-for="virtualRow in virtualizer?.getVirtualItems() || []"
          :key="String(virtualRow.key)"
          :style="{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: `${virtualRow.size}px`,
            transform: `translateY(${virtualRow.start}px)`,
          }"
        >
          <div v-if="!AppStore.isMobile" class="mx-[12px] flex gap-[10px]">
            <KnowledgeCard
              v-for="obj in filteredList[virtualRow.index]?.items || []"
              :key="obj.id || `empty-${Math.random()}`"
              :data="obj"
            />
          </div>

          <div v-else class="mx-[12px]">
            <KnowledgeCardMobile
              v-for="obj in filteredList[virtualRow.index]?.items || []"
              :key="obj.id || `empty-${Math.random()}`"
              :data="obj"
            />
          </div>
        </div>
      </div>
    </div>
    <AddOrUpdateDataBase v-model:visible="visible" />
    <DataBaseFileListDialog v-model:visible="isDataBaseFileListDialog" />
    <PermissionConfigDialog v-model:visible="permissionDialogVisible" />
    <KnowledgeBaseApprovalListDialog
      v-model:visible="approvalListDialogVisible"
    />
  </div>
</template>

<script setup lang="ts">
import { Lock, Tickets } from '@element-plus/icons-vue'
import { getRegDatasetList } from '@oa/api/reg-dataset'
import type { DatasetRecord } from '@oa/api/reg-dataset/types'
import { useAppStore, useDataBaseStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { useVirtualizer } from '@tanstack/vue-virtual'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Input } from '@monorepo/ui'

import AddOrUpdateDataBase from './AddOrUpdateDataBase.vue'
import DataBaseFileListDialog from './DataBaseFileListDialog.vue'
import KnowledgeBaseApprovalListDialog from './KnowledgeBaseApprovalListDialog.vue'
import KnowledgeCard from './KnowledgeCard.vue'
import KnowledgeCardMobile from './KnowledgeCardMobile.vue'
import PermissionConfigDialog from './PermissionConfigDialog.vue'

const DataBaseStore = useDataBaseStore()
const AppStore = useAppStore()

const container = ref<HTMLElement>()
const { width, height } = useElementSize(container)

const scrollContainer = ref<HTMLElement>()

const domWidth = ref(534)

const lineSize = computed(() =>
  Math.max(1, Math.floor(width.value / domWidth.value))
)

const search = ref('')

// 先定义基础数据
const tableList = ref<any[]>([])

const searchList = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  if (!keyword) return tableList.value

  return tableList.value.filter((item) =>
    PinyinMatch.match(String(item.name || '').toLowerCase(), keyword)
  )
})

const filteredList = computed(() => {
  const list = searchList.value.reduce((acc, item: DatasetRecord, index) => {
    const lineIndex = Math.floor(index / lineSize.value)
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

const loading = ref(false)

// 直接使用 useVirtualizer，不需要包装在 computed 中
const virtualizer = useVirtualizer({
  get count() {
    return filteredList.value.length
  },
  getScrollElement: () => scrollContainer.value || null,
  estimateSize: () => (AppStore.isMobile ? 180 : 198),
  overscan: 2,
})

// 页面已关闭
const isPageClosed = ref(false)

const getList = async (showLoading = false) => {
  if (isDataBaseFileListDialog.value || isPageClosed.value) {
    return
  }
  if (showLoading) {
    loading.value = true
  }

  try {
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

    // 检查是否需要继续轮询
    const isInit = res.info.records.find((item) => item.initStatus == 0)
    const isProgress = res.info.records.find(
      (item) => item.progress > 0 && item.progress < 1
    )

    if (isInit || isProgress) {
      setTimeout(() => {
        getList()
      }, 3000)
    }
  } catch (error) {
    console.error('获取数据失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  isPageClosed.value = false

  // 等待 DOM 渲染完成
  await nextTick()

  // 等待容器有实际尺寸
  const waitForContainer = () => {
    return new Promise((resolve) => {
      const check = () => {
        if (container.value && height.value > 0) {
          resolve(true)
        } else {
          setTimeout(check, 50)
        }
      }
      check()
    })
  }

  await waitForContainer()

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

const permissionDialogVisible = ref(false)
const openPermissionConfig = () => {
  permissionDialogVisible.value = true
}

const approvalListDialogVisible = ref(false)
const openApprovalListDialog = () => {
  approvalListDialogVisible.value = true
}

watch(
  () => DataBaseStore.taskId,
  (taskId) => {
    if (taskId) {
      approvalListDialogVisible.value = true
    }
  },
  { immediate: true }
)
</script>

<style scoped lang="scss">
.database-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.header {
  flex-shrink: 0;
}

.scroll-content {
  flex: 1;
  min-height: 0; // 确保 flex item 可以缩小
}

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
