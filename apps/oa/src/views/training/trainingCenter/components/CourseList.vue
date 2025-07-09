<template>
  <div class="h-full" ref="courseContainer">
    <div class="px-[12px]">
      <div class="mb-[12px] flex items-center justify-between">
        <div class="flex items-center gap-[10px]">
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
              :options="Exam.classifyList"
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
      class="overflow-auto pr-[24px]"
      :style="{ height: height - 82 + 'px' }"
    >
      <!-- 数据加载中显示骨架屏 -->
      <div v-if="loading" class="loading-skeleton">
        <div v-for="n in 5" :key="n" class="skeleton-row mb-4 flex gap-4">
          <LoadingSkeleton
            v-for="m in Math.max(lineSize || 6)"
            :key="m"
            class="!h-[180px] border border-(--border-dark)"
          />
        </div>
      </div>

      <!-- 虚拟滚动内容 -->
      <div
        v-else
        :style="{ height: `${virtualizer?.getTotalSize() || 0}px` }"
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
          class="mx-[12px] flex gap-[16px]"
        >
          <CourseCard
            v-for="obj in filteredList[virtualRow.index]?.items || []"
            :key="obj.id || `empty-${Math.random()}`"
            :data="obj"
            readonly
            @click="toLearning(obj)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CloseBold, Search, Setting } from '@element-plus/icons-vue'
import { useVirtualizer } from '@tanstack/vue-virtual'
import { useElementSize } from '@vueuse/core'
import { cloneDeep } from 'lodash-es'
// 使用防抖优化布局计算
import { debounce } from 'lodash-es'
import PinyinMatch from 'pinyin-match'

import { computed, onBeforeMount, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button, Cascader, Input, LoadingSkeleton } from '@monorepo/ui'

import { BCourse, getCourseListApi, showCourseDetailApi } from '@/api/course'
import { getLevelDictListApi } from '@/api/exam'
import { DictTypeEnum } from '@/api/exam/types'
import { getUserSelectList } from '@/api/sat-basic/UserModel'
import { useExamStore } from '@/store/modules/exam'
import eventbus from '@/utils/eventbus'

import CourseCard from '../../components/CourseCard.vue'

const Exam = useExamStore()

const search = ref('')
const select = ref('')

const courseContainer = ref<HTMLDivElement>()
const scrollContainer = ref<HTMLElement>()

const { width, height } = useElementSize(courseContainer)

// 每行可显示的卡片数量（每个卡片宽度约280px + 间距）
const cardWidth = 280
const gapWidth = 12
const domWidth = cardWidth + gapWidth

const lineSize = computed(() => {
  // 添加最小宽度检查，避免除零错误
  const validWidth = Math.max(width.value, domWidth)
  return Math.max(1, Math.floor(validWidth / domWidth))
})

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
  overscan: 2, // 减少预渲染行数，从5改为2
  scrollMargin: 0, // 减少滚动边距
}))

const loading = ref(false)
// 添加延迟初始化标志
const isVirtualizerReady = ref(false)

// 创建虚拟滚动实例，添加条件判断
const virtualizer = computed(() => {
  if (!isVirtualizerReady.value || loading.value || !scrollContainer.value) {
    return null
  }
  return useVirtualizer(virtualizerOptions.value).value
})

// 获取虚拟项目，添加安全检查
const virtualItems = computed(() => {
  if (!virtualizer.value || loading.value) {
    return []
  }
  return virtualizer.value.getVirtualItems() || []
})

const getList = async () => {
  loading.value = true
  const { status, info } = await getCourseListApi({
    categoryId: Array.isArray(select.value)
      ? select.value[select.value.length - 1]
      : select.value,
    keywords: search.value,
  })

  if (status) {
    // tableData.value = info.records || []
    tableData.value = Array.from({ length: 35 }).map((e, index) => {
      return {
        id: '1942501910520455168' + index,
        title: '新员工入职培训',
        status: 1,
        categoryId: '1940950122610356225',
        createdBy: '1555462090354814978',
        createdAt: '2025-07-08 16:32:00',
        delFlag: 0,
        creatInfo: {
          id: '1555462090354814978',
          nickname: '王森',
          avatar:
            'https://static-legacy.dingtalk.com/media/lADPD4PvXJOL6ZjNAZDNAZA_400_400.jpg',
          department: '综合管理部',
          rootDeptId: '368145429',
          dingId: '1345655251943811',
          dingUnionId: 'MpF0WE604nBbAsrHVvU3FwiEiE',
          deptId: '93956579',
          position: '软件工程师',
          parentId: '1896395930899443729',
          buParentId: '1896395930899443729',
        },
      }
    })
  }
  loading.value = false

  // 延迟启用虚拟滚动，给DOM渲染时间
  setTimeout(() => {
    isVirtualizerReady.value = true
  }, 100)
}

watch([() => select.value, () => search.value], () => {
  getList()
})
onMounted(() => {
  getList()
})

// 获取课程分类
const getCategory = async () => {
  const res = await getLevelDictListApi(DictTypeEnum.COURSE_TYPE)
  if (!res.info) {
    return
  }
  Exam.setClassifyList(res.info)
  const map = convertTreeToMap(res.info)
  Exam.setClassifyMap(map)
}

/**
 * 将树形数据转换为以ID为键的对象映射
 * @param data 树形数据数组
 * @returns 以ID为键的对象映射
 */
function convertTreeToMap(data: any[]): any {
  const map: any = {}

  /**
   * 递归遍历树形结构，将所有节点添加到映射中
   * @param nodes 当前层级的节点数组
   */
  function traverse(nodes: any[]): void {
    for (const node of nodes) {
      // 将当前节点添加到映射中
      map[node.id] = node

      // 如果有子节点，递归处理
      if (node.children && node.children.length > 0) {
        traverse(node.children)
      }
    }
  }

  traverse(data)
  return map
}

/**
 * 获取用户下拉列表
 */
const userSelectList = async () => {
  const res = await getUserSelectList()
  if (res.status) {
    Exam.setUserSelect(res.info)
  }
}

onBeforeMount(() => {
  const route = useRoute()

  getCategory()
  userSelectList()

  eventbus.$on('refreshClassifyList', () => {
    getCategory()
  })
})

const emit = defineEmits(['toLearning'])

const toLearning = (obj: BCourse) => {
  if (obj.id) {
    emit('toLearning', obj)
  }
}
</script>

<style lang="scss" scoped>
// 骨架屏样式
.loading-skeleton {
  padding: 12px;

  .skeleton-card {
    background: linear-gradient(
      90deg,
      var(--fill-light) 25%,
      var(--fill-base) 50%,
      var(--fill-light) 75%
    );
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
  }
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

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
