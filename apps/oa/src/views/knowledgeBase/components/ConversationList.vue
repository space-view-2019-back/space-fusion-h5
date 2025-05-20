<template>
  <div class="flex h-full w-[240px] flex-col rounded-[12px] bg-(--fill-light)">
    <!-- 顶部：标题和新增按钮 -->
    <div class="flex items-center justify-between p-4">
      <span class="text-base font-bold">会话列表</span>
      <button
        @click="addConversation"
        class="flex h-8 w-8 items-center justify-center rounded-full"
      >
        <Button text circle>
          <span class="text-2xl">+</span>
        </Button>
      </button>
    </div>
    <!-- 会话列表 -->
    <ul class="flex-1 overflow-y-auto !p-[8px]">
      <li
        v-for="item in conversations"
        :key="item.id + item.title"
        @click="selectConversation(item.id)"
        :class="[
          '!mb-[4px] flex h-[40px] cursor-pointer items-center justify-between rounded-[4px] !pr-[10px] !pl-[32px] leading-[40px] select-none',
          selectedId == item.id
            ? 'bg-(--form-border)'
            : 'hover:bg-(--form-border)',
        ]"
      >
        <span class="truncate">{{ item.title }}</span>

        <Button text circle @click.stop="deleteConversation(item.id)">
          <svg-icon icon-class="remove" size="16" color="var(--error-color)" />
        </Button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { SvgIcon } from '@monorepo/svgIcon'
import { Button } from '@monorepo/ui'

import { deleteChatAssistantSessions } from '@/api/reg-dataset'
import { useDataBaseStore } from '@/store'

const props = defineProps<{
  conversations: { id: string; title: string }[]
  selectedId: string
}>()
const emits = defineEmits(['add', 'select', 'delete'])

const DBStore = useDataBaseStore()

function addConversation() {
  emits('add')
}
function selectConversation(id: string) {
  emits('select', id)
}
async function deleteConversation(id: string) {
  const res = await deleteChatAssistantSessions(DBStore.chatId, { ids: [id] })
  if (res.status) {
    emits('delete')
  }
}
</script>

<style scoped></style>
