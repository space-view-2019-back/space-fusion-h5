import { ref } from 'vue'

import { defineStore } from 'pinia'

import {
  PageTypeEnum,
  ProjectItem,
  Team,
  TeamMember,
  TransformUserItem,
  UserItem,
} from '@/api/sat-basic/types/TeamModelTypes'

interface ResultNode {
  checked: boolean
  partialChecked: boolean
}
export const useProject = defineStore('project', () => {
  const pageType = ref<PageTypeEnum>(PageTypeEnum.LIST)
  const currentTab = ref('')
  const userCascader = ref<TransformUserItem[]>([])
  const userIdNicknameMap = ref<Record<string, string>>({})
  const currentGroup = ref<ProjectItem | null>(null)
  // 查看或编辑子组、人的权限时，缓存子组或人的信息
  const currentSubGroup = ref<Team | TeamMember | null>(null)
  // 依次点击的组，是有序的
  const teamIdList = ref<string[]>([])
  const breadcrumb = ref<string[]>([])
  // 缓存项目列表，无需响应式
  const projectList = ref<ProjectItem[]>([])

  const setPageType = (value: PageTypeEnum) => {
    pageType.value = value
    if (value === PageTypeEnum.LIST) {
      currentTab.value = ''
      currentGroup.value = null
      currentSubGroup.value = null
      teamIdList.value = []
      breadcrumb.value = []
      projectList.value = []
    }
  }
  const setCurrentTab = (value: string) => {
    currentTab.value = value
  }
  const setUserCascader = (value: UserItem[]) => {
    userIdNicknameMap.value = {}
    const mapItem = (item: UserItem): TransformUserItem => {
      if (!item.children || item.children.length === 0) {
        userIdNicknameMap.value[item.value] = item.label
      }
      return {
        label: item.label,
        id: item.value,
        value: item.value,
        key: `${item.label}@${item.value}`,
        selectable: true,
        children: item.children?.map(mapItem), // 递归调用
      }
    }
    userCascader.value = value.map(mapItem)
  }
  const setCurrentGroup = (value: ProjectItem) => {
    currentGroup.value = value
    breadcrumb.value = [value.name]
  }
  const setCurrentSubGroup = (value: Team | TeamMember) => {
    currentSubGroup.value = value
  }
  const setTeamIdList = (value: string[]) => {
    teamIdList.value = value
  }
  const setBreadcrumb = (value: string[]) => {
    breadcrumb.value = value
  }
  const setProjectList = (value: ProjectItem[]) => {
    projectList.value = value
  }

  return {
    pageType,
    setPageType,
    currentTab,
    setCurrentTab,
    userCascader,
    userIdNicknameMap,
    setUserCascader,
    currentGroup,
    setCurrentGroup,
    teamIdList,
    setTeamIdList,
    breadcrumb,
    setBreadcrumb,
    currentSubGroup,
    setCurrentSubGroup,
    projectList,
    setProjectList,
  }
})
