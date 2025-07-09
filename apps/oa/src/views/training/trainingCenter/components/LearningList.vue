<template>
  <div
    class="flex h-full gap-4 overflow-hidden rounded-xl bg-(--fill-dark) p-[16px] text-sm"
  >
    <!-- 左侧正在播放的课程 -->
    <div class="flex h-full flex-1 flex-col rounded-xl bg-(--fill-light) p-4">
      <div class="flex h-[48px] items-center gap-12 px-4">
        <Button type="primary" @click="handleBack" :icon="ArrowLeft">
          <span>返回</span>
        </Button>
        <span class="text-base">
          {{ list[currentPlayIndex]?.content }}
        </span>
      </div>
      <div class="flex-1 overflow-hidden rounded-xl bg-(--fill-base) p-4"></div>
    </div>
    <!-- 右侧课程列表 -->
    <div
      class="flex h-full w-[480px] flex-col rounded-xl bg-(--fill-light) p-4"
    >
      <div class="flex h-[48px] items-center justify-between px-4">
        <div>章节速览（{{ currentPlayIndex + 1 }}/{{ list.length }}）</div>
        <div class="flex items-center gap-2">
          <span>自动连播</span>
          <Switch v-model="autoPlay" />
        </div>
      </div>
      <div class="flex-1 overflow-auto">
        <div
          v-for="(item, index) in list"
          :key="item.id"
          class="flex h-[48px] cursor-pointer items-center gap-2 px-4 text-sm"
          :class="{ 'bg-(--fill-base)': currentPlayIndex === index }"
          @click="currentPlayIndex = index"
        >
          <span>{{ item.title }}</span>
          <span class="flex-1 overflow-hidden text-ellipsis whitespace-nowrap">
            {{ item.content }}
          </span>
          <span class="ml-4 text-(--text-regular)">{{ item.duration }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ArrowLeft } from '@element-plus/icons-vue'

import { ref } from 'vue'

import { Button, Switch } from '@monorepo/ui'

import { BCourse } from '@/api/course'

const props = defineProps<{
  currentCourse: BCourse
}>()

const emit = defineEmits(['toCourse'])

const handleBack = () => {
  emit('toCourse')
}

const currentPlayIndex = ref(1)

const list = ref([
  {
    id: 1,
    title: '第一课',
    content: '会议室预定系统功能设计讨论1',
    duration: '10:00',
  },
  {
    id: 2,
    title: '第二课',
    content: '会议室预定系统功能设计讨论,会议室预定系统功能设计讨论2',
    duration: '10:00',
  },
  {
    id: 3,
    title: '第三课',
    content: '会议室预定系统功能设计讨论3',
    duration: '10:00',
  },
  {
    id: 4,
    title: '第四课',
    content: '会议室预定系统功能设计讨论4',
    duration: '10:00',
  },
])

const autoPlay = ref(false)
</script>
<style scoped lang="scss"></style>
