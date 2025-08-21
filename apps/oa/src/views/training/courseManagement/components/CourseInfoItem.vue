<template>
  <div
    class="relative mt-2 flex h-[98px] w-[260px] flex-col overflow-hidden rounded-lg border-[2px] border-(--border-dark) p-2"
  >
    <div class="absolute -top-[1px] -left-[1px]" v-if="!item.subId">
      <SvgIcon icon-class="new" size="24" />
    </div>
    <div class="flex flex-1 flex-col overflow-hidden text-(--text-primary)">
      <div class="flex min-h-[30px] items-center">
        <div class="ml-[2px]">{{ index + 1 + '、' }}</div>
        <div
          class="mr-1 max-h-[44px] min-h-[20px] flex-1 overflow-auto rounded px-1 text-ellipsis transition-all duration-200 outline-none"
          :class="{
            'border border-(--primary-color) bg-(--primary-color-9)':
              titleFocused,
          }"
          :contenteditable="!readonly"
          @focus="handleTitleFocus"
          @blur="handleBlur($event)"
          @keydown="handleTitleKeydown"
        >
          {{ item.srcName }}
        </div>
        <SvgIcon
          v-if="getFormat(item.srcName)"
          :icon-class="getFormat(item.srcName)"
          size="16"
        />
      </div>
    </div>
    <div class="mt-2 flex h-[24px] items-center justify-end">
      <Popconfirm
        title="确定删除该课程吗？"
        :icon="Warning"
        icon-color="var(--error-color)"
        @confirm="deleteCourse(item.fileKey)"
        v-if="!readonly"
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

import { PropType, ref } from 'vue'

import { Button, Popconfirm } from '@monorepo/ui'

import { CourseUploadRes } from '@/api/course'

const props = defineProps({
  item: {
    type: Object as PropType<CourseUploadRes>,
    default: () => ({}),
  },
  index: {
    type: Number,
    default: 0,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
})

// 焦点状态
const titleFocused = ref(false)
const contentFocused = ref(false)

const emit = defineEmits(['deleteCourse', 'updateCourse'])

const getFormat = (srcName: string) => {
  const format = srcName.split('.').pop() || ''
  const formatList = ['video', 'ppt', 'pdf', 'docx', 'excel']
  if (format === 'mp4') {
    return 'video'
  } else if (format === 'pptx' || format === 'ppt') {
    return 'ppt'
  } else if (format === 'docx' || format === 'doc') {
    return 'docx'
  } else if (format === 'xlsx' || format === 'xls') {
    return 'excel'
  } else if (format === 'pdf') {
    return 'pdf'
  } else if (
    [
      'mp3',
      'wav',
      'flac',
      'ogg',
      'm4a',
      'aac',
      'wma',
      'opus',
      'alac',
      'amr',
      'aiff',
      'pcm',
    ].includes(format)
  ) {
    return 'audio'
  } else {
    return ''
  }
}

const deleteCourse = (fileKey: string) => {
  emit('deleteCourse', fileKey)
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

const handleBlur = (e: Event) => {
  titleFocused.value = false
  contentFocused.value = false
  const target = e.target as HTMLElement
  const newText = target.textContent || target.innerText || ''
  if (newText !== props.item.srcName) {
    emit('updateCourse', {
      ...props.item,
      srcName: newText,
    })
  }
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
