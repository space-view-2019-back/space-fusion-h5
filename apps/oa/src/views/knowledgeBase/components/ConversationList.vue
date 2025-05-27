<template>
  <div
    class="mr-[10px] flex h-full w-[256px] flex-col rounded-[12px] px-[8px] py-[12px]"
  >
    <!-- 顶部：标题和新增按钮 -->
    <div class="mb-[8px] flex items-center justify-between px-[4px] py-[12px]">
      <span class="text-base">会话列表</span>
      <button
        @click="addConversation"
        class="flex h-8 w-8 items-center justify-center rounded-full"
      >
        <Button
          circle
          class="!h-[24px] !border-none !bg-(--info-color) !p-[5px] font-bold"
        >
          <span class="text-[20px]">+</span>
        </Button>
      </button>
    </div>

    <!-- 会话列表 -->
    <div class="max-h-[50%] overflow-y-auto">
      <div v-for="key in Object.keys(groupedConversations)" :key="key">
        <div class="mb-[4px] flex h-[40px] items-center px-[4px]">
          <svg-icon icon-class="chat" size="14" color="var(--icon-primary)" />
          <span class="ml-[8px]">{{ getRelativeDay(key) }}</span>
        </div>

        <ul class="flex-1 overflow-y-auto !p-[8px]">
          <li
            v-for="item in groupedConversations[key]"
            :key="item.id + item.title"
            @click="selectConversation(item.id)"
            @mouseenter="handleMouseEnter(item)"
            @mouseleave="handleMouseLeave(item)"
            :class="[
              '!mb-[4px] flex h-[40px] cursor-pointer items-center justify-between rounded-[8px] !pr-[10px] !pl-[32px] leading-[40px] select-none',
              selectedId == item.id
                ? 'bg-(--fill-light)'
                : 'hover:bg-(--fill-light)',
            ]"
          >
            <div>
              <div
                class="w-[150px] overflow-hidden leading-[19px] text-ellipsis whitespace-nowrap"
              >
                {{ item.title }}
              </div>
            </div>
            <Button
              text
              circle
              @click.stop="deleteConversation(item.id)"
              class="remove-btn"
              :class="{
                'opacity-0': !hoverMap[item.id],
                'opacity-100': hoverMap[item.id],
              }"
            >
              <svg-icon
                icon-class="remove"
                size="16"
                color="var(--icon-primary)"
              />
            </Button>
          </li>
        </ul>
      </div>
    </div>

    <!-- 知识库列表 -->
    <DataBaseTree
      class="!h-1/2 max-h-[50%] overflow-y-auto"
      @check-nodes="handleCheckNodes"
      @set-check-nodes="setCheckNodes"
      local="server"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, defineEmits, onMounted, ref, watch } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button } from '@monorepo/ui'

import {
  deleteChatAssistantSessions,
  updateChatAssistantDataset,
} from '@/api/reg-dataset'
import { useDataBaseStore } from '@/store'

import { getRelativeDay } from '../utils/index'
import DataBaseTree from './DataBaseTree.vue'

const props = defineProps<{
  conversations: { id: string; title: string; create_time: string }[]
  selectedId: string
}>()
const emits = defineEmits(['add', 'select', 'delete'])

const DBStore = useDataBaseStore()
const DataBaseStore = useDataBaseStore()

const hoverMap = ref<Record<string, boolean>>({})

const groupedConversations = computed(() => {
  // 将时间戳转换为日期并分组
  const groupedByDay: any = {}

  props.conversations.forEach((item) => {
    // 转换时间戳为日期对象
    const timestamp = parseInt(item.create_time)
    const date = new Date(timestamp)

    // 获取年-月-日格式的日期字符串
    const dayKey = date.toISOString().split('T')[0]

    // 如果该日期还没有分组，创建一个新数组
    if (!groupedByDay[dayKey]) {
      groupedByDay[dayKey] = []
    }

    // 将当前项添加到对应日期的分组中
    groupedByDay[dayKey].push({
      ...item,
      readable_date: date.toLocaleString('zh-CN'),
    })
  })

  console.log(groupedByDay, 'groupedByDay')

  return groupedByDay
})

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

const checkedNodes = ref<any[]>([])

const dataBaseList = computed(() => {
  const ids = checkedNodes.value.map((item) => item.id)

  return DataBaseStore.availableDataBaseList.filter((item) =>
    ids.includes(item.id)
  )
})

const setCheckNodes = (nodes: any) => {
  checkedNodes.value = nodes
  DataBaseStore.setCheckedDataIdList(nodes.map((item: any) => item.id))
}

const handleCheckNodes = async (nodes: any) => {
  setCheckNodes(nodes)
  if (!DBStore.chatId) {
    return
  }
  if (dataBaseList.value.length > 0) {
    await updateChatAssistantDataset({
      datasetOutIds: dataBaseList.value.map((item) => item.id),
      chatOutId: DBStore.chatId,
    })
  } else {
    await updateChatAssistantDataset({
      // @ts-ignore
      datasetOutIds: null,
      chatOutId: DBStore.chatId,
    })
  }
}

const handleMouseEnter = (item: any) => {
  hoverMap.value[item.id] = true
}
const handleMouseLeave = (item: any) => {
  hoverMap.value[item.id] = false
}
</script>

<style scoped lang="scss">
.remove-btn {
  &:hover {
    background-color: var(--border-dark) !important;
  }
}
</style>
