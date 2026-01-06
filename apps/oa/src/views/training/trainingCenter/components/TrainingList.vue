<template>
  <div class="h-full" ref="courseContainer">
    <div class="px-[12px]">
      <!-- 移动端布局 -->
      <div v-if="isMobile" class="mb-[12px]">
        <div class="flex flex-col gap-[10px]">
          <div class="min-w-0 flex-1">
            <Input
              v-model="search"
              placeholder="培训名称"
              size="small"
              :prefix-icon="Search"
              clearable
            />
          </div>
          <div class="min-w-0 flex-1">
            <Cascader
              v-model="select"
              size="small"
              clearable
              placeholder="分类选择"
              :options="trainingClassifyList"
              :show-all-levels="false"
              :props="{
                value: 'id',
                label: 'name',
                children: 'children',
              }"
            />
          </div>
        </div>
      </div>

      <!-- PC端布局 -->
      <div v-else class="mb-[12px] flex items-center justify-between">
        <div class="flex items-center gap-[10px]">
          <div>
            <Input
              v-model="search"
              placeholder="输入培训名称"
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
              :options="trainingClassifyList"
              :show-all-levels="false"
              :props="{
                value: 'id',
                label: 'name',
                children: 'children',
              }"
            />
          </div>
        </div>
      </div>
    </div>

    <div
      ref="scrollContainer"
      class="overflow-auto"
      :class="{ 'pr-[24px]': !isMobile }"
      :style="{ height: height - 82 + 'px' }"
      v-loading="loading"
    >
      <!-- 虚拟滚动内容 -->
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
          :class="isMobile ? 'flex' : 'mx-[12px] flex gap-[12px]'"
        >
          <CourseCard
            v-for="obj in filteredList[virtualRow.index]?.items || []"
            :key="obj.id || `empty-${Math.random()}`"
            :data="obj"
            :course-classify-map="trainingClassifyMap"
            type="trainingCenter"
            v-loading="obj.loading"
            @click="toLearning(obj)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import {
  BTraining,
  getTrainingListApi,
  showTrainingPlayDetailApi,
} from '@oa/api/training'
import { useAppStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { useVirtualizer } from '@tanstack/vue-virtual'
import { useElementSize } from '@vueuse/core'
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

import { Cascader, Input } from '@monorepo/ui'

import CourseCard from '../../components/CourseCard.vue'
import { useHooks } from '../../hooks'

const appStore = useAppStore()
const isMobile = computed(() => appStore.isMobile)

const search = ref('')
const select = ref('')

const courseContainer = ref<HTMLDivElement>()
const scrollContainer = ref<HTMLElement>()

const { width, height } = useElementSize(courseContainer)

// 每行可显示的卡片数量（每个卡片宽度约280px + 间距）
const cardWidth = computed(() => (isMobile.value ? width.value - 24 : 280))
const gapWidth = computed(() => (isMobile.value ? 8 : 12))
const domWidth = computed(() => cardWidth.value + gapWidth.value)

const lineSize = computed(() => {
  if (isMobile.value) {
    return 1 // 移动端每行显示1个
  }
  // PC端按原有逻辑计算
  return Math.max(1, Math.floor(width.value / domWidth.value))
})

// 课程数据
const tableData = ref<BTraining[]>([])

// 搜索过滤后的数据
const searchList = computed(() => {
  return tableData.value.filter((item: BTraining) => {
    if (!search.value) {
      return item
    }
    if (PinyinMatch.match(item.title!, search.value)) {
      return item
    }
  })
})

// 按行分组的数据，用于虚拟滚动
const filteredList = computed(() => {
  const list = searchList.value.reduce((acc, item: BTraining, index) => {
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
  estimateSize: () => (isMobile.value ? 188 : 198), // 移动端卡片高度稍高 (卡片高度180px + 间距)
  overscan: 5, // 预渲染的行数
}))

const loading = ref(false)

// 创建虚拟滚动实例
const virtualizer = useVirtualizer(virtualizerOptions)

// 获取虚拟项目
const virtualItems = computed(() => virtualizer.value?.getVirtualItems() || [])

const getList = async () => {
  loading.value = true
  const categoryId = Array.isArray(select.value)
    ? select.value[select.value.length - 1]
    : select.value
  const { status, info } = await getTrainingListApi(categoryId, true)

  if (status) {
    tableData.value = info.records || []
  }
  loading.value = false
}

watch([() => select.value], () => {
  getList()
})
onMounted(() => {
  getList()
})

const { trainingClassifyList, trainingClassifyMap, getTrainingClassifyList } =
  useHooks()

onBeforeMount(() => {
  getTrainingClassifyList()

  eventbus.$on('refreshClassifyList', () => {
    getTrainingClassifyList()
  })
})
onBeforeUnmount(() => {
  eventbus.$off('refreshClassifyList')
})

const emit = defineEmits(['toLearning'])

const toLearning = async (obj: BTraining) => {
  // 如果有课程正在加载，则不进行加载
  if (obj.loading || !obj.id) {
    return
  }

  obj.loading = true
  try {
    const { status, info } = await showTrainingPlayDetailApi(obj.id)
    if (status) {
      emit('toLearning', info)
    }
  } finally {
    obj.loading = false
  }
}

onMounted(async () => {
  const { path } = useRoute()
  const pathList = path.split('/')
  const trainingId = pathList[pathList.length - 1]
  if (pathList.length > 2 && trainingId && trainingId !== 'trainingCenter') {
    const { status, info } = await showTrainingPlayDetailApi(trainingId!)
    if (status) {
      info.isFromDingtalk = true
      emit('toLearning', info)
    }
  }
})
</script>

<style lang="scss" scoped>
// 虚拟滚动容器优化
.overflow-auto {
  // 启用GPU加速
  transform: translateZ(0);
  // 优化滚动性能
  will-change: scroll-position;
  // 减少重绘
  contain: layout style paint;
}
</style>
