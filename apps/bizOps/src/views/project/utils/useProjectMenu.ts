import { getProjectTypeByMenuName } from '@bizOps/constants/projectMenu'

import { computed } from 'vue'

import { useRoute } from 'vue-router'

export interface ProjectMenu {
  /** 后台下发的菜单名 */
  name: string
  /** 菜单对应的项目类型 */
  projectType: number
}

/** 当前所在的项目菜单；不在「市场开拓」「在研项目」两个菜单内时返回 undefined */
export const useProjectMenu = () => {
  const route = useRoute()
  return computed<ProjectMenu | undefined>(() => {
    const name = typeof route.name === 'string' ? route.name : ''
    const projectType = getProjectTypeByMenuName(name)
    return projectType ? { name, projectType } : undefined
  })
}
