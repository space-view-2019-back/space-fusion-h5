<template>
  <div class="exam-container text-sm">
    <Tabs v-model="activeTab" class="h-full" @tab-change="handleTabChange">
      <TabPane
        label="题库中心"
        name="questionBank"
        class="h-full"
        v-if="commentList.includes('questionBank')"
      >
        <QuestionBank
          class="h-full p-[12px]"
          v-if="activeTab === 'questionBank'"
        />
      </TabPane>
      <TabPane
        label="试卷管理"
        name="exam"
        class="h-full"
        v-if="commentList.includes('exam')"
      >
        <ExamPanel class="p-[12px]" v-if="activeTab === 'exam'" />
      </TabPane>
      <TabPane
        label="考试管理"
        name="test"
        class="h-full"
        v-if="commentList.includes('test')"
      >
        <Test class="p-[12px]" v-if="activeTab === 'test'" />
      </TabPane>
      <TabPane
        label="考试任务"
        name="task"
        class="h-full"
        v-if="commentList.includes('task')"
      >
        <Task class="p-[12px]" v-if="activeTab === 'task'" />
      </TabPane>
      <TabPane
        label="考试统计"
        name="statistics"
        class="h-full"
        v-if="commentList.includes('statistics')"
      >
        <Statistics class="p-[12px]" v-if="activeTab === 'statistics'" />
      </TabPane>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { onBeforeMount, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useRoute, useRouter } from 'vue-router'

import { TabPane, Tabs } from '@monorepo/ui'

import { getLevelDictListApi } from '@/api/exam'
import { deptListApi } from '@/api/sat-basic/dept'
import { Resource } from '@/api/sat-basic/types/UserModelTypes'
import { getUserSelectList } from '@/api/sat-basic/UserModel'
import { useExamStore } from '@/store/modules/exam'
import { usePermissionStore } from '@/store/modules/permission'
import { useUserStore } from '@/store/modules/user'
import eventbus from '@/utils/eventbus'

import ExamPanel from './components/ExamPanel.vue'
import QuestionBank from './components/QuestionBank.vue'
import Statistics from './components/Statistics.vue'
import Task from './components/Task.vue'
import Test from './components/Test.vue'

const Exam = useExamStore()
const User = useUserStore()
const permissionStore = usePermissionStore()
const route = useRoute()
const router = useRouter()

const activeTab = ref('task')

const getInitialTab = () => {
  const tabFromQuery = route.query.tab as string
  const validTabs = commentList.value
  return validTabs.includes(tabFromQuery) ? tabFromQuery : 'task'
}

watch(activeTab, (newTab) => {
  router.replace({
    query: {
      ...route.query,
      tab: newTab,
    },
  })
})

const handleTabChange = () => {
  // TODO: Handle tab change if needed
}

const menuList = ref<Resource[]>([])
const commentList = ref<string[]>([])
const getMenuList = async () => {
  permissionStore.menus.forEach((e) => {
    if (e.layoutType == 1 && e.resources[0].id == route.meta.id) {
      menuList.value = e.resources.slice(1)
    }
  })

  commentList.value = menuList.value.map((i) => i.path)
  console.log(commentList.value, 'commentList.value')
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

// 获取题库分类
const getCategory = async () => {
  const res = await getLevelDictListApi(0)
  if (!res.info) {
    return
  }
  Exam.setClassifyList(res.info)
  const map = convertTreeToMap(res.info)
  Exam.setClassifyMap(map)
}
// 获取考试分类
const getExamCategory = async () => {
  const res = await getLevelDictListApi(1)
  if (!res.info) {
    return
  }
  Exam.setExamClassifyList(res.info)
  const map = convertTreeToMap(res.info)
  Exam.setExamClassifyMap(map)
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

/**
 * 获取部门列表
 */
const getDeptList = async () => {
  const res = await deptListApi()
  if (res.status) {
    Exam.setDeptList(res.info)
  }
}

const taskId = ref<any>('')

onMounted(() => {
  getMenuList()
  activeTab.value = getInitialTab()

  if (route.params?.taskId) {
    Exam.setTaskId(route.params.taskId as string)
    activeTab.value = 'task'
    setTimeout(() => {
      getCategory()
      getExamCategory()
      getDeptList()
      userSelectList()
    }, 1000)
  } else {
    getCategory()
    getExamCategory()
    userSelectList()
    getDeptList()
  }

  eventbus.$on('refreshClassifyList', () => {
    getCategory()
    getExamCategory()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('refreshClassifyList')
})
</script>

<style scoped lang="scss">
.exam-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 4px;
  background-color: var(--fill-dark);
  border-radius: var(--tab-radius);
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
}
</style>
