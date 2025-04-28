<template>
  <div>
    <!-- 团队列表 -->
    <div
      v-loading="loading"
      v-if="pageType === PageTypeEnum.LIST"
      class="h-full rounded-xl border border-(--border-dark) bg-(--bg-page)"
    >
      <ProjectHeader :listCount="listCount" />
      <ProjectList :list="list" />
    </div>
    <!-- 创建团队、子团队、申请子团队、添加成员、权限分配、权限查看 -->
    <TabGroups
      v-else-if="pageType === PageTypeEnum.TAB"
      :currentTab="currentTab"
    />
    <!-- 详情 -->
    <DetailsInfo v-else />
  </div>
</template>

<script lang="ts" setup>
import { computed, onBeforeMount, onBeforeUnmount, ref } from 'vue'

import TeamAPI from '@/api/sat-basic/TeamModel'
import { PageTypeEnum, ProjectItem } from '@/api/sat-basic/types/TeamModelTypes'
import { useAppStore, useProject } from '@/store'
import eventbus from '@/utils/eventbus'

import DetailsInfo from './components/DetailsInfo.vue'
import ProjectHeader from './components/ProjectHeader.vue'
import ProjectList from './components/ProjectList.vue'
import TabGroups from './components/TabGroups.vue'

const project = useProject()
const app = useAppStore()
const pageType = computed(() => project.pageType)
const currentTab = computed(() => project.currentTab)
const systemId = computed(() => app.systemId)

const loading = ref<boolean>(false)

const list = ref<ProjectItem[]>([])
const listCount = ref<number>(0)

onBeforeMount(() => {
  eventbus.$on('updateProjectList', getTeamList)
})

onBeforeUnmount(() => {
  eventbus.$off('updateProjectList')
})

const getTeamList = async () => {
  loading.value = true
  try {
    const { status, info } = await TeamAPI.getTeamList(systemId.value!)
    if (status) {
      list.value = info
      project.setProjectList(info)
      listCount.value = info.length
    }
  } finally {
    loading.value = false
  }
}

// const appStore = useAppStore()
// appStore.getSatelliteGroup()

async function init() {
  await getUserList()
}

async function getUserList() {
  const { status, info } = await TeamAPI.userList()
  if (status) {
    project.setUserCascader(info)
  }
}

init()

onBeforeUnmount(() => {
  project.setPageType(PageTypeEnum.LIST)
})
</script>
