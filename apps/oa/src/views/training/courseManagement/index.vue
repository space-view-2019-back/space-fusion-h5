<template>
  <div class="h-full" ref="courseContainer">
    <div class="px-[12px]">
      <div class="mb-[12px] flex items-center justify-between">
        <div class="flex items-center gap-[10px]">
          <Button
            v-auth="['新增或编辑课程', route]"
            size="small"
            @click="addOrUpdateCourseDialogVisible = true"
          >
            <el-icon class="rotate-[48deg]"><CloseBold /></el-icon>
            <span class="ml-[4px]">新增课程</span>
          </Button>
          <div>
            <Input
              v-model="search"
              placeholder="输入课程名称"
              size="small"
              :prefix-icon="Search"
              clearable
            />
          </div>
          <div class="w-[100px]">
            <Cascader
              v-model="select"
              size="small"
              clearable
              placeholder="分类选择"
              :options="courseClassifyList"
              :show-all-levels="false"
              :props="{
                value: 'id',
                label: 'name',
                children: 'children',
              }"
            />
          </div>
        </div>
        <div v-auth="['课程分类设置', route]">
          <Button size="small" @click="classifyDialogVisible = true">
            <el-icon><Setting /></el-icon>
            <span class="ml-[4px]">课程分类设置</span>
          </Button>
        </div>
      </div>
    </div>

    <div
      ref="scrollContainer"
      class="overflow-auto pr-[24px]"
      :style="{ height: height - 82 + 'px' }"
      v-loading="loading"
    >
      <div
        :style="{ height: `${virtualizer?.getTotalSize()}px` }"
        class="relative"
      >
        <div
          v-for="virtualRow in virtualItems"
          :key="String(virtualRow.key)"
          :style="{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: `${virtualRow.size}px`,
            transform: `translateY(${virtualRow.start}px)`,
          }"
          class="mx-[12px] flex gap-[12px]"
        >
          <CourseCard
            v-for="obj in filteredList[virtualRow.index]?.items || []"
            :key="obj.id || `empty-${Math.random()}`"
            :data="obj"
            :course-classify-map="courseClassifyMap"
            type="courseManagement"
            @edit="handleEdit"
            @delete="handleDelete"
          />
        </div>
      </div>
    </div>

    <ClassifyDialog
      v-model:visible="classifyDialogVisible"
      :dict-type="DictTypeEnum.COURSE_TYPE"
    />
    <AddOrUpdateCourseDialog
      :user-select="userSelect"
      :user-select-map="userSelectMap"
      v-model:visible="addOrUpdateCourseDialogVisible"
      @refresh="getList"
    />
  </div>
</template>

<script setup lang="ts">
import { CloseBold, Search, Setting } from '@element-plus/icons-vue'
import { useVirtualizer } from '@tanstack/vue-virtual'
import { useElementSize } from '@vueuse/core'
import { cloneDeep } from 'lodash-es'
import PinyinMatch from 'pinyin-match'

import {
  computed,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button, Cascader, Input } from '@monorepo/ui'

import {
  BCourse,
  deleteCourseApi,
  getCourseListApi,
  showCourseDetailApi,
} from '@/api/course'
import { DictTypeEnum } from '@/api/exam/types'
import eventbus from '@/utils/eventbus'

import CourseCard from '../components/CourseCard.vue'
import { useHooks } from '../hooks'
import AddOrUpdateCourseDialog from './components/AddOrUpdateCourseDialog.vue'
import ClassifyDialog from './components/ClassifyDialog.vue'

const route = useRoute()

const search = ref('')
const select = ref('')

const courseContainer = ref<HTMLDivElement>()
const scrollContainer = ref<HTMLElement>()

const { width, height } = useElementSize(courseContainer)

// 每行可显示的卡片数量（每个卡片宽度约280px + 间距）
const cardWidth = 280
const gapWidth = 12
const domWidth = cardWidth + gapWidth

const lineSize = computed(() => Math.max(1, Math.floor(width.value / domWidth)))

// 课程数据
const tableData = ref<BCourse[]>([])

// 搜索过滤后的数据
const searchList = computed(() => {
  return tableData.value.filter((item: any) => {
    if (!search.value) {
      return item
    }
    if (PinyinMatch.match(item.title, search.value)) {
      return item
    }
  })
})

// 按行分组的数据，用于虚拟滚动
const filteredList = computed(() => {
  const list = searchList.value.reduce((acc, item: BCourse, index) => {
    const lineIndex = Math.floor(index / (lineSize.value || 1))
    if (!acc[lineIndex]) {
      acc[lineIndex] = {
        id: lineIndex,
        items: [],
      }
    }
    acc[lineIndex].items.push(item)

    return acc
  }, [])

  // 如果最后一行不满，用空对象补齐
  if (list.length && list[list.length - 1].items.length < lineSize.value) {
    const len = lineSize.value - list[list.length - 1].items.length
    for (let i = 0; i < len; i++) {
      list[list.length - 1].items.push({
        id: '',
        title: '',
        categoryId: '',
        createdBy: '',
        createdAt: '',
        updateTime: '',
        status: 0,
      })
    }
  }

  return list
})

// 虚拟滚动配置
const virtualizerOptions = computed(() => ({
  count: filteredList.value.length,
  getScrollElement: () => scrollContainer.value || null,
  estimateSize: () => 198, // 每行的高度 (卡片高度180px + 间距18px)
  overscan: 5, // 预渲染的行数
}))

// 创建虚拟滚动实例
const virtualizer = useVirtualizer(virtualizerOptions)

// 获取虚拟项目
const virtualItems = computed(() => virtualizer.value?.getVirtualItems() || [])

// 题库分类设置
const classifyDialogVisible = ref(false)

// 新增题库
const addOrUpdateCourseDialogVisible = ref(false)

const loading = ref(false)

const getList = async () => {
  loading.value = true
  const categoryId: string = Array.isArray(select.value)
    ? select.value[select.value.length - 1]
    : select.value
  const { status, info } = await getCourseListApi(categoryId, false)

  if (status) {
    tableData.value = info.records || []
  }
  loading.value = false
}

const handleEdit = async (row: any) => {
  row.loading = true
  try {
    const { status, info } = await showCourseDetailApi(row.id)
    if (status) {
      console.log(info)
      addOrUpdateCourseDialogVisible.value = true
      eventbus.$emit(
        'editCourse',
        cloneDeep({
          ...row,
          ...info,
        })
      )
    }
  } finally {
    row.loading = false
  }
}

const handleDelete = async (row: BCourse) => {
  const { status } = await deleteCourseApi(row.id!)
  if (status) {
    ElMessage.success('删除成功')
    await getList()
  }
}

const {
  userSelect,
  userSelectMap,
  courseClassifyList,
  courseClassifyMap,
  userSelectList,
  getCourseClassifyList,
} = useHooks()

watch(
  () => select.value,
  () => {
    getList()
  }
)
onMounted(() => {
  getList()
  userSelectList()
})

onBeforeMount(() => {
  getCourseClassifyList()

  eventbus.$on('refreshClassifyList', () => {
    getCourseClassifyList()
  })
})
onBeforeUnmount(() => {
  eventbus.$off('refreshClassifyList')
})
</script>
