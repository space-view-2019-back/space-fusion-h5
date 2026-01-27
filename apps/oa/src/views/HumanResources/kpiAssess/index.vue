<template>
  <div class="exam-container text-sm">
    <Tabs v-model="activeTab" class="h-full" @tab-change="handleTabChange">
      <TabPane
        label="指标库"
        name="normList"
        class="h-full"
        v-if="commentList.includes('normList')"
      >
        <IndicatorLibrary
          class="h-full p-[12px]"
          v-if="activeTab === 'normList'"
        />
      </TabPane>

      <TabPane
        label="指标模版"
        name="performance"
        class="h-full"
        v-if="commentList.includes('performance')"
      >
        <Performance
          class="h-full p-[12px]"
          v-if="activeTab === 'performance'"
        />
      </TabPane>

      <TabPane
        label="考核计划"
        name="plan"
        class="h-full"
        v-if="commentList.includes('plan')"
      >
        <ExaminePlan class="h-full p-[12px]" v-if="activeTab === 'plan'" />
      </TabPane>

      <TabPane
        label="考核评估"
        name="assess"
        class="h-full"
        v-if="commentList.includes('assess')"
      >
        <ExamineAssess class="h-full p-[12px]" v-if="activeTab === 'assess'" />
      </TabPane>

      <TabPane
        label="计划统计"
        name="statistics"
        class="h-full"
        v-if="commentList.includes('statistics')"
      >
        <Statistics class="h-full p-[12px]" v-if="activeTab === 'statistics'" />
      </TabPane>

      <TabPane
        label="考核导入"
        name="import"
        class="h-full"
        v-if="commentList.includes('import')"
      >
        <AssessmentImport
          class="h-full p-[12px]"
          v-if="activeTab === 'import'"
        />
      </TabPane>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { deptListApi } from '@common/api/sat-basic/dept'
import { Resource } from '@common/api/sat-basic/types/UserModelTypes'
import { getUserSelectList } from '@common/api/sat-basic/UserModel'
import { getLevelDictListApi } from '@oa/api/exam'
import { getUserListAllApi } from '@oa/api/userProfile'
import { useAppStore, useKpiIndStore } from '@oa/store'
import eventBus from '@oa/utils/eventbus'

import { onBeforeMount, onBeforeUnmount, onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'

import { TabPane, Tabs } from '@monorepo/ui'

import AssessmentImport from './components/AssessmentImport.vue'
import ExamineAssess from './components/ExamineAssess.vue'
import ExaminePlan from './components/ExaminePlan.vue'
import IndicatorLibrary from './components/IndicatorLibrary.vue'
import Performance from './components/Performance.vue'
import Statistics from './components/Statistics.vue'

const KpiInd = useKpiIndStore()
const appStore = useAppStore()

const activeTab = ref('assess')

const menuList = ref<Resource[]>([])
const route = useRoute()

const commentList = ref<string[]>([])
const getMenuList = async () => {
  appStore.menus.forEach((e) => {
    if (e.layoutType == 1 && e.resources[0].id == route.meta.id) {
      menuList.value = e.resources.slice(1)
    }
  })

  commentList.value = menuList.value.map((i) => i.path)
  console.log(commentList.value, 'commentList.value__')
}

const handleTabChange = () => {
  // TODO: Handle tab change if needed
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

// 获取KPI分类
const getKpiCategory = async () => {
  const res = await getLevelDictListApi(2)
  if (!res.info) {
    return
  }
  KpiInd.setKpiClassifyList(res.info)
  const map = convertTreeToMap(res.info)
  KpiInd.setKpiClassifyMap(map)
}

/**
 * 获取用户下拉列表
 */
const userSelectList = async () => {
  const res = await getUserSelectList()
  if (res.status) {
    KpiInd.setUserSelect(res.info)
  }
}

/**
 * 获取部门列表
 */
const getDeptList = async () => {
  const res = await deptListApi()
  if (res.status) {
    KpiInd.setDeptList(res.info)
  }
}

const getUserListAll = async () => {
  const res = await getUserListAllApi()
  if (res.status) {
    // @ts-ignore
    KpiInd.setUserListAll(res.info)
  }
}

onMounted(() => {
  getMenuList()
  const route = useRoute()
  if (route.params?.taskId) {
    activeTab.value = 'assess'
    KpiInd.setTaskId(route.params.taskId as string)

    setTimeout(() => {
      getKpiCategory()
      userSelectList()
      getDeptList()
      getUserListAll()
    }, 1000)
  } else {
    getKpiCategory()
    userSelectList()
    getDeptList()
    getUserListAll()
    KpiInd.setTaskId('')
  }
  eventBus.$on('refreshClassify', () => {
    getKpiCategory()
  })
})

onBeforeUnmount(() => {
  eventBus.$off('refreshClassify')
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
