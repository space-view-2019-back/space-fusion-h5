<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :isFullScreen="true"
      :showFullScreen="true"
      destroy-on-close
      customClass="classify-dialog"
      @confirm="handleConfirm"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">课程选择</div>
        </div>
      </template>
      <div class="h-[calc(100%-40px)] pt-[12px]" ref="container">
        <!-- 搜索和筛选区域 -->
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
          <div class="text-sm text-(--text-secondary)">
            已选择 {{ selectedCourses.length }} 个课程
          </div>
        </div>

        <!-- 课程列表表格 -->
        <div class="h-[calc(100%-70px)]">
          <vxe-table
            ref="tableRef"
            class="course-dialog-table"
            :data="filteredList"
            :height="height - 70"
            :scroll-y="{ enabled: true, gt: 100 }"
            align="center"
            :row-config="{ isHover: true }"
            show-overflow
            :loading="loading"
            border="none"
            :checkbox-config="{ checkMethod: checkMethod }"
            @checkbox-change="onCheckboxChange"
            @checkbox-all="onCheckboxAll"
          >
            <vxe-column type="checkbox" width="50" />
            <vxe-column type="seq" width="80" title="序号" />
            <vxe-column field="title" title="课程名称" />
            <vxe-column field="categoryId" title="分类">
              <template #default="{ row }">
                {{ courseClassifyMap[row.categoryId] || '-' }}
              </template>
            </vxe-column>
            <vxe-column field="createUserId" title="创建用户">
              <template #default="{ row }">
                <div class="flex items-center justify-center gap-[6px]">
                  <img
                    v-if="row.creatInfo?.avatar"
                    :src="row.creatInfo?.avatar"
                    class="h-[20px] w-[20px] rounded-full"
                  />
                  <span>{{ row?.creatInfo?.nickname }}</span>
                </div>
              </template>
            </vxe-column>
            <vxe-column field="createdAt" title="创建时间" />
          </vxe-table>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import { computed, onBeforeMount, ref, shallowRef, watch } from 'vue'

import { BaseDialog, Cascader, Input } from '@monorepo/ui'

import { BCourse, getCourseListApi } from '@/api/course'
import { getLevelDictListApi } from '@/api/exam'
import { DictTypeEnum, List } from '@/api/exam/types'
import { getUserSelectList } from '@/api/sat-basic/UserModel'
import { useExamStore } from '@/store/modules/exam'

const Exam = useExamStore()

// 搜索和筛选
const search = ref('')
const select = ref('')

// 容器引用
const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

// 表格引用
const tableRef = ref()

// 表格数据
const loading = ref(false)
const tableData = ref<BCourse[]>([])
const selectedCourses = ref<BCourse[]>([])

const props = withDefaults(
  defineProps<{
    visible: boolean
    selectedIds?: string[] // 已选中的课程ID
    multiple?: boolean // 是否多选
    courseClassifyMap: Record<string, string>
  }>(),
  {
    selectedIds: () => [],
    multiple: true,
    courseClassifyMap: () => ({}),
  }
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'confirm', courses: any[]): void
}>()

const _visible = computed({
  get() {
    return props.visible
  },
  set(value) {
    emit('update:visible', value)
  },
})

// 过滤后的列表
const filteredList = computed(() => {
  return tableData.value.filter((item: BCourse) => {
    // 状态筛选 - 只显示启用的课程
    if (item.status !== 1) {
      return false
    }

    // 分类筛选
    if (select.value) {
      const categoryId = Array.isArray(select.value)
        ? select.value[select.value.length - 1]
        : select.value
      if (item.categoryId !== categoryId) {
        return false
      }
    }

    // 名称搜索
    if (search.value) {
      return PinyinMatch.match(item.name, search.value)
    }

    return true
  })
})

// 获取课程列表
const getList = async () => {
  loading.value = true
  try {
    const categoryId: string = Array.isArray(select.value)
      ? select.value[select.value.length - 1]
      : select.value
    const { status, info } = await getCourseListApi(categoryId)
    if (status) {
      tableData.value = info.records || []
      // 恢复已选中状态
      if (props.selectedIds.length > 0) {
        selectedCourses.value = tableData.value.filter((item) =>
          props.selectedIds.includes(item.id!)
        )
        // 设置表格选中状态
        setTimeout(() => {
          if (tableRef.value) {
            selectedCourses.value.forEach((course) => {
              tableRef.value.setCheckboxRow(course, true)
            })
          }
        }, 100)
      }
    }
  } catch (error) {
    console.error('获取课程列表失败:', error)
  }
  loading.value = false
}

// 检查是否可选中
const checkMethod = ({ row }: { row: any }) => {
  return row.status === 1 // 只有启用状态的课程可以选择
}

// 复选框变化事件
const onCheckboxChange = ({ records }: { records: any[] }) => {
  selectedCourses.value = records
}

// 全选事件
const onCheckboxAll = ({ records }: { records: any[] }) => {
  selectedCourses.value = records
}

// 确认选择
const handleConfirm = () => {
  emit('confirm', selectedCourses.value)
  _visible.value = false
}

// 获取培训分类
const getCategory = async () => {
  try {
    const res = await getLevelDictListApi(DictTypeEnum.TRAINING_TYPE)
    if (res.info) {
      Exam.setClassifyList(res.info)
      const map = convertTreeToMap(res.info)
      Exam.setClassifyMap(map)
    }
  } catch (error) {
    console.error('获取课程分类失败:', error)
  }
}

/**
 * 将树形数据转换为以ID为键的对象映射
 */
function convertTreeToMap(data: any[]): any {
  const map: any = {}

  function traverse(nodes: any[]): void {
    for (const node of nodes) {
      map[node.id] = node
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
  try {
    const res = await getUserSelectList()
    if (res.status) {
      Exam.setUserSelect(res.info)
    }
  } catch (error) {
    console.error('获取用户列表失败:', error)
  }
}

// 监听搜索和筛选变化
watch([() => select.value, () => search.value], () => {
  getList()
})

// 监听对话框显示状态
watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
      // 重置状态
      search.value = ''
      select.value = ''
      selectedCourses.value = []
      getList()
    }
  }
)

onBeforeMount(() => {
  getCategory()
  userSelectList()
})
</script>

<style scoped lang="scss">
.course-dialog-table {
  background-color: var(--fill-dark);
  :deep(.vxe-cell) {
    height: auto !important;
  }
}

:deep(.vxe-table--render-wrapper) {
  background-color: var(--fill-dark);
  .vxe-header--column {
    background-color: var(--info-color);
  }
  .vxe-table--header-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}
</style>
