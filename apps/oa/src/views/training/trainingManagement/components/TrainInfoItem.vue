<template>
  <div
    class="flex h-[200px] w-[230px] flex-col rounded-lg border-[2px] border-(--border-dark) p-2"
  >
    <div class="flex flex-1 flex-col overflow-hidden text-(--text-primary)">
      <div class="flex min-h-[30px] items-center">
        <div class="font-bold">{{ item.index + '、' }}</div>
        <div
          class="min-h-[20px] flex-1 rounded px-1 transition-all duration-200 outline-none"
          :class="{
            'border border-(--primary-color) bg-(--primary-color-9)':
              titleFocused,
          }"
          contenteditable="true"
          @focus="handleTitleFocus"
          @blur="handleBlur($event, 'title')"
          @keydown="handleTitleKeydown"
        >
          {{ item.title }}
        </div>
      </div>
      <div>内容：</div>
      <div
        class="flex-1 overflow-auto rounded px-1 break-all transition-all duration-200 outline-none"
        :class="{
          'border border-(--primary-color) bg-(--primary-color-9)':
            contentFocused,
        }"
        contenteditable="true"
        @focus="handleContentFocus"
        @blur="handleBlur($event, 'content')"
      >
        {{ item.content }}
      </div>
    </div>
    <div class="mt-2 flex h-[24px] items-center">
      <div class="flex-1 text-center">{{ item.time }}</div>
      <Popconfirm
        title="确定删除该课程吗？"
        :icon="Warning"
        icon-color="var(--error-color)"
        @confirm="deleteCourse(item.id)"
      >
        <template #reference>
          <Button link type="danger" :icon="Delete" />
        </template>
      </Popconfirm>
    </div>
  </div>
</template>
<script setup lang="ts">
import { Delete, Warning } from '@element-plus/icons-vue'

import { nextTick, reactive, ref, watch } from 'vue'

import { Button, Popconfirm } from '@monorepo/ui'

const props = defineProps({
  item: {
    type: Object,
    default: () => ({}),
  },
})

// 焦点状态
const titleFocused = ref(false)
const contentFocused = ref(false)

const emit = defineEmits(['deleteCourse', 'updateCourse'])

const deleteCourse = (id: string) => {
  emit('deleteCourse', id)
}

// 标题编辑处理
const handleTitleFocus = () => {
  titleFocused.value = true
}

// 处理标题编辑的键盘事件（回车键保存）
const handleTitleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    ;(e.target as HTMLElement).blur()
  }
}

const handleBlur = (e: Event, key: 'title' | 'content') => {
  titleFocused.value = false
  contentFocused.value = false
  const target = e.target as HTMLElement
  const newText = target.textContent || target.innerText || ''
  if (newText !== props.item[key]) {
    emit('updateCourse', {
      ...props.item,
      [key]: newText,
    })
  }
}

// 内容编辑处理
const handleContentFocus = () => {
  contentFocused.value = true
}
</script>
<style scoped lang="scss">
// 确保可编辑区域有合适的最小高度和样式
[contenteditable='true'] {
  min-height: 20px;
  word-wrap: break-word;
  cursor: text;

  &:focus {
    outline: none;
  }

  &:empty:before {
    content: attr(placeholder);
    color: var(--el-text-color-placeholder);
    pointer-events: none;
  }

  &:hover {
    background-color: var(--el-fill-color-lighter);
  }
}
</style>
