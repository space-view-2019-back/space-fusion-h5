<template>
  <div
    v-if="data.id"
    class="course-card group relative flex h-[180px] w-full flex-col rounded-[8px] border border-(--border-dark) bg-(--fill-dark) p-[16px] shadow-sm transition-all duration-200 hover:shadow-md"
    :class="{
      'readonly-hover mt-[4px] cursor-pointer':
        type === 'trainingCenter' || type === 'courseCenter',
      'mt-[4px]': type === 'courseManagement',
    }"
  >
    <div
      class="absolute top-0 right-0"
      v-if="type === 'courseCenter' || type === 'trainingCenter'"
    >
      <svg-icon
        :icon-class="data.studyStatus === 0 ? 'ing' : 'end'"
        size="48"
        :color="
          data.studyStatus === 0
            ? 'var(--icon-primary)'
            : 'var(--success-color)'
        "
      />
    </div>
    <!-- 课程标题 -->
    <div class="relative mb-[12px] line-clamp-2 overflow-hidden text-base">
      {{ data.title }}
    </div>

    <!-- 分类信息 -->
    <div class="mt-[8px] mb-[8px] flex items-center gap-[8px] text-sm">
      <span>分类：</span>
      <Tag type="primary" size="small" effect="plain">
        {{ categoryName }}
      </Tag>
    </div>

    <!-- 创建者信息 -->
    <div class="mb-[12px] flex items-center gap-[8px] text-sm">
      <span>创建者：</span>
      <div class="flex items-center gap-[6px]">
        <img
          v-if="data.creatInfo?.avatar"
          :src="data.creatInfo?.avatar"
          class="h-[20px] w-[20px] rounded-full"
        />
        <span>{{ data?.creatInfo?.nickname }}</span>
      </div>
    </div>

    <!-- 时间信息 -->
    <div class="mt-auto flex items-center justify-between">
      <div>时间：{{ data.createdAt }}</div>
      <div
        class="inline-flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100"
        :class="isMobile ? 'opacity-100' : 'opacity-0'"
        v-if="type === 'courseManagement'"
      >
        <Button
          type="info"
          size="small"
          link
          @click.stop="handleEdit"
          :loading="data.loading"
        >
          <svg-icon icon-class="edit" size="16" color="var(--primary-color)" />
        </Button>

        <Popconfirm
          :title="`确认删除【${data.title}】吗？`"
          @confirm="delConfirm"
        >
          <template #reference>
            <Button v-auth="['删除课程', route]" type="info" size="small" link>
              <svg-icon
                icon-class="remove"
                size="16"
                color="var(--error-color)"
              />
            </Button>
          </template>
        </Popconfirm>
      </div>
    </div>

    <!-- 操作按钮 -->
  </div>
  <!-- 空占位卡片 -->
  <div v-else class="h-[180px] w-full p-[16px]"></div>
</template>

<script setup lang="ts">
import type { BCourse } from '@oa/api/course'
import { useAppStore } from '@oa/store'

import { computed, PropType } from 'vue'

import { useRoute } from 'vue-router'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Popconfirm, Tag } from '@monorepo/ui'

const appStore = useAppStore()
const isMobile = computed(() => appStore.isMobile)

const props = defineProps({
  data: {
    type: Object as PropType<BCourse & { loading?: boolean }>,
    required: true,
  },
  type: {
    type: String as PropType<
      'trainingCenter' | 'courseManagement' | 'courseCenter'
    >,
    default: 'trainingCenter',
  },
  courseClassifyMap: {
    type: Object as PropType<Record<string, string>>,
    default: () => ({}),
  },
})

const route = useRoute()

// 计算分类名称
const categoryName = computed(() => {
  return props.courseClassifyMap[props.data.categoryId!] || '-'
})

// 定义事件
const emit = defineEmits<{
  edit: [data: BCourse]
  delete: [data: BCourse]
}>()

const delConfirm = () => {
  emit('delete', props.data)
}

const handleEdit = () => {
  console.log(props.data)
  emit('edit', props.data)
}
</script>

<style scoped lang="scss">
.readonly-hover:hover {
  transform: translateY(-4px);
  background-color: var(--fill-darker);
}
</style>
