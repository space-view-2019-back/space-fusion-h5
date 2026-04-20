<template>
  <div class="knowledge-base-container text-sm">
    <Tabs v-model="activeTab" class="h-full" @tab-change="handleTabChange">
      <TabPane label="知识库" name="knowledgeBase" class="h-full">
        <DataBase class="py-[12px]" />
      </TabPane>
      <TabPane label="聊天" name="chat" class="h-full">
        <ChatPanel class="p-[12px]" />
      </TabPane>
      <TabPane label="搜索" name="search" class="h-full">
        <SearchView class="p-[12px]" />
      </TabPane>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { getUserSelectList } from '@common/api/sat-basic/UserModel'
import {
  getAvailableRegDatasetList,
  queryRagAssistantId,
} from '@oa/api/reg-dataset'
import { useDataBaseStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'

import { onBeforeMount, onBeforeUnmount, ref } from 'vue'

import { useRoute } from 'vue-router'

import { TabPane, Tabs } from '@monorepo/ui'

import ChatPanel from './components/ChatPanel.vue'
import DataBase from './components/DataBase.vue'
import SearchView from './components/SearchView.vue'

const DBStore = useDataBaseStore()

const activeTab = ref('knowledgeBase')
const route = useRoute()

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

/**
 * 获取可用的知识库列表
 */
const getAvailableDataBaseList = async () => {
  const res = await getAvailableRegDatasetList()
  if (res.status) {
    // @ts-ignore
    DBStore.setAvailableDataBaseList(res.info)
  }
}

const handleTabChange = () => {
  init()
  eventbus.$emit('tab-change', activeTab.value)
}

const init = () => {
  getAvailableDataBaseList()
}

const cleanupKnowledgeBaseUrl = () => {
  const hash = window.location.hash
  if (!hash.startsWith('#/knowledgeBase/')) {
    return
  }

  const [pathPart, queryPart] = hash.split('?')
  if (!pathPart) {
    return
  }

  const query = queryPart ? `?${queryPart}` : ''
  const cleanHash = `#/knowledgeBase${query}`
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${cleanHash}`)
}

onBeforeMount(() => {
  DBStore.setTaskId(route.params.taskId as string)
  cleanupKnowledgeBaseUrl()
  init()
  userSelectList()
  getQueryRagAssistantId()
  eventbus.$on('updateDataBaseList', () => {
    init()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('updateDataBaseList')
  eventbus.$off('tab-change')
  eventbus.$off('knowledgeBaseEdit')
  eventbus.$off('handleCurrentFolderId')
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

<style lang="scss">
.chat-content {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  line-height: 1.6;

  // 标题样式
  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    margin: 1.5em 0 0.5em;
    font-weight: 600;
    line-height: 1.25;
    color: var(--text-primary);

    &:first-child {
      margin-top: 0;
    }
  }

  h1 {
    font-size: 2em;
    border-bottom: 2px solid var(--border-dark);
    padding-bottom: 0.3em;
  }

  h2 {
    font-size: 1.5em;
    border-bottom: 1px solid var(--border-dark);
    padding-bottom: 0.3em;
  }

  h3 {
    font-size: 1.25em;
  }
  h4 {
    font-size: 1em;
  }
  h5 {
    font-size: 0.875em;
  }
  h6 {
    font-size: 0.85em;
    color: var(--text-regular);
  }

  // 段落
  p {
    margin: 1em 0;
  }

  // 链接
  a {
    color: var(--primary-color);
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  // 列表
  ul,
  ol {
    margin: 1em 0;
    padding-left: 2em;

    li {
      margin: 0.25em 0;
    }
  }

  // 代码
  code {
    padding: 0.2em 0.4em;
    font-size: 85%;
    background: rgba(175, 184, 193, 0.2);
    border-radius: 3px;
    font-family: 'SFMono-Regular', Consolas, monospace;
  }

  pre {
    overflow: auto;
    border-radius: 6px;

    code {
      padding: 0;
      background: transparent;
    }
  }

  // 引用
  blockquote {
    margin: 1em 0;
    padding: 0 1em;
    color: var(--text-regular);
    border-left: 0.25em solid var(--border-lighter);
    background: var(--fill-light);
  }

  // 表格
  table {
    border-collapse: collapse;
    margin: 1em 0;
    width: 100%;

    th,
    td {
      padding: 8px 12px;
      border: 1px solid var(--form-border);
      text-align: left;
    }

    th {
      font-weight: 600;
      background: var(--fill-light);
    }

    tr:nth-child(even) {
      background: var(--fill-light);
    }
  }

  // 分割线
  hr {
    height: 2px;
    margin: 24px 0;
    background: var(--border-dark);
    border: 0;
  }

  // 图片
  img {
    max-width: 100%;
    height: auto;
    border-radius: 4px;
  }

  // 强调
  strong {
    font-weight: 600;
  }
  em {
    font-style: italic;
  }
  del {
    text-decoration: line-through;
  }

  // 响应式
  @media (max-width: 768px) {
    padding: 15px;

    h1 {
      font-size: 1.8em;
    }
    h2 {
      font-size: 1.4em;
    }

    table {
      font-size: 14px;
    }
  }
}
</style>
