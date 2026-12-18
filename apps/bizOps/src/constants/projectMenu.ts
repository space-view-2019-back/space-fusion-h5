import { PROJECT_TYPE_CODE } from './projectEnums'

/**
 * 项目菜单名，与后台「系统管理 → 菜单管理」里的菜单名称保持一致。
 * 菜单由后端下发，动态路由的路由名即菜单名。
 */
export const PROJECT_MENU_MARKET = '市场开拓'
export const PROJECT_MENU_RESEARCH = '在研项目'

/**
 * 菜单名 → 前端视图路径。
 * 菜单由后台维护，component 字段可能与菜单语义不一致（例如菜单由「立项项目」
 * 改名成「在研项目」，component 仍指向项目列表页），这里按菜单名锁定视图。
 */
export const PROJECT_MENU_VIEW: Record<string, string> = {
  [PROJECT_MENU_RESEARCH]: 'activeProject/index',
}

const PROJECT_TYPE_BY_MENU_NAME = new Map<string, number>([
  [PROJECT_MENU_MARKET, PROJECT_TYPE_CODE.EXPLORE],
  [PROJECT_MENU_RESEARCH, PROJECT_TYPE_CODE.ESTABLISHED],
])

const PROJECT_MENU_BY_PROJECT_TYPE = new Map(
  [...PROJECT_TYPE_BY_MENU_NAME].map(([name, type]) => [type, name])
)

/** 按菜单名取项目类型；不在项目菜单内返回 undefined */
export const getProjectTypeByMenuName = (menuName?: string | null) =>
  menuName ? PROJECT_TYPE_BY_MENU_NAME.get(menuName) : undefined

/** 按项目类型取菜单名；没有对应菜单返回 undefined */
export const getProjectMenuNameByType = (projectType?: number | null) =>
  projectType == null
    ? undefined
    : PROJECT_MENU_BY_PROJECT_TYPE.get(projectType)
