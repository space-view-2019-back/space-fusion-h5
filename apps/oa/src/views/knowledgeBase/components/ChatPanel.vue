<template>
  <div class="relative flex h-full" :class="{ 'flex-col': AppStore.isMobile }">
    <!-- 会话列表 -->
    <ConversationList
      :conversations="conversations"
      :selected-id="selectedId"
      @add="handleAdd"
      @select="handleSelect"
      @delete="chatAssistantSessionList"
      v-if="!AppStore.isMobile"
    />

    <div
      v-else
      class="relative flex items-center min-h-[20px] rounded-[8px] border border-(--border-dark) px-[10px] py-[5px]"
    >
      <div
        class="absolute top-[50%] left-[10px] h-[20px] w-[20px] -translate-y-[50%]"
        @click="conversationDrawerVisible = true"
      >
        <svg-icon
          icon-class="clock"
          size="20"
          color="var(--icon-primary)"
          class="mr-[12px]"
        />
      </div>
      <div
        class="mx-auto w-[calc(100%-60px)] overflow-hidden text-center text-ellipsis whitespace-nowrap"
      >
        {{ conversations.find((item) => item.id === selectedId)?.title }}
      </div>

      <div
        class="absolute top-[50%] right-[10px] h-[20px] w-[20px] -translate-y-[50%]"
        @click="handleAdd"
      >
        <svg-icon
          icon-class="chat"
          size="14"
          color="var(--icon-primary)"
          class="mr-[12px]"
        />
      </div>
    </div>

    <!-- 聊天窗口 -->
    <div
      class="h-full flex-1"
      :class="{ '!h-[calc(100%-40px)]': AppStore.isMobile }"
    >
      <Chat
        v-if="selectedId"
        :selectedId="selectedId"
        :msgs="currentChat?.messages || []"
        @send-message="handleSendMessage"
        @refresh="handleRefresh"
        ref="chatRef"
        :class="{ '!px-0': AppStore.isMobile }"
      />
      <div v-else class="flex h-full items-center justify-center text-gray-400">
        请新增一个会话
      </div>
    </div>

    <!-- Drawer -->
    <Drawer
      v-model="conversationDrawerVisible"
      direction="ltr"
      :modal="true"
      size="300px"
      :with-header="false"
    >
      <ConversationList
        :conversations="conversations"
        :selected-id="selectedId"
        class="!mr-0 !p-0"
        @add="handleAdd"
        @select="handleSelect"
        @delete="chatAssistantSessionList"
      />
    </Drawer>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Drawer } from '@monorepo/ui'

import {
  chatAssistantCompletionStream,
  createChatAssistantSession,
  getChatAssistantSessionList,
  getChatAssistantSessionListAndLocalChatRecord,
  updateChatAssistantSession,
} from '@oa/api/reg-dataset'
import type {
  createChatAssistantSessionRES,
  MessagesList,
} from '@oa/api/reg-dataset/types'
import { useAppStore, useDataBaseStore, useUserStore } from '@oa/store'

import { getRelativeDay } from '../utils/index'
import Chat from './Chat.vue'
import ConversationList from './ConversationList.vue'

const DBStore = useDataBaseStore()
const User = useUserStore()
const AppStore = useAppStore()

const conversations = ref<createChatAssistantSessionRES[]>([])
const selectedId = ref(conversations.value[0]?.id || '')

const conversationDrawerVisible = ref(false)

async function handleAdd() {
  if (!DBStore.chatId || !User.userInfo?.userId) {
    return
  }
  conversationDrawerVisible.value = false
  // 如果当前新创建的会话则不创建
  if (conversations.value.length) {
    const firstChat = conversations.value[0]
    if (firstChat?.messages.length == 1) {
      // @ts-ignore
      const day = getRelativeDay(conversations.value[0].create_time)
      if (day == '今天') {
        // @ts-ignore
        setCurrentChat(firstChat)
        return
      }
    }
  }

  const res = await createChatAssistantSession(DBStore.chatId, {
    name: '新会话',
    user_id: User.userInfo?.userId,
  })
  if (res.status) {
    selectedId.value = ''
  }

  await chatAssistantSessionList()
}

const currentChat = ref<createChatAssistantSessionRES>()
async function chatAssistantSessionList() {
  if (!User.userInfo?.userId || !DBStore.chatId)
    return setTimeout(() => {
      chatAssistantSessionList()
    }, 100)
  const res = await getChatAssistantSessionListAndLocalChatRecord({
    page: 1,
    pageSize: 10000,
    userId: User.userInfo?.userId,
    chatId: DBStore.chatId,
  })
  if (res.status) {
    // @ts-ignore
    res.info.forEach((item) => {
      const result: any = []
      item.messagesList.forEach((j) => {
        if (j.questionContent) {
          result.push({
            content: j.questionContent,
            createTime: j.createTime,
            id: j.id,
            isEnd: true,
            isHover: false,
            chatOutId: j.chatOutId,
            sessionOutId: j.sessionOutId,
            role: 'user',
          })
        }
        result.push({ ...j, role: 'ai' })
      })
      item.messagesList = result
    })

    conversations.value = res.info.map((item) => ({
      title: item.name,
      ...item,
      messages:
        item.messagesList?.map((item: any) => {
          try {
            if (item.answerJson) {
              return {
                ...JSON.parse(item.answerJson),
                ...item,
              }
            }
            return item
          } catch (error) {
            console.log(error)
          }
        }) || [],
    }))

    if (!conversations.value.length) {
      selectedId.value = ''
      return
    }

    if (!selectedId.value) {
      selectedId.value = conversations.value[0]?.id || ''
      if (selectedId.value && conversations.value[0]) {
        setCurrentChat(conversations.value[0])
      }
    }
  }
}

const setCurrentChat = (chat: createChatAssistantSessionRES) => {
  chat.messages = chat.messages?.map((item) => ({
    ...item,
    id: Date.now() + Math.ceil(Math.random() * 100000) + '',
    isEnd: typeof item.isEnd === 'boolean' ? item.isEnd : true,
    content: item.answer || item.content || '',
    reference: Array.isArray(item.reference)
      ? {
          // @ts-ignore
          chunks: item.reference.map((item) => item),
          // @ts-ignore
          doc_aggs: item.reference
            .filter(
              (ref, index, self) =>
                index ===
                self.findIndex((r) => r.document_name === ref.document_name)
            )
            .map((ref) => ({
              doc_name: ref.document_name,
              doc_id: ref.document_id,
            })),
        }
      : item.reference,
  }))

  currentChat.value = chat
  selectedId.value = chat.id
  const scrollToBottom = () => {
    if (chatRef.value) {
      chatRef.value?.scrollToBottom()
    } else {
      return nextTick(() => {
        scrollToBottom()
      })
    }
  }
  scrollToBottom()
}

onMounted(() => {
  chatAssistantSessionList()
})

function handleSelect(id: string) {
  conversationDrawerVisible.value = false
  setCurrentChat(
    conversations.value.find(
      (item) => item.id === id
    ) as unknown as createChatAssistantSessionRES
  )
}

const chatRef = ref<InstanceType<typeof Chat>>()

const __session_id = ref('')
const getSessionChat = (): createChatAssistantSessionRES | undefined => {
  if (!__session_id.value) return
  const index = conversations.value.findIndex(
    (item) => item.id === __session_id.value
  )
  return conversations.value[index] as unknown as createChatAssistantSessionRES
}

async function handleSendMessage(content: string) {
  if (!selectedId.value || !User.userInfo?.userId) return
  chatRef.value?.scrollToBottom()

  // 如果是第一次提问更改会话标题
  if (currentChat.value?.messages.length === 1) {
    const res = await updateChatAssistantSession(
      DBStore.chatId,
      selectedId.value,
      {
        name: content,
        user_id: User.userInfo?.userId,
      }
    )

    if (res.status) {
      // 更新列表
      await chatAssistantSessionList()
    }
  }

  // 添加用户消息
  currentChat.value?.messages.push({
    id: Date.now() + Math.ceil(Math.random() * 100000) + '',
    role: 'user',
    content: content,
    isHover: false,
    isEnd: true,
  })

  // 新增空信息
  currentChat.value?.messages.push({
    id: Date.now() + Math.ceil(Math.random() * 100000) + '',
    role: 'ai',
    content: '',
    isHover: false,
    isEnd: false,
  })

  __session_id.value = selectedId.value
  const sessionChat = getSessionChat()
  if (!sessionChat || !currentChat.value) return
  sessionChat.messages = [...currentChat.value.messages]
  const res = await chatAssistantCompletionStream(
    DBStore.chatId,
    {
      question: content,
      stream: true,
      session_id: selectedId.value,
      user_id: User.userInfo?.userId,
    },
    {
      onMessage: (response) => {
        if (!sessionChat) return
        try {
          if (response.data) {
            const { code, data } = response.data

            if (code === 0 && typeof data === 'object') {
              // 获取回答内容，去除 <think> 标签
              const answer = data.answer
              // 判断最后一个消息是否结束
              const lastMessage =
                sessionChat.messages[sessionChat.messages.length - 1]
              if (lastMessage?.isEnd) {
                sessionChat?.messages.push({
                  id: Date.now() + Math.ceil(Math.random() * 100000) + '',
                  role: 'ai',
                  content: answer,
                  isHover: false,
                  isEnd: false,
                  ...data,
                })
              } else if (lastMessage && sessionChat) {
                // lastMessage.content = answer
                // sessionChat.messages[sessionChat.messages.length - 1] =
                //   lastMessage
                sessionChat.messages[sessionChat.messages.length - 1] = {
                  ...lastMessage,
                  content: answer,
                  ...data,
                }

                // 触发响应式
                if (currentChat.value?.id === sessionChat.id) {
                  currentChat.value.messages = [...sessionChat.messages]
                }
                chatRef.value?.scrollToBottom()
              }

              // 处理参考资料
              if (data.reference && data.reference.chunks) {
                console.log('参考资料:', data.reference.chunks)
              }
            } else if (typeof data === 'boolean' && sessionChat) {
              __session_id.value = ''
              sessionChat.messages[sessionChat.messages.length - 1].isEnd = true
              // 触发响应式
              // 触发响应式
              if (currentChat.value?.id === sessionChat.id) {
                currentChat.value.messages = [...sessionChat.messages]
              }
              chatRef.value?.scrollToBottom()
            }
          }
        } catch (error) {
          __session_id.value = ''
          if (currentChat.value) {
            sessionChat.messages[sessionChat.messages.length - 1].isEnd = true

            // 触发响应式
            if (currentChat.value?.id === sessionChat.id) {
              currentChat.value.messages = [...sessionChat.messages]
            }
            chatRef.value?.scrollToBottom()
          }
        } finally {
          const index = conversations.value.findIndex(
            (item) => item.id === selectedId.value
          )
          if (sessionChat) {
            const index = conversations.value.findIndex(
              (item) => item.id === sessionChat.id
            )
            if (index !== -1) {
              // @ts-ignore
              conversations.value[index] = {
                ...sessionChat,
                title: conversations.value[index].title,
              }
            }
          }
        }
      },
      onOpen: () => {
        console.log('连接已成功建立')
      },
      onError: (error) => {
        console.error('连接错误:', error)
      },
    }
  )

  console.log(res, 'res')
}

function handleRefresh({
  msg,
  index,
}: {
  msg: createChatAssistantSessionRES
  index: number
}) {
  if (!index || !currentChat.value) return

  if (
    !currentChat.value.messages[currentChat.value.messages.length - 1].isEnd
  ) {
    return
  }

  if (msg.role == 'user') {
    // @ts-ignore
    handleSendMessage(msg.content)
    return
  }

  const content = currentChat.value?.messages[index - 1].content
  handleSendMessage(content)
}
</script>

<style scoped></style>
