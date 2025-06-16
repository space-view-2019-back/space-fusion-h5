<template>
  <div class="flex h-full flex-col overflow-hidden">
    <SearchRecordBar v-model:searchForm="searchForm" />
    <RecordList :search-form="searchForm" />

    <!-- 使用 v-if 条件渲染 -->
    <RecordDialog v-if="!isMobile" />
    <RecordDialogMobile v-else />

    <RecordingDialog />

    <!-- 会议选择对话框 -->
    <MeetingSelectDialog />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

import { getUserSelectList } from '@/api/sat-basic/UserModel'
import { useMeetingSystemStore } from '@/store'
import { useAppStore } from '@/store'

import MeetingSelectDialog from './components/MeetingSelectDialog.vue'
import RecordDialog from './components/RecordDialog.vue'
import RecordDialogMobile from './components/RecordDialogMobile.vue'
import RecordingDialog from './components/RecordingDialog.vue'
import RecordList from './components/RecordList.vue'
import SearchRecordBar from './components/SearchRecordBar.vue'

const appStore = useAppStore()

const isMobile = computed(() => appStore.isMobile)

/**
 * 搜索条件
 */
const searchForm = ref<{
  name: string
  date: string[]
}>({
  name: '',
  date: [],
})

/**
 * 获取所有用户
 */
const getAllUser = async () => {
  const { status, info } = await getUserSelectList()
  if (status) {
    useMeetingSystemStore().setUserSelect(info)
  }
}
onMounted(() => {
  getAllUser()
})
</script>

<style lang="scss" scoped>
.room-management-search-table {
  border: 1px solid var(--border-dark);
  border-top: 0;
}

.scroller {
  height: 100%;
  width: 100%;
}
</style>
