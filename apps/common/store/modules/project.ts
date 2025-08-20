import { ref } from 'vue'

import { defineStore } from 'pinia'

import { Team, TeamMember } from '../../api/sat-basic/types/TeamModelTypes'

export const useProject = defineStore('project', () => {
  // 查看或编辑子组、人的权限时，缓存子组或人的信息
  const currentRow = ref<Team | TeamMember | null>(null)
  // 依次点击的组，是有序的
  const breadcrumb = ref<Array<{ label: string; value: string }>>([])
  const setCurrentRow = (value: Team | TeamMember) => {
    currentRow.value = value
  }
  const setBreadcrumb = (value: Array<{ label: string; value: string }>) => {
    breadcrumb.value = value
  }

  return {
    currentRow,
    setCurrentRow,
    breadcrumb,
    setBreadcrumb,
  }
})
