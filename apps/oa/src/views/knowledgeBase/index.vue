<template>
  <div class="knowledge-base-container text-sm">
    <Tabs v-model="activeTab" class="h-full">
      <TabPane label="知识库" name="knowledgeBase" class="h-full">
        <DataBase class="p-[8px]" />
      </TabPane>
      <TabPane label="聊天" name="chat" class="h-full">
        <ChatPanel class="p-[8px]" v-if="activeTab === 'chat'" />
      </TabPane>
      <TabPane label="搜索" name="search" class="h-full">
        <SearchView class="p-[8px]" />
      </TabPane>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { onBeforeMount, ref } from 'vue'

import { TabPane, Tabs } from '@monorepo/ui'

import { queryRagAssistantId } from '@/api/reg-dataset'
import { getUserSelectList } from '@/api/sat-basic/UserModel'
import { useDataBaseStore } from '@/store'

import ChatPanel from './components/ChatPanel.vue'
import DataBase from './components/DataBase.vue'
import SearchView from './components/SearchView.vue'

const DBStore = useDataBaseStore()

const activeTab = ref('knowledgeBase')

/**
 * 获取用户下拉列表
 */
const userSelectList = async () => {
  const res = await getUserSelectList()
  if (res.status) {
    DBStore.setUserSelect(res.info)
  }
}

/**
 * 查询聊天助手ID
 */
const getQueryRagAssistantId = async () => {
  const res = await queryRagAssistantId()
  if (res.status) {
    DBStore.setChatId(res.info)
  }
}

onBeforeMount(() => {
  userSelectList()
  getQueryRagAssistantId()
})
</script>

<style scoped lang="scss">
.knowledge-base-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 4px;
  background-color: var(--fill-dark);
  border-radius: var(--tab-radius);
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
}
</style>
